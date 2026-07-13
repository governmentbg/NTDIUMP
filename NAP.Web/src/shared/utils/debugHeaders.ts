/**
 * Debug Headers Utility (Staging Environment Only)
 *
 * Adds X-Debug-* headers to API responses to help diagnose
 * environment variable configuration issues.
 *
 * These headers are ONLY added when ENVIRONMENT=staging.
 * They are visible in the browser's Network tab.
 */

type DebugHeaderValue = string | undefined;

interface DebugHeadersConfig {
  [key: string]: DebugHeaderValue;
}

/**
 * Check if we're in staging environment
 */
export function isStaging(): boolean {
  return process.env.ENVIRONMENT === "staging";
}

/**
 * Create debug headers object for staging environment.
 * Returns empty object for non-staging environments.
 *
 * @param config - Object mapping header names to values
 * @returns Headers object with X-Debug-* prefixed keys
 *
 * @example
 * const headers = getDebugHeaders({
 *   'Catalog-API-URL': process.env.CATALOG_API_URL,
 *   'Toolkit-URL': process.env.TOOLKIT_URL,
 * });
 * // Returns: { 'X-Debug-Catalog-API-URL': 'https://...', 'X-Debug-Toolkit-URL': 'MISSING' }
 */
export function getDebugHeaders(config: DebugHeadersConfig): Record<string, string> {
  if (!isStaging()) {
    return {};
  }

  const headers: Record<string, string> = {};

  for (const [name, value] of Object.entries(config)) {
    headers[`X-Debug-${name}`] = value || "MISSING";
  }

  return headers;
}

/**
 * Apply debug headers to a NextResponse.
 * Only adds headers in staging environment.
 *
 * @param response - NextResponse object to modify
 * @param config - Debug header configuration
 * @returns The modified response
 */
export function applyDebugHeaders(
  response: Response,
  config: DebugHeadersConfig
): Response {
  if (!isStaging()) {
    return response;
  }

  const headers = getDebugHeaders(config);

  for (const [name, value] of Object.entries(headers)) {
    response.headers.set(name, value);
  }

  return response;
}
