/**
 * ESRI Configuration Types
 * Used by both client-side hooks and server-side config
 */

export interface EsriConfig {
  // Portal and WebMap
  portalUrl: string;
  webmapId: string;

  // Base map layers
  worldImageryBaseUrl: string;
  worldImageryReferenceUrl: string;

  // Feature service layers
  stopsServiceUrl: string;
  linesServiceUrl: string;
  settlementsServiceUrl: string;
  railwayServiceUrl: string;
  poiPointServiceUrl: string;
}
