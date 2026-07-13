import { NextRequest, NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

/**
 * Middleware for BGNAP Portal (public application, no authentication).
 *
 * Purpose:
 * 1. Handle internationalization routing (locale detection and redirects)
 * 2. Add security headers to all responses
 *
 * This middleware does NOT perform authentication or authorization checks -
 * the portal is fully public.
 *
 * BFF Pattern: API routes in /api/* will proxy requests to backend services,
 * handling request transformation and security without user authentication.
 */

// Create the next-intl middleware
const intlMiddleware = createMiddleware(routing);

// Add security headers to a response
function addSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains"
  );
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow static files to pass through
  if (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/static/") ||
    pathname.includes(".")
  ) {
    const response = NextResponse.next();
    response.headers.set("X-Content-Type-Options", "nosniff");
    return response;
  }

  // Allow ALL API routes to pass through without locale handling
  // Check both /api/ and /*/api/ for basePath deployments
  if (pathname.startsWith("/api/") || pathname.includes("/api/")) {
    return addSecurityHeaders(NextResponse.next());
  }

  // Handle internationalization for page routes
  const response = intlMiddleware(request);

  // Add security headers
  return addSecurityHeaders(response);
}

export const config = {
  matcher: [
    // Match root path explicitly
    "/",
    // Match all paths except static assets and API routes
    // API routes are excluded to avoid middleware buffering request bodies (e.g. file uploads)
    "/((?!_next/static|_next/image|assets|static|favicon.ico|sw.js|site.webmanifest|api/).*)",
  ],
};
