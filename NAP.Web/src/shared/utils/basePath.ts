/**
 * Base path utilities for handling Next.js basePath in client-side code.
 *
 * When Next.js basePath is configured, native HTML elements (like <video>, <audio>)
 * and fetch() calls don't automatically include the basePath. Use these utilities
 * to ensure URLs are correctly prefixed.
 *
 * Note: Next.js Image component handles basePath automatically.
 */

/**
 * The Next.js basePath, or empty string if not configured.
 * This is set at build time via NEXT_PUBLIC_BASE_PATH env variable.
 */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

/**
 * Prefixes a path with the basePath.
 * Use for native HTML elements (video, audio, etc.) and fetch() calls.
 *
 * @example
 * // For native elements
 * <video src={withBasePath("/images/video.mp4")} />
 *
 * @example
 * // For fetch calls
 * fetch(withBasePath("/api/data"))
 */
export function withBasePath(path: string): string {
  // Don't double-prefix if path already starts with basePath
  if (basePath && path.startsWith(basePath)) {
    return path;
  }
  return `${basePath}${path}`;
}
