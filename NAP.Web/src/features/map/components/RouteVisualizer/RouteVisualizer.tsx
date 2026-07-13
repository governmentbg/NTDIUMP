"use client";

import { useEffect, useRef } from "react";
import { useRoutingContext, decodePolyline, getModeColorRGB } from "@/features/map";
import { LAYER_Z_INDEX } from "../../constants/layerZIndex";
import { useMapLayer } from "../../hooks/useMapLayer";

interface RouteVisualizerProps {
  view: any;
}

export function RouteVisualizer({ view }: RouteVisualizerProps) {
  const {
    startLocation,
    endLocation,
    selectedItinerary,
    highlightedLegIndex,
    setHighlightedLegIndex,
  } = useRoutingContext();
  const graphicsLayerRef = useRef<any>(null);

  // Register layer with centralized layer manager
  useMapLayer('route-layer', graphicsLayerRef.current, LAYER_Z_INDEX.ROUTE_LINES);

  useEffect(() => {
    if (!view || !view.map) return;

    let mounted = true;
    const currentView = view;

    // 2D view sizes
    const markerSize = 12;
    const baseLineWidth = 5;
    const highlightedLineWidth = 10;
    const outlineWidth = 14;

    const win = window as any;

    if (!win.require) return;

    win.require(
      ["esri/Graphic", "esri/layers/GraphicsLayer"],
      (Graphic: any, GraphicsLayer: any) => {
        if (!mounted || !currentView || !currentView.map) return;

        // Create or reuse layer
        let graphicsLayer = graphicsLayerRef.current;
        if (!graphicsLayer) {
          graphicsLayer = new GraphicsLayer({ id: "route-layer" });
          // Note: Don't add to map here - LayerManager will handle it
          graphicsLayerRef.current = graphicsLayer;
        }

        // Clear existing graphics
        graphicsLayer.removeAll();

        // Add start location marker
        if (startLocation) {
          const startMarker = new Graphic({
            geometry: {
              type: "point",
              longitude: startLocation.longitude,
              latitude: startLocation.latitude,
            },
            symbol: {
              type: "simple-marker",
              color: [34, 139, 34],
              size: markerSize,
              outline: {
                color: [255, 255, 255],
                width: 2,
              },
            },
            attributes: {
              title: "Start Location",
            },
          });
          graphicsLayer.add(startMarker);
        }

        // Add end location marker
        if (endLocation) {
          const endMarker = new Graphic({
            geometry: {
              type: "point",
              longitude: endLocation.longitude,
              latitude: endLocation.latitude,
            },
            symbol: {
              type: "simple-marker",
              color: [220, 20, 60],
              size: markerSize,
              outline: {
                color: [255, 255, 255],
                width: 2,
              },
            },
            attributes: {
              title: "End Location",
            },
          });
          graphicsLayer.add(endMarker);
        }

        // Draw route legs
        if (selectedItinerary && selectedItinerary.legs) {
          selectedItinerary.legs.forEach((leg, index) => {
            if (leg.legGeometry && leg.legGeometry.points) {
              // Decode the polyline
              const decodedPath = decodePolyline(leg.legGeometry.points);

              // Choose color based on mode (using shared color constants)
              // SUBWAY uses dark metro blue (#2b3c8f) instead of default color
              const color = leg.mode === 'SUBWAY' ? [43, 60, 143] : getModeColorRGB(leg.mode);

              const isHighlighted = highlightedLegIndex === index;

              // Adjust width based on highlight state
              const width = isHighlighted
                ? highlightedLineWidth
                : baseLineWidth;

              // Add animated pulsing outline for highlighted leg
              if (isHighlighted) {
                // Outer black outline for strong contrast
                const blackOutline = new Graphic({
                  geometry: {
                    type: "polyline",
                    paths: [decodedPath],
                  },
                  symbol: {
                    type: "simple-line",
                    color: [0, 0, 0, 0.8],
                    width: outlineWidth,
                    style: leg.mode === "WALK" ? "short-dash" : "solid",
                  },
                  attributes: {
                    legIndex: index,
                    mode: leg.mode,
                    isBlackOutline: true,
                  },
                });
                graphicsLayer.add(blackOutline);

                // White highlight outline
                const outlineGraphic = new Graphic({
                  geometry: {
                    type: "polyline",
                    paths: [decodedPath],
                  },
                  symbol: {
                    type: "simple-line",
                    color: [255, 255, 255, 1],
                    width: highlightedLineWidth + 2,
                    style: leg.mode === "WALK" ? "short-dash" : "solid",
                  },
                  attributes: {
                    legIndex: index,
                    mode: leg.mode,
                    isOutline: true,
                  },
                });
                graphicsLayer.add(outlineGraphic);
              }

              // Create polyline graphic with decoded path
              const lineGraphic = new Graphic({
                geometry: {
                  type: "polyline",
                  paths: [decodedPath],
                },
                symbol: {
                  type: "simple-line",
                  color: color,
                  width: width,
                  style: leg.mode === "WALK" ? "short-dash" : "solid",
                },
                attributes: {
                  legIndex: index,
                  mode: leg.mode,
                },
              });
              graphicsLayer.add(lineGraphic);
            }
          });
        }
      }
    );

    return () => {
      mounted = false;
    };
  }, [
    view,
    startLocation,
    endLocation,
    selectedItinerary,
    highlightedLegIndex,
  ]);

  // Add click event listener for route leg selection
  useEffect(() => {
    if (!view) return;

    const handleClick = (event: any) => {
      view.hitTest(event).then((response: any) => {
        if (response.results.length > 0) {
          const graphic = response.results.find(
            (result: any) =>
              result.graphic &&
              result.graphic.attributes &&
              typeof result.graphic.attributes.legIndex === "number" &&
              !result.graphic.attributes.isOutline &&
              !result.graphic.attributes.isBlackOutline
          );

          if (graphic) {
            const legIndex = graphic.graphic.attributes.legIndex;
            // Toggle selection: if already highlighted, deselect
            setHighlightedLegIndex(
              highlightedLegIndex === legIndex ? null : legIndex
            );
          } else {
            // Clicked on map but not on a leg - deselect
            setHighlightedLegIndex(null);
          }
        } else {
          // Clicked on empty space - deselect
          setHighlightedLegIndex(null);
        }
      });
    };

    const clickHandle = view.on("click", handleClick);

    return () => {
      clickHandle.remove();
    };
  }, [view, highlightedLegIndex, setHighlightedLegIndex]);

  // Center map on highlighted leg without zooming
  useEffect(() => {
    if (!view || !selectedItinerary || highlightedLegIndex === null) return;

    const leg = selectedItinerary.legs[highlightedLegIndex];
    if (!leg || !leg.legGeometry || !leg.legGeometry.points) return;

    // Decode the polyline to get coordinates
    const decodedPath = decodePolyline(leg.legGeometry.points);
    if (decodedPath.length === 0) return;

    // Calculate centroid of segment
    const lons = decodedPath.map((coord) => coord[0]);
    const lats = decodedPath.map((coord) => coord[1]);
    const centerLon = lons.reduce((sum, lon) => sum + lon, 0) / lons.length;
    const centerLat = lats.reduce((sum, lat) => sum + lat, 0) / lats.length;

    view.goTo({
      center: [centerLon, centerLat],
    }, {
      duration: 500
    }).catch((error: Error) => {
      console.error("Error centering on leg:", error);
    });
  }, [view, selectedItinerary, highlightedLegIndex]);

  return null;
}
