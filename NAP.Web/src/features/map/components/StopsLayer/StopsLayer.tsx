"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useRoutingContext } from "../../contexts/RoutingContext";
import { fetchStopsInBounds, fetchStopDetails, fetchStopArrivals, fetchCombinedStopDetails, fetchCombinedStopArrivals } from "../../services/transitApi";
import type { Stop, StopWithRoutes, StopArrivalsResponse } from "../../types/transit.types";
import { LAYER_SCALES } from "../../constants";
import { getModeColorHex, getScheduleDeviationColor } from "@/shared/constants";
import { getModePrefix } from "../../utils/formatting";

interface StopsLayerProps {
  view: any;
}

export function StopsLayer({ view }: StopsLayerProps) {
  const t = useTranslations("map.stops");
  const tModes = useTranslations("map.routing.modes");
  const { setSelectedStop, selectedStop, originStop, destinationStop, startLocation, endLocation, selectedItinerary, setOriginStop, setDestinationStop, setSelectedVehicle } = useRoutingContext();
  const stopsRef = useRef<Stop[]>([]);
  const stopGroupsRef = useRef<Map<string, Stop[]>>(new Map());
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const graphicsLayerRef = useRef<any>(null);
  const [hoverStopData, setHoverStopData] = useState<{ details: StopWithRoutes; arrivals: StopArrivalsResponse } | null>(null);
  const hoverFetchRef = useRef<AbortController | null>(null);
  const hoverDivRef = useRef<HTMLDivElement | null>(null);
  const suppressHoverRef = useRef<boolean>(false);

  // Routing mode is active when a route has been calculated and is displayed
  const isRoutingModeActive = Boolean(selectedItinerary);
  const isRoutingModeActiveRef = useRef<boolean>(isRoutingModeActive);

  // Keep ref in sync with current routing mode state
  useEffect(() => {
    isRoutingModeActiveRef.current = isRoutingModeActive;
  }, [isRoutingModeActive]);

  // Fetch and render stops based on current viewport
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

        // Remove existing stops layer
        const existingLayer = currentView.map.findLayerById("stops-layer");
        if (existingLayer) {
          currentView.map.remove(existingLayer);
        }

        const graphicsLayer = new GraphicsLayer({
          id: "stops-layer",
          minScale: LAYER_SCALES.TRANSIT_STOPS.minScale,
          maxScale: LAYER_SCALES.TRANSIT_STOPS.maxScale
        });
        graphicsLayerRef.current = graphicsLayer;
        currentView.map.add(graphicsLayer);

        const getStopColor = (stop: Stop): [number, number, number] => {
          if (originStop && stop.gtfsId === originStop.gtfsId) {
            return [34, 197, 94]; // Green for origin
          }
          if (destinationStop && stop.gtfsId === destinationStop.gtfsId) {
            return [239, 68, 68]; // Red for destination
          }
          return [0, 91, 148]; // Blue default #005B94
        };

        const getStopSize = (stop: Stop): number => {
          if (selectedStop && stop.gtfsId === selectedStop.gtfsId) {
            return 16; // Larger for selected
          }
          return 10; // Default size
        };

        const getStopOutlineWidth = (stop: Stop): number => {
          if (selectedStop && stop.gtfsId === selectedStop.gtfsId) {
            return 3; // Thicker outline for selected
          }
          return 2; // Default outline
        };

        const loadStops = async () => {
          if (!currentView || currentView.destroyed) return;

          // Skip loading stops if one is selected (handled by separate effect)
          if (selectedStop) return;

          try {
            const extent = currentView.extent;

            // Convert Web Mercator extent to geographic coordinates (WGS84)
            const win = window as any;
            const webMercatorUtils: any = await new Promise((resolve) => {
              win.require(["esri/geometry/support/webMercatorUtils"], resolve);
            });

            const geographicExtent = webMercatorUtils.webMercatorToGeographic(extent);

            // Extract bounding box from geographic extent
            const bounds = {
              minLat: geographicExtent.ymin,
              minLon: geographicExtent.xmin,
              maxLat: geographicExtent.ymax,
              maxLon: geographicExtent.xmax,
            };

            const stops = await fetchStopsInBounds(bounds);
            // Filter out inactive stops (stops with no routes)
            const activeStops = stops.filter(s => s.routes && s.routes.length > 0);
            stopsRef.current = activeStops;

            // Clear existing graphics
            graphicsLayer.removeAll();

            // Group stops by exact coordinates
            const stopGroups = new Map<string, Stop[]>();
            activeStops.forEach(stop => {
              const key = `${stop.lat},${stop.lon}`;
              if (!stopGroups.has(key)) {
                stopGroups.set(key, []);
              }
              stopGroups.get(key)!.push(stop);
            });
            stopGroupsRef.current = stopGroups;

            // Add stop markers (same visual for single or grouped)
            stopGroups.forEach((groupStops) => {
              const stop = groupStops[0];

              const marker = new Graphic({
                geometry: {
                  type: "point",
                  longitude: stop.lon,
                  latitude: stop.lat,
                },
                symbol: {
                  type: "simple-marker",
                  color: getStopColor(stop),
                  size: getStopSize(stop),
                  outline: {
                    color: [255, 255, 255],
                    width: getStopOutlineWidth(stop),
                  },
                },
                attributes: {
                  stopIds: groupStops.map(s => s.gtfsId),
                  stopName: stop.name,
                  stopCode: stop.code,
                  stopId: stop.gtfsId,
                },
              });
              graphicsLayer.add(marker);
            });
          } catch (error) {
            console.error("Error loading stops:", error);
          }
        };

        // Initial load
        if (currentView.ready) {
          loadStops();
        } else {
          currentView.when(() => {
            if (mounted) loadStops();
          });
        }

        // Handle viewport changes with debounce
        const handleViewChange = () => {
          if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
          }

          debounceTimerRef.current = setTimeout(() => {
            if (mounted) loadStops();
          }, 300);
        };

        const extentWatchHandle = currentView.watch("extent", handleViewChange);

        return () => {
          extentWatchHandle.remove();
          if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
          }
        };
      }
    );

    return () => {
      mounted = false;
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [view, originStop, destinationStop, selectedStop]);

  // Update stop visibility when selection changes - hide all except selected
  useEffect(() => {
    if (!graphicsLayerRef.current) return;

    const graphicsLayer = graphicsLayerRef.current;
    if (!graphicsLayer.graphics) return;

    const win = window as any;
    if (!win.require) return;

    if (selectedStop) {
      win.require(["esri/Graphic", "esri/geometry/Point"], (Graphic: any, Point: any) => {
        const graphics = graphicsLayer.graphics.toArray();
        graphicsLayer.removeAll();

        // Find the selected stop graphic
        const selectedGraphic = graphics.find((g: any) => {
          const stopIds = g.attributes?.stopIds || [];
          return stopIds.includes(selectedStop.gtfsId);
        });

        if (selectedGraphic) {
          // Update selected stop symbol
          selectedGraphic.symbol = {
            type: "simple-marker",
            color: [0, 91, 148], // Blue (same as unfocused)
            size: 16,
            outline: {
              color: [255, 255, 255],
              width: 3,
            },
          };
          graphicsLayer.add(selectedGraphic);
        } else {
          // Selected stop not in graphics, create new one
          const newGraphic = new Graphic({
            geometry: new Point({
              longitude: selectedStop.lon,
              latitude: selectedStop.lat,
            }),
            symbol: {
              type: "simple-marker",
              color: [0, 91, 148], // Blue (same as unfocused)
              size: 16,
              outline: {
                color: [255, 255, 255],
                width: 3,
              },
            },
            attributes: {
              stopIds: [(selectedStop as any)._colocatedStopIds || [selectedStop.gtfsId]].flat(),
              stopName: selectedStop.name,
              stopCode: selectedStop.code,
              stopId: selectedStop.gtfsId,
            },
          });
          graphicsLayer.add(newGraphic);
        }
      });
    }
    // When deselected, main effect will restore all stops
  }, [selectedStop]);

  // Handle stop marker clicks
  useEffect(() => {
    if (!view) return;

    const handleClick = (event: any) => {
      view.hitTest(event).then((response: any) => {
        if (response.results.length > 0) {
          // Check if a vehicle was clicked first - if so, skip stop processing
          const vehicleResult = response.results.find(
            (result: any) =>
              result.graphic &&
              result.graphic.layer &&
              result.graphic.layer.id === "vehicles-layer"
          );

          if (vehicleResult) {
            return; // Vehicle clicked, let VehiclesLayer handle it
          }

          // Now check for stops
          const graphic = response.results.find(
            (result: any) =>
              result.graphic &&
              result.graphic.attributes &&
              result.graphic.attributes.stopId
          );

          if (graphic) {
            // Hide hover tooltip and suppress further hover events
            suppressHoverRef.current = true;
            if (hoverDivRef.current) {
              hoverDivRef.current.style.display = "none";
            }

            const attrs = graphic.graphic.attributes;
            const stopId = attrs.stopId;
            const stop = stopsRef.current.find((s) => s.gtfsId === stopId);

            if (stop) {
              // Attach co-located stop IDs to the stop object
              const stopWithMetadata = {
                ...stop,
                _colocatedStopIds: attrs.stopIds || [stopId]
              };

              // Check for keyboard modifiers
              const ctrlOrCmd = event.native?.ctrlKey || event.native?.metaKey;
              const shift = event.native?.shiftKey;

              if (ctrlOrCmd && shift) {
                // Ctrl/Cmd + Shift: Set as destination
                setDestinationStop(stopWithMetadata);
              } else if (ctrlOrCmd) {
                // Ctrl/Cmd only: Set as origin
                setOriginStop(stopWithMetadata);
              } else {
                // No modifier: Show details panel (clear vehicle selection)
                setSelectedVehicle(null);
                setSelectedStop(stopWithMetadata);
              }
            }
          }
        }
      });
    };

    const clickHandle = view.on("click", handleClick);

    return () => {
      clickHandle.remove();
    };
  }, [view, setSelectedStop, setOriginStop, setDestinationStop, setSelectedVehicle]);

  // Handle stop marker hover
  useEffect(() => {
    if (!view) return;

    let currentStopId: string | null = null;

    const handlePointerMove = (event: any) => {
      view.hitTest(event).then((response: any) => {
        const result = response.results.find(
          (r: any) =>
            r.graphic &&
            r.graphic.layer &&
            r.graphic.layer.id === "stops-layer" &&
            r.graphic.attributes &&
            r.graphic.attributes.stopId
        );

        if (result && !suppressHoverRef.current) {
          const attrs = result.graphic.attributes;

          if (!hoverDivRef.current) {
            hoverDivRef.current = document.createElement("div");
            hoverDivRef.current.style.position = "absolute";
            hoverDivRef.current.style.pointerEvents = "none";
            hoverDivRef.current.style.zIndex = "1000";
            hoverDivRef.current.style.backgroundColor = "rgba(255, 255, 255, 0.92)";
            hoverDivRef.current.style.border = "1px solid #9ca3af";
            hoverDivRef.current.className = "rounded-md px-3 py-2 text-sm text-foreground shadow-md";
            view.container.appendChild(hoverDivRef.current);
          }

          // Fetch data if hovering new stop
          if (currentStopId !== attrs.stopId) {
            currentStopId = attrs.stopId;

            // Cancel previous fetch
            if (hoverFetchRef.current) {
              hoverFetchRef.current.abort();
            }

            hoverFetchRef.current = new AbortController();
            const fetchStopId = attrs.stopId;
            const fetchTooltipDiv = hoverDivRef.current;

            // Show loading state
            hoverDivRef.current.innerHTML = `
              <div class="font-semibold mb-1.5">${attrs.stopName}</div>
              ${attrs.stopCode ? `<div class="text-muted-foreground text-xs mb-1">Code: ${attrs.stopCode}</div>` : ''}
              <div class="text-muted-foreground text-xs italic">Loading...</div>
            `;

            // Timeout wrapper for fetch
            const fetchWithTimeout = (promise: Promise<any>, timeoutMs: number) => {
              return Promise.race([
                promise,
                new Promise((_, reject) =>
                  setTimeout(() => reject(new Error('timeout')), timeoutMs)
                )
              ]);
            };

            // Fetch stop details and arrivals with 5s timeout
            // Use combined approach if multiple colocated stops
            const stopIds = attrs.stopIds || [attrs.stopId];
            const fetchPromise = stopIds.length > 1
              ? Promise.all([
                  fetchCombinedStopDetails(stopIds),
                  fetchCombinedStopArrivals(stopIds, 3)
                ])
              : Promise.all([
                  fetchStopDetails(attrs.stopId),
                  fetchStopArrivals(attrs.stopId, 3)
                ]);

            fetchWithTimeout(fetchPromise, 5000).then(([details, arrivals]: any) => {
              // Check if still hovering same stop and tooltip div still valid
              if (fetchStopId === currentStopId && fetchTooltipDiv && fetchTooltipDiv.parentNode) {
                const routes = details.routes;
                const now = Date.now() / 1000;

                const nextArrivals = arrivals.stop.stoptimesForPatterns
                  .flatMap((p: any) => p.stoptimes.map((st: any) => ({
                    route: p.pattern.route,
                    headsign: p.pattern.headsign,
                    time: st.realtimeDeparture,
                    serviceDay: st.serviceDay,
                    delay: st.departureDelay,
                    realtimeState: st.realtimeState,
                    absoluteTime: st.serviceDay + st.realtimeDeparture
                  })))
                  .filter((arr: any) => arr.absoluteTime > now)
                  .sort((a: any, b: any) => a.absoluteTime - b.absoluteTime)
                  .slice(0, 3);

                fetchTooltipDiv.innerHTML = `
                  <div class="font-semibold mb-1.5">${attrs.stopName}</div>
                  ${attrs.stopCode ? `<div class="text-muted-foreground text-xs mb-1.5">Code: ${attrs.stopCode}</div>` : ''}
                  ${routes.length > 0 ? `
                    <div class="text-xs mb-1.5">
                      <div class="text-muted-foreground mb-0.5">Routes:</div>
                      <div class="flex gap-1 flex-wrap">${routes.map((r: any) => {
                        const modeColor = getModeColorHex(r.mode);
                        const modePrefix = getModePrefix(r.mode);
                        return `<span class="px-1.5 py-0.5 text-white rounded text-[10px] font-medium" style="background-color: ${modeColor}">${modePrefix}${r.shortName}</span>`;
                      }).join('')}</div>
                    </div>
                  ` : ''}
                  ${nextArrivals.length > 0 ? `
                    <div class="text-xs border-t pt-1.5 mt-1.5">
                      <div class="text-muted-foreground mb-0.5">Next arrivals:</div>
                      ${nextArrivals.map((arr: any) => {
                        const minutesUntil = Math.floor((arr.absoluteTime - now) / 60);
                        const delayColor = getScheduleDeviationColor(arr.delay, arr.realtimeState);
                        const modeColor = getModeColorHex(arr.route.mode);
                        const modePrefix = getModePrefix(arr.route.mode);
                        const delayMin = Math.round(arr.delay / 60);
                        const delayText = Math.abs(delayMin) === 0 ? '' : `${delayMin > 0 ? '+' : ''}${delayMin}m`;
                        return `
                          <div class="flex items-center gap-1.5 mb-0.5">
                            <span class="px-1 py-0.5 text-white rounded text-[10px] font-medium min-w-[24px] text-center" style="background-color: ${modeColor}">${modePrefix}${arr.route.shortName}</span>
                            <span class="text-[10px] text-muted-foreground flex-1 truncate">${arr.headsign || 'N/A'}</span>
                            <span class="text-[10px] font-medium">${minutesUntil < 1 ? 'Now' : minutesUntil + 'm'}</span>
                            ${delayText ? `<span class="text-[9px] ${delayColor}">${delayText}</span>` : ''}
                          </div>
                        `;
                      }).join('')}
                    </div>
                  ` : ''}
                  ${!isRoutingModeActiveRef.current ? '<div class="text-muted-foreground text-xs mt-1.5 italic opacity-70">Click for details</div>' : ''}
                `;
              }
            }).catch((error) => {
              // Show error message if still hovering same stop
              if (fetchStopId === currentStopId && fetchTooltipDiv && fetchTooltipDiv.parentNode) {
                const errorMsg = error.message === 'timeout' ? 'Request timeout' : 'Failed to load data';
                fetchTooltipDiv.innerHTML = `
                  <div class="font-semibold mb-1.5">${attrs.stopName}</div>
                  ${attrs.stopCode ? `<div class="text-muted-foreground text-xs mb-1">Code: ${attrs.stopCode}</div>` : ''}
                  <div class="text-destructive text-xs">${errorMsg}</div>
                  ${!isRoutingModeActiveRef.current ? '<div class="text-muted-foreground text-xs mt-1.5 italic opacity-70">Click for details</div>' : ''}
                `;
              }
            });
          }

          if (hoverDivRef.current) {
            hoverDivRef.current.style.left = `${event.x + 15}px`;
            hoverDivRef.current.style.top = `${event.y + 15}px`;
            hoverDivRef.current.style.display = "block";
          }

          if (view.container) {
            view.container.style.cursor = "pointer";
          }
        } else {
          if (hoverDivRef.current) {
            hoverDivRef.current.style.display = "none";
          }
          currentStopId = null;
          if (hoverFetchRef.current) {
            hoverFetchRef.current.abort();
            hoverFetchRef.current = null;
          }
          if (view.container) {
            view.container.style.cursor = "default";
          }
          suppressHoverRef.current = false;
        }
      });
    };

    const pointerMoveHandle = view.on("pointer-move", handlePointerMove);

    return () => {
      pointerMoveHandle.remove();
      if (hoverDivRef.current && hoverDivRef.current.parentNode) {
        hoverDivRef.current.parentNode.removeChild(hoverDivRef.current);
        hoverDivRef.current = null;
      }
      if (hoverFetchRef.current) {
        hoverFetchRef.current.abort();
      }
      if (view.container) {
        view.container.style.cursor = "default";
      }
    };
  }, [view, t, tModes]);

  // Cleanup effect: remove layer when component unmounts
  useEffect(() => {
    const currentView = view;

    return () => {
      if (!currentView || !currentView.map) return;

      const win = window as any;
      if (!win.require) return;

      win.require([], () => {
        const existingLayer = currentView.map?.findLayerById("stops-layer");
        if (existingLayer) {
          currentView.map.remove(existingLayer);
        }
      });
    };
  }, [view]);

  return null;
}
