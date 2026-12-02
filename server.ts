import express, { Request, Response } from 'express';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ALLOWED_UPSTREAM_HOSTS = new Set<string>([
  'gml.noaa.gov',
  'data.giss.nasa.gov',
  'www.ncei.noaa.gov',
  'ncei.noaa.gov',
  'berkeley-earth-temperature.s3.us-west-1.amazonaws.com',
  'lasp.colorado.edu',
  'ceres.larc.nasa.gov',
  'power.larc.nasa.gov',
  'noaadata.apps.nsidc.org',
  'masie_web.apps.nsidc.org',
  'www.sidc.be',
]);

const MAX_URL_LENGTH = 2048;
const MAX_REDIRECTS = 3;
const UPSTREAM_TIMEOUT_MS = 9000;
const MAX_RESPONSE_BYTES = 10 * 1024 * 1024; // 10 MB
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const MAX_CACHE_ENTRIES = 50;

interface ProxyCacheEntry {
  body: string;
  contentType: string;
  fetchedAt: string;
  expiresAt: number;
}

const proxyCache = new Map<string, ProxyCacheEntry>();

export function validateClimateUpstreamUrl(rawUrl: string): URL {
  if (typeof rawUrl !== 'string') {
    throw new Error('URL parameter is required');
  }
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > MAX_URL_LENGTH) {
    throw new Error('URL parameter is missing or exceeds length limit');
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Invalid URL syntax');
  }

  if (parsed.protocol !== 'https:') {
    throw new Error('Only HTTPS upstream URLs are permitted');
  }

  if (parsed.username || parsed.password) {
    throw new Error('URL credentials are not allowed');
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    net.isIP(hostname) !== 0
  ) {
    throw new Error('Upstream host is not permitted');
  }

  if (!ALLOWED_UPSTREAM_HOSTS.has(hostname)) {
    throw new Error(`Upstream host "${hostname}" is not in the scientific allowlist`);
  }

  return parsed;
}

function sanitizeContentType(rawContentType: string | null, pathname: string): string {
  const ct = (rawContentType || '').toLowerCase();
  if (ct.includes('application/json') || pathname.endsWith('.json')) {
    return 'application/json; charset=utf-8';
  }
  if (ct.includes('text/csv') || pathname.endsWith('.csv')) {
    return 'text/csv; charset=utf-8';
  }
  return 'text/plain; charset=utf-8';
}

async function fetchWithValidatedRedirects(initialUrl: URL): Promise<{
  response: globalThis.Response;
  finalUrl: URL;
}> {
  let currentUrl = initialUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

    let response: globalThis.Response;
    try {
      response = await fetch(currentUrl.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'ClimatOSCOPE-Proxy/1.0 (Open-Data Climate Observatory)',
          Accept: 'text/plain, text/csv, application/json;q=0.9, */*;q=0.5',
        },
      });
    } finally {
      clearTimeout(timeoutId);
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) {
        throw new Error(`Upstream redirect (${response.status}) missing Location header`);
      }
      if (hop === MAX_REDIRECTS) {
        throw new Error('Too many upstream redirects');
      }
      const nextRaw = new URL(location, currentUrl).toString();
      currentUrl = validateClimateUpstreamUrl(nextRaw);
      continue;
    }

    return { response, finalUrl: currentUrl };
  }

  throw new Error('Redirect limit exceeded');
}

async function readResponseWithCap(response: globalThis.Response): Promise<string> {
  const declaredLen = response.headers.get('content-length');
  if (declaredLen) {
    const parsedLen = Number(declaredLen);
    if (Number.isFinite(parsedLen) && parsedLen > MAX_RESPONSE_BYTES) {
      throw new Error('Upstream response exceeds maximum size limit');
    }
  }

  if (!response.body) {
    const text = await response.text();
    if (Buffer.byteLength(text, 'utf8') > MAX_RESPONSE_BYTES) {
      throw new Error('Upstream response exceeds maximum size limit');
    }
    return text;
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      totalBytes += value.byteLength;
      if (totalBytes > MAX_RESPONSE_BYTES) {
        try {
          await reader.cancel();
        } catch {
          // ignore stream cancel error
        }
        throw new Error('Upstream response exceeds maximum size limit');
      }
      chunks.push(value);
    }
  }

  return Buffer.concat(chunks.map((c) => Buffer.from(c))).toString('utf8');
}

function pruneCacheIfNeeded() {
  const now = Date.now();
  for (const [key, entry] of proxyCache.entries()) {
    if (entry.expiresAt <= now) {
      proxyCache.delete(key);
    }
  }
  while (proxyCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = proxyCache.keys().next().value;
    if (!oldestKey) break;
    proxyCache.delete(oldestKey);
  }
}

export function createApp() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/health', (_req: Request, res: Response) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  app.get('/api/climate-proxy', async (req: Request, res: Response) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');

    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const forceRefresh = req.query.refresh === '1' || req.query.refresh === 'true';

    let validatedUrl: URL;
    try {
      validatedUrl = validateClimateUpstreamUrl(rawUrl);
    } catch (err) {
      res.status(403).json({
        error: 'Blocked upstream URL',
        detail: (err as Error).message,
      });
      return;
    }

    const cacheKey = validatedUrl.toString();
    if (!forceRefresh) {
      const cached = proxyCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now()) {
        res.setHeader('Content-Type', cached.contentType);
        res.setHeader('X-Climatoscope-Proxy-Cache', 'HIT');
        res.setHeader('X-Climatoscope-Proxy-Fetched-At', cached.fetchedAt);
        res.status(200).send(cached.body);
        return;
      }
    }

    try {
      const { response, finalUrl } = await fetchWithValidatedRedirects(validatedUrl);
      if (!response.ok) {
        res.status(response.status).json({
          error: `Upstream returned HTTP ${response.status}`,
          upstreamStatus: response.status,
          host: finalUrl.hostname,
        });
        return;
      }

      const body = await readResponseWithCap(response);
      const contentType = sanitizeContentType(
        response.headers.get('content-type'),
        finalUrl.pathname
      );
      const fetchedAt = new Date().toISOString();

      pruneCacheIfNeeded();
      proxyCache.set(cacheKey, {
        body,
        contentType,
        fetchedAt,
        expiresAt: Date.now() + CACHE_TTL_MS,
      });

      res.setHeader('Content-Type', contentType);
      res.setHeader('X-Climatoscope-Proxy-Cache', 'MISS');
      res.setHeader('X-Climatoscope-Proxy-Fetched-At', fetchedAt);
      res.status(200).send(body);
    } catch (err) {
      const message = (err as Error).message || 'Upstream fetch error';
      const isTimeout = message.toLowerCase().includes('abort');
      res.status(isTimeout ? 504 : 502).json({
        error: isTimeout ? 'Upstream request timed out' : 'Upstream fetch failed',
        detail: message,
      });
    }
  });

  return app;
}

async function startServer() {
  const app = createApp();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API endpoint not found' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`ClimatOSCOPE server listening on http://0.0.0.0:${port}`);
  });
}

if (!process.env.VITEST) {
  startServer().catch((err) => {
    console.error('Failed to start ClimatOSCOPE server:', err);
    process.exit(1);
  });
}
