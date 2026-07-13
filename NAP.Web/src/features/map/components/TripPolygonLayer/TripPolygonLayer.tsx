"use client";

import { useEffect, useRef, useState } from "react";
import { useRoutingContext } from "../../contexts/RoutingContext";
import { decodePolyline } from "../../utils/polylineDecoder";
import { LAYER_SCALES } from "../../constants";
import { LAYER_Z_INDEX } from "../../constants/layerZIndex";
import { getModeColorHex } from "@/shared/constants";
import { useMapLayer } from "../../hooks/useMapLayer";
import { fetchTripGeometry } from "../../services/vehicleApi";

interface TripPolygonLayerProps {
  view: any;
}

export function TripPolygonLayer({ view }: TripPolygonLayerProps) {
  const { selectedVehicle, incomingVehicleTripIds, selectedStop } = useRoutingContext();
  const graphicsLayerRef = useRef<any>(null);
  const fetchedTripsRef = useRef<Set<string>>(new Set());
  const [graphicsLayer, setGraphicsLayer] = useState<any>(null);

  // Register layer with centralized layer manager
  useMapLayer('trip-polygon', graphicsLayer, LAYER_Z_INDEX.TRIP_POLYLINE);

  useEffect(() => {
    if (!view || !view.map) return;

    let mounted = true;
    const currentView = view;
    const win = window as any;

    if (!win.require) return;

    win.require(
      ["esri/Graphic", "esri/layers/GraphicsLayer"],
      (Graphic: any, GraphicsLayer: any) => {
        if (!mounted || !currentView || !currentView.map) return;

        // Create or reuse layer
        let layer = graphicsLayerRef.current;
        if (!layer) {
          layer = new GraphicsLayer({
            id: "trip-polygon-layer",
            minScale: LAYER_SCALES.TRIP_POLYLINE.minScale,
            maxScale: LAYER_SCALES.TRIP_POLYLINE.maxScale
          });
          graphicsLayerRef.current = layer;
          setGraphicsLayer(layer);
        }

        // Clear existing graphics
        layer.removeAll();

        if (!selectedVehicle?.tripGeometry?.geometry) return;

        try {
          // Decode trip polyline
          const decodedPath = decodePolyline(selectedVehicle.tripGeometry.geometry);

          // Get color based on vehicle mode
          const modalityColor = getModeColorHex(selectedVehicle.mode);

          // Convert hex color to RGBA array for ArcGIS
          const hexToRgba = (hex: string): [number, number, number, number] => {
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            const a = hex.length === 9 ? parseInt(hex.slice(7, 9), 16) / 255 : 1;
            return [r, g, b, a * 0.8]; // Apply transparency
          };

          // Create polyline graphic for trip route
          const tripPolyline = new Graphic({
            geometry: {
              type: "polyline",
              paths: [decodedPath],
            },
            symbol: {
              type: "simple-line",
              color: hexToRgba(modalityColor),
              width: 6,
              style: "solid",
            },
            attributes: {
              tripId: selectedVehicle.tripId,
            },
          });

          layer.add(tripPolyline);
        } catch (error) {
          console.error("Error rendering trip polygon:", error);
        }
      }
    );

    return () => {
      mounted = false;
      // Cleanup handled by LayerManager via useMapLayer hook
    };
  }, [view, selectedVehicle]);

  // Render polylines for all incoming vehicle trips when stop selected
  useEffect(() => {
    if (!view || !view.map) return;
    if (!graphicsLayerRef.current) return;
    if (selectedVehicle) return; // Don't render incoming trips when vehicle is selected

    const graphicsLayer = graphicsLayerRef.current;
    const win = window as any;
    if (!win.require) return;

    if (incomingVehicleTripIds.length === 0) {
      // Clear all incoming trip polylines
      const graphics = graphicsLayer.graphics.toArray();
      graphics.forEach((g: any) => {
        if (g.attributes?.isIncoming) {
          graphicsLayer.remove(g);
        }
      });
      fetchedTripsRef.current.clear();
      return;
    }

    let mounted = true;

    // Remove graphics for trips that are no longer in the list
    const currentTripIdSet = new Set(incomingVehicleTripIds);
    const graphics = graphicsLayer.graphics.toArray();
    graphics.forEach((g: any) => {
      if (g.attributes?.isIncoming && !currentTripIdSet.has(g.attributes.tripId)) {
        graphicsLayer.remove(g);
        fetchedTripsRef.current.delete(g.attributes.tripId);
      }
    });

    // Fetch and render only new trips
    const fetchTrips = async () => {
      for (const tripId of incomingVehicleTripIds) {
        if (!mounted) return;
        if (fetchedTripsRef.current.has(tripId)) continue; // Already rendered

        try {
          const tripGeometry = await fetchTripGeometry(tripId);
          if (!mounted || !tripGeometry?.geometry) continue;

          fetchedTripsRef.current.add(tripId);

          win.require(["esri/Graphic"], (Graphic: any) => {
            if (!mounted) return;

            let decodedPath = decodePolyline(tripGeometry.geometry);

            // Trim path to selected stop if stop is selected
            if (selectedStop) {
              const findClosestPointIndex = (path: [number, number][], lat: number, lon: number): number => {
                let minDistance = Infinity;
                let closestIndex = path.length - 1;

                for (let i = 0; i < path.length; i++) {
                  const [pathLon, pathLat] = path[i];
                  const distance = Math.sqrt(
                    Math.pow(pathLat - lat, 2) + Math.pow(pathLon - lon, 2)
                  );
                  if (distance < minDistance) {
                    minDistance = distance;
                    closestIndex = i;
                  }
                }
                return closestIndex;
              };

              const stopIndex = findClosestPointIndex(decodedPath, selectedStop.lat, selectedStop.lon);
              decodedPath = decodedPath.slice(0, stopIndex + 1);
            }

            const modalityColor = getModeColorHex(tripGeometry.route.mode);
            const hexToRgba = (hex: string): [number, number, number, number] => {
              const r = parseInt(hex.slice(1, 3), 16);
              const g = parseInt(hex.slice(3, 5), 16);
              const b = parseInt(hex.slice(5, 7), 16);
              return [r, g, b, 0.4];
            };

            const tripPolyline = new Graphic({
              geometry: {
                type: "polyline",
                paths: [decodedPath],
              },
              symbol: {
                type: "simple-line",
                color: hexToRgba(modalityColor),
                width: 3,
                style: "solid",
              },
              attributes: {
                tripId: tripId,
                isIncoming: true,
              },
            });

            graphicsLayer.add(tripPolyline);
          });
        } catch (error) {
          // Silent fail - trip may not have geometry
        }
      }
    };

    fetchTrips();

    return () => {
      mounted = false;
    };
  }, [view, incomingVehicleTripIds, selectedVehicle, selectedStop]);

  return null;
}
