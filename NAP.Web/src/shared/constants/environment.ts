/**
 * Get base URL
 * - Client-side: uses window.location.origin (browser knows its own URL)
 * - Server-side: uses BASE_URL from environment (set via ConfigMap)
 */
export const getBaseUrl = (): string => {
  // Client-side - browser knows its own origin
  if (typeof window !== "undefined") {
    return window.location.origin;
  }

  // Server-side - use BASE_URL from ConfigMap
  return process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
};

// For backwards compatibility
export const baseUrl =
  typeof window !== "undefined" ? window.location.origin : "";

/**
 * Get Admin Portal URL
 * - Server-side: uses ADMIN_PORTAL_URL from ConfigMap
 */
export const getAdminPortalUrl = (): string => {
  return (
    process.env.ADMIN_PORTAL_URL ||
    ""
  );
};

/**
 * Get Feedback Survey URL (same for all environments)
 */
export const getFeedbackSurveyUrl = (): string => {
  return (
    process.env.FEEDBACK_SURVEY_URL ||
    "https://survey123.arcgis.com/share/903ce37f0a5442e7893d4f3fa5216ef3?portalUrl=https://sipbg.gov.bg/portal"
  );
};

/**
 * Get Catalog API URL (server-side only, injected at runtime via ConfigMap)
 */
export const getCatalogApiUrl = (): string => {
  return (
    process.env.CATALOG_API_URL || ""
  );
};

/**
 * Get Validation Toolkit URL (server-side only, injected at runtime via ConfigMap)
 */
export const getToolkitUrl = (): string => {
  return process.env.TOOLKIT_URL || "";
};

/**
 * Get OTP GraphQL URL (server-side only, injected at runtime via ConfigMap)
 */
export const getOtpGraphqlUrl = (): string => {
  return (
    process.env.OTP_GRAPHQL_URL ||
    "https://otp-v2.parking.binary.bg/otp/routers/default/index/graphql"
  );
};

/**
 * Get Pelias Base URL (server-side only, injected at runtime via ConfigMap)
 */
export const getPeliasBaseUrl = (): string => {
  return process.env.PELIAS_BASE_URL || "https://pelias.parking.binary.bg";
};
