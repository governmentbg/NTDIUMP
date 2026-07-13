import type { EsriConfig } from "@/shared/types";

/**
 * ESRI Configuration (Server-side only)
 *
 * Values are injected via ConfigMap at runtime.
 * Each environment (staging/production) has its own ConfigMap,
 * so no _STG/_PROD suffixes are needed.
 */
export function getEsriConfig(): EsriConfig {
  return {
    portalUrl: process.env.ESRI_PORTAL_URL || "https://sipbg.gov.bg/portal",
    webmapId: process.env.ESRI_WEBMAP_ID || "3cb05e86eb00478c9d89d3cfdb410551",
    worldImageryBaseUrl: process.env.ESRI_WORLD_IMAGERY_BASE_URL || "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer",
    worldImageryReferenceUrl: process.env.ESRI_WORLD_IMAGERY_REFERENCE_URL || "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer",
    stopsServiceUrl: process.env.ESRI_STOPS_SERVICE_URL || "https://sipbg.gov.bg/arcgis/rest/services/NTD/GTFS_Schedule/MapServer/0",
    linesServiceUrl: process.env.ESRI_LINES_SERVICE_URL || "https://sipbg.gov.bg/arcgis/rest/services/NTD/GTFS_Schedule/MapServer/1",
    settlementsServiceUrl: process.env.ESRI_SETTLEMENTS_SERVICE_URL || "https://sipbg.gov.bg/arcgis/rest/services/NTD/NAP_Admin/MapServer/0",
    railwayServiceUrl: process.env.ESRI_RAILWAY_SERVICE_URL || "https://sipbg.gov.bg/arcgis/rest/services/NTD/NRIC_RW/MapServer/0",
    poiPointServiceUrl: process.env.ESRI_POI_POINT_SERVICE_URL || "https://sipbg.gov.bg/arcgis/rest/services/NTD/NAP_D2_POI/MapServer/2",
  };
}
