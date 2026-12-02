/**
 * ClimatOSCOPE — Unified Upstream Climate Fetch Transport
 * Routes browser requests through the same-origin /api/climate-proxy Express endpoint
 * to bypass third-party CORS restrictions, with clean direct-fetch fallback when
 * running outside the Express server (e.g., tests or static preview).
 */

export interface FetchUpstreamOptions {
  timeoutMs?: number;
  forceRefresh?: boolean;
  headers?: Record<string, string>;
}

async function fetchWithTimeout(
  targetUrl: string,
  timeoutMs: number,
  headers?: Record<string, string>
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(targetUrl, {
      signal: controller.signal,
      headers,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function fetchClimateUpstream(
  url: string,
  options?: FetchUpstreamOptions
): Promise<Response> {
  const timeoutMs = options?.timeoutMs ?? 8000;
  const canUseBrowserProxy =
    typeof window !== 'undefined' &&
    typeof window.location !== 'undefined' &&
    /^https?:/i.test(window.location.protocol) &&
    !url.startsWith('/');

  if (canUseBrowserProxy) {
    const refreshParam = options?.forceRefresh ? '&refresh=1' : '';
    const proxyUrl = `/api/climate-proxy?url=${encodeURIComponent(url)}${refreshParam}`;

    try {
      const proxyResponse = await fetchWithTimeout(proxyUrl, timeoutMs, {
        Accept: options?.headers?.Accept || 'text/plain, text/csv, application/json;q=0.9, */*;q=0.5',
      });
      const ct = (proxyResponse.headers.get('content-type') || '').toLowerCase();

      // If Vite/PWA returned SPA HTML instead of our Express JSON/data proxy, fall back to direct fetch
      if (!ct.includes('text/html')) {
        return proxyResponse;
      }
    } catch {
      // Proxy endpoint unreachable in current environment — fall back to direct fetch below
    }
  }

  return fetchWithTimeout(url, timeoutMs, options?.headers);
}
