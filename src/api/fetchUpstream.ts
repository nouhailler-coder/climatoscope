/**
 * ClimatOSCOPE — Unified Upstream Climate Fetch Transport
 * Routes browser requests through the same-origin /api/climate-proxy Express endpoint
 * to bypass third-party CORS restrictions, with direct-fetch fallback only when the
 * backend proxy is not mounted (e.g. static preview or unit tests).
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
  const timeoutId = setTimeout(() => controller.abort(new Error(`Request timed out after ${timeoutMs}ms`)), timeoutMs);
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
  const directTimeoutMs = options?.timeoutMs ?? 10000;
  // Give the browser proxy call more time than the server's 9s upstream timeout so server errors propagate cleanly
  const proxyTimeoutMs = Math.max(directTimeoutMs, 15000);

  const canUseBrowserProxy =
    typeof window !== 'undefined' &&
    typeof window.location !== 'undefined' &&
    /^https?:/i.test(window.location.protocol) &&
    !url.startsWith('/');

  if (canUseBrowserProxy) {
    const refreshParam = options?.forceRefresh ? '&refresh=1' : '';
    const proxyUrl = `/api/climate-proxy?url=${encodeURIComponent(url)}${refreshParam}`;

    try {
      const proxyResponse = await fetchWithTimeout(proxyUrl, proxyTimeoutMs, {
        Accept: options?.headers?.Accept || 'text/plain, text/csv, application/json;q=0.9, */*;q=0.5',
      });
      const ct = (proxyResponse.headers.get('content-type') || '').toLowerCase();

      // If Express proxy answered (not an HTML SPA fallback), return its response directly
      if (!ct.includes('text/html') && proxyResponse.status !== 405) {
        return proxyResponse;
      }
    } catch (err) {
      // If our proxy request itself timed out, do not silently trigger a CORS-blocked direct fetch
      if ((err as Error)?.name === 'AbortError') {
        throw err;
      }
      // Proxy endpoint unreachable in static environment — fall back to direct fetch below
    }
  }

  return fetchWithTimeout(url, directTimeoutMs, options?.headers);
}
