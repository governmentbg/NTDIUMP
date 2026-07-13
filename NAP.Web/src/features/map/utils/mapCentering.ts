import MapView from "@arcgis/core/views/MapView";

interface CenterOptions {
  zoom?: number;
  duration?: number;
}

/**
 * Centers map view on a geographic point.
 *
 * This function uses ArcGIS MapView's built-in `goTo()` method.
 * UI overlay padding (for EntitySheet bottom sheet/side panel) is handled
 * by setting `mapView.padding` in MapContainer, which automatically affects
 * all centering operations.
 *
 * @param mapView - ArcGIS MapView instance
 * @param longitude - Longitude of point to center on
 * @param latitude - Latitude of point to center on
 * @param options - Optional zoom level and animation duration
 *
 * @example
 * ```typescript
 * await centerMapOnEntity(mapView, vehicle.lon, vehicle.lat, { zoom: 15, duration: 500 });
 * ```
 */
export async function centerMapOnEntity(
  mapView: MapView,
  longitude: number,
  latitude: number,
  options: CenterOptions = {}
): Promise<void> {
  const { zoom, duration = 500 } = options;

  // Simple goTo - padding is handled by mapView.padding property
  await mapView.goTo(
    {
      center: [longitude, latitude],
      ...(zoom !== undefined && { zoom: Math.max(mapView.zoom, zoom) }),
    },
    { duration, animate: true }
  );
}
