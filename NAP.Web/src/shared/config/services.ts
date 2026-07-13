/**
 * External Services Configuration (Server-side only)
 *
 * These values are server-side only and used by API routes and server components.
 * Environment-specific values are selected based on ENVIRONMENT variable.
 * Uses _STG suffix for staging, _PROD suffix for production.
 */

export interface ServicesConfig {
  // Catalog API
  catalogApiUrl: string;

  // Validation Toolkit
  toolkitUrl: string;

  // OpenTripPlanner GraphQL endpoint (infrastructure)
  otpGraphqlUrl: string;

  // Pelias geocoding service (infrastructure)
  peliasBaseUrl: string;
}

/**
 * Get services configuration (server-side only, injected at runtime via ConfigMap)
 * Each environment has its own ConfigMap with the correct values.
 */
export function getServicesConfig(): ServicesConfig {
  return {
    catalogApiUrl: process.env.CATALOG_API_URL || "",
    toolkitUrl: process.env.TOOLKIT_URL || "",
    otpGraphqlUrl: process.env.OTP_GRAPHQL_URL || "https://otp-v2.parking.binary.bg/otp/routers/default/index/graphql",
    peliasBaseUrl: process.env.PELIAS_BASE_URL || "https://pelias.parking.binary.bg",
  };
}

/**
 * Get individual service URLs (convenience functions)
 */
export function getCatalogApiUrl(): string {
  return getServicesConfig().catalogApiUrl;
}

export function getToolkitUrl(): string {
  return getServicesConfig().toolkitUrl;
}

export function getOtpGraphqlUrl(): string {
  return getServicesConfig().otpGraphqlUrl;
}

export function getPeliasBaseUrl(): string {
  return getServicesConfig().peliasBaseUrl;
}
