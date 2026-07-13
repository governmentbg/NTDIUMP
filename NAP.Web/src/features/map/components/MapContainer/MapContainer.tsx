"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { RouteVisualizer, useRoutingContext, StopsLayer, VehiclesLayer, TripPolygonLayer, VehicleStopsLayer } from "@/features/map";
import { LayerManagerProvider } from "../../contexts/LayerManagerContext";
import { BasemapButton } from "../BasemapButton";
import { FocusButton } from "../FocusButton";
import { withBasePath } from "@/shared/utils";
import { BULGARIA_BOUNDS } from "@/shared/constants";
import { fetchEsriConfig } from "@/shared/hooks/useEsriConfig";
import { centerMapOnEntity } from "../../utils/mapCentering";
import { decodePolyline } from "../../utils/polylineDecoder";

interface MapContainerProps {
  onMapClick?: (latitude: number, longitude: number) => void;
}

declare global {
  interface Window {
    esriConfig: any;
  }
}

export function MapContainer({
  onMapClick,
}: MapContainerProps) {
  const mapDiv = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isMapReady, setIsMapReady] = useState(false);
  const [mapView, setLocalMapView] = useState<any>(null);
  const [cityTooltip, setCityTooltip] = useState<{ x: number; y: number; cityName: string } | null>(null);
  const { basemapStyle, setBasemapStyle, selectedItinerary, stopsLayerVisible, vehiclesLayerVisible, selectedVehicle, selectedStop, setSelectedStop, setSelectedVehicle, setMapView, setToggleBasemapHandler } =
    useRoutingContext();

  // Refs for basemap toggle management
  const toggleVMRef = useRef<any>(null);
  const basemapWatchRef = useRef<any>(null);
  const osmBasemapRef = useRef<any>(null);
  const imageryBasemapRef = useRef<any>(null);

  // Check if ArcGIS is already loaded on mount (for remounts)
  useEffect(() => {
    const win = window as any;
    if (win.require && !isLoaded) {
      setIsLoaded(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Initialize map instance once with OSM and World Imagery basemaps
  useEffect(() => {
    if (!isLoaded || mapRef.current) return;

    const win = window as any;
    if (!win.require) return;

    const initMap = async () => {
      try {
        // Fetch Esri config for World Imagery URLs
        const esriConfig = await fetchEsriConfig();

        win.require(
          [
            "esri/Map",
            "esri/Basemap",
            "esri/layers/OpenStreetMapLayer",
            "esri/layers/TileLayer",
          ],
          (Map: any, Basemap: any, OpenStreetMapLayer: any, TileLayer: any) => {
            // Create OSM basemap
            const osm = new Basemap({
              id: "osm",
              title: "OSM",
              baseLayers: [new OpenStreetMapLayer({ opacity: 0.6 })],
            });
            osmBasemapRef.current = osm;

            // Create World Imagery basemap with labels
            const imageryWithLabels = new Basemap({
              id: "world-imagery",
              title: "World Imagery + Labels",
              baseLayers: [new TileLayer({ url: esriConfig.worldImageryBaseUrl })],
              referenceLayers: [new TileLayer({ url: esriConfig.worldImageryReferenceUrl })],
            });
            imageryBasemapRef.current = imageryWithLabels;

            // Use OSM as default basemap
            mapRef.current = new Map({
              basemap: osm,
            });

            setIsMapReady(true);
          }
        );
      } catch (error) {
        console.error("Error initializing map with basemaps:", error);
      }
    };

    initMap();
  }, [isLoaded]);

  // Create 2D MapView and set up basemap toggle
  useEffect(() => {
    if (!isLoaded || !mapDiv.current || !isMapReady) {
      return;
    }

    let view: any = null;
    let mounted = true;

    const initView = () => {
      try {
        const win = window as any;

        if (!win.require) {
          return;
        }

        win.require(
          [
            "esri/views/MapView",
            "esri/widgets/BasemapToggle/BasemapToggleViewModel",
            "esri/core/reactiveUtils",
            "esri/geometry/Extent",
          ],
          (MapView: any, BasemapToggleVM: any, reactiveUtils: any, Extent: any) => {
            if (!mapDiv.current || !mounted) return;

            const bulgariaExtent = new Extent({
              ...BULGARIA_BOUNDS,
              spatialReference: { wkid: 4326 },
            });

            view = new MapView({
              container: mapDiv.current,
              map: mapRef.current,
              extent: bulgariaExtent,
              constraints: {
                rotationEnabled: false,
                geometry: bulgariaExtent,
              },
            });

            view.when(() => {
              if (!mounted) {
                view.destroy();
                return;
              }

              // Lock max zoom-out to slightly beyond the Bulgaria extent
              view.constraints.minScale = view.scale * 1.5;

              // Set up basemap toggle functionality
              try {
                // Initialize toggle viewmodel with World Imagery as the alternate basemap
                if (imageryBasemapRef.current) {
                  toggleVMRef.current = new BasemapToggleVM({
                    view,
                    nextBasemap: imageryBasemapRef.current,
                  });

                  // Register toggle handler with context
                  setToggleBasemapHandler(() => {
                    toggleVMRef.current?.toggle();
                  });

                  // Watch for basemap changes and sync with context
                  basemapWatchRef.current = reactiveUtils.watch(
                    () => view.map?.basemap?.id,
                    (id: string | undefined) => {
                      setBasemapStyle(id || "osm");
                    }
                  );
                }
              } catch (error) {
                console.error("Error setting up basemap toggle:", error);
              }

              setLocalMapView(view);
              setMapView(view);
            });
          },
          (error: Error) => {
            console.error("Error loading MapView:", error);
          }
        );
      } catch (error) {
        console.error("Error initializing view:", error);
      }
    };

    initView();

    return () => {
      mounted = false;
      // Clean up basemap toggle resources
      basemapWatchRef.current?.remove?.();
      basemapWatchRef.current = null;
      toggleVMRef.current = null;
      setToggleBasemapHandler(null);

      if (view) {
        view.map = null;
        view.container = null;
        view.destroy();
        view = null;
      }
      setLocalMapView(null);
      setMapView(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, isMapReady]);

  // Handle map clicks
  useEffect(() => {
    if (!mapView || !onMapClick) return;

    const handle = mapView.on(
      "click",
      (event: any) => {
        // Only trigger onMapClick for empty map area (not on graphics like stops/vehicles)
        mapView.hitTest(event).then((response: any) => {
          // Check if any graphic was clicked (stop, vehicle, route, etc.)
          const hasInteractiveGraphic = response.results.some((result: any) =>
            result.graphic?.attributes?.stopId ||
            result.graphic?.attributes?.vehicleId ||
            result.graphic?.layer?.id === "route-layer"
          );

          if (!hasInteractiveGraphic) {
            setSelectedStop(null);
            setSelectedVehicle(null);
            onMapClick(event.mapPoint.latitude, event.mapPoint.longitude);
          }
        });
      }
    );

    return () => {
      handle.remove();
    };
  }, [mapView, onMapClick, setSelectedStop, setSelectedVehicle]);

  // Handle map hover for city name display
  useEffect(() => {
    if (!mapView) return;

    let timeoutId: NodeJS.Timeout | null = null;
    let lastLat: number | null = null;
    let lastLon: number | null = null;

    const handlePointerMove = (event: any) => {
      // Validate event has mapPoint
      if (!event.mapPoint) {
        return;
      }

      // Check if pointer is over any interactive graphic
      mapView.hitTest(event).then((response: any) => {
        const hasInteractiveGraphic = response.results.some((result: any) =>
          result.graphic?.attributes?.stopId ||
          result.graphic?.attributes?.vehicleId ||
          result.graphic?.layer?.id === "route-layer"
        );

        // Only show city tooltip on empty map area
        if (hasInteractiveGraphic) {
          setCityTooltip(null);
          if (timeoutId) {
            clearTimeout(timeoutId);
            timeoutId = null;
          }
          return;
        }

        const lat = event.mapPoint.latitude;
        const lon = event.mapPoint.longitude;

        // Debounce reverse geocoding requests
        if (timeoutId) {
          clearTimeout(timeoutId);
        }

        // Skip if position hasn't changed significantly (within ~100m)
        if (lastLat && lastLon) {
          const latDiff = Math.abs(lat - lastLat);
          const lonDiff = Math.abs(lon - lastLon);
          if (latDiff < 0.001 && lonDiff < 0.001) {
            return;
          }
        }

        const screenX = event.x;
        const screenY = event.y;

        timeoutId = setTimeout(async () => {
          try {
            const response = await fetch(
              withBasePath(`/api/pelias/reverse?lat=${lat}&lon=${lon}`)
            );
            if (!response.ok) {
              setCityTooltip(null);
              return;
            }

            const data = await response.json();
            if (data.cityName) {
              lastLat = lat;
              lastLon = lon;
              setCityTooltip({
                x: screenX,
                y: screenY,
                cityName: data.cityName,
              });
            } else {
              setCityTooltip(null);
            }
          } catch (error) {
            console.error("Reverse geocoding error:", error);
            setCityTooltip(null);
          }
        }, 300);
      });
    };

    const handle = mapView.on("pointer-move", handlePointerMove);

    return () => {
      handle.remove();
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      setCityTooltip(null);
    };
  }, [mapView]);

  // Automatic map centering for routes
  useEffect(() => {
    if (!mapView || !selectedItinerary) return;

    const itinerary = selectedItinerary;

    // Always wait for view to be fully ready
    const handleCenter = () => {
      if (!mapView || mapView.destroyed) return;

      // Additional delay to ensure graphics are rendered
      setTimeout(() => {
        centerOnRoute();
      }, 500);
    };

    if (!mapView.ready) {
      mapView
        .when(() => {
          handleCenter();
        })
        .catch((err: Error) => {
          console.error("Error waiting for map view:", err);
        });
      return;
    }

    handleCenter();

    function centerOnRoute() {
      // Safety check: ensure view is still valid
      if (!mapView || mapView.destroyed) return;

      // Calculate extent from route legs using full polyline geometry
      const totalLegs = itinerary.legs.length;
      let legsWithGeometry = 0;

      const coords = itinerary.legs.flatMap((leg) => {
        if (leg.legGeometry && leg.legGeometry.points) {
          legsWithGeometry++;
          // Decode the full polyline to get all intermediate points
          return decodePolyline(leg.legGeometry.points);
        }
        // Fallback to start/end points if no geometry available
        return [
          [leg.from.lon, leg.from.lat],
          [leg.to.lon, leg.to.lat],
        ];
      });

      if (coords.length === 0) return;

      const lons = coords.map((c) => c[0]);
      const lats = coords.map((c) => c[1]);
      const minLon = Math.min(...lons);
      const maxLon = Math.max(...lons);
      const minLat = Math.min(...lats);
      const maxLat = Math.max(...lats);

      // Set padding BEFORE centering to ensure goTo() uses correct viewport
      const isMobile = window.innerWidth < 768; // Tailwind md breakpoint
      mapView.padding = isMobile
        ? { top: 0, left: 0, right: 0, bottom: window.innerHeight * 0.5 }
        : { top: 0, left: 0, right: 384, bottom: 0 };

      // Add minimal geographic padding for visual breathing room
      // ArcGIS goTo() automatically fits extent within visible (non-padded) viewport
      const lonPadding = (maxLon - minLon) * 0.08;
      const latPadding = (maxLat - minLat) * 0.08;

      const win = window as any;
      if (!win.require) return;

      win.require(["esri/geometry/Extent"], (Extent: any) => {
        const extent = new Extent({
          xmin: minLon - lonPadding,
          ymin: minLat - latPadding,
          xmax: maxLon + lonPadding,
          ymax: maxLat + latPadding,
          spatialReference: { wkid: 4326 } // WGS84
        });

        mapView.goTo(extent, {
          duration: 2000,
        }).catch((error: Error) => {
          console.error("Error centering on route:", error);
        });
      });
    }
  }, [mapView, selectedItinerary]);

  // Automatic map centering for selected vehicle
  useEffect(() => {
    if (!mapView || !selectedVehicle) return;

    const handleCenter = async () => {
      if (!mapView || mapView.destroyed) return;

      // Set padding BEFORE centering to ensure goTo() uses correct viewport
      const isMobile = window.innerWidth < 768; // Tailwind md breakpoint
      mapView.padding = isMobile
        ? { top: 0, left: 0, right: 0, bottom: window.innerHeight * 0.5 }
        : { top: 0, left: 0, right: 384, bottom: 0 };

      const { longitude, latitude } = selectedVehicle.position;
      const currentZoom = mapView.zoom;

      try {
        await centerMapOnEntity(mapView, longitude, latitude, {
          zoom: Math.max(currentZoom, 15),
          duration: 500,
        });
      } catch (error) {
        console.error("Error centering on vehicle:", error);
      }
    };

    if (!mapView.ready) {
      mapView
        .when(() => {
          handleCenter();
        })
        .catch((err: Error) => {
          console.error("Error waiting for map view:", err);
        });
      return;
    }

    handleCenter();
  }, [mapView, selectedVehicle]);

  // Automatic map centering for selected stop
  useEffect(() => {
    if (!mapView || !selectedStop) return;

    const handleCenter = async () => {
      if (!mapView || mapView.destroyed) return;

      // Set padding BEFORE centering to ensure goTo() uses correct viewport
      const isMobile = window.innerWidth < 768; // Tailwind md breakpoint
      mapView.padding = isMobile
        ? { top: 0, left: 0, right: 0, bottom: window.innerHeight * 0.5 }
        : { top: 0, left: 0, right: 384, bottom: 0 };

      const { lon: longitude, lat: latitude } = selectedStop;
      const currentZoom = mapView.zoom;

      try {
        await centerMapOnEntity(mapView, longitude, latitude, {
          zoom: Math.max(currentZoom, 15),
          duration: 500,
        });
      } catch (error) {
        console.error("Error centering on stop:", error);
      }
    };

    if (!mapView.ready) {
      mapView
        .when(() => {
          handleCenter();
        })
        .catch((err: Error) => {
          console.error("Error waiting for map view:", err);
        });
      return;
    }

    handleCenter();
  }, [mapView, selectedStop]);

  // Cleanup: reset padding when no entity is selected
  // (Padding is set within centering effects when entities ARE selected)
  useEffect(() => {
    if (!mapView) return;

    if (!selectedVehicle && !selectedStop && !selectedItinerary) {
      // No entity selected - remove padding to restore full viewport
      mapView.padding = {
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
      };
    }
  }, [mapView, selectedVehicle, selectedStop, selectedItinerary]);

  // Update map padding on viewport resize when entity is selected
  useEffect(() => {
    if (!mapView) return;

    // Only apply padding updates if an entity is selected
    const hasSelectedEntity = selectedVehicle || selectedStop || selectedItinerary;
    if (!hasSelectedEntity) return;

    const updatePadding = () => {
      if (!mapView || mapView.destroyed) return;

      const isMobile = window.innerWidth < 768; // Tailwind md breakpoint
      mapView.padding = isMobile
        ? { top: 0, left: 0, right: 0, bottom: window.innerHeight * 0.5 }
        : { top: 0, left: 0, right: 384, bottom: 0 };
    };

    // Set initial padding
    updatePadding();

    // Update padding on window resize
    window.addEventListener("resize", updatePadding);

    return () => {
      window.removeEventListener("resize", updatePadding);
    };
  }, [mapView, selectedVehicle, selectedStop, selectedItinerary]);

  return (
    <>
      <Script
        src="https://js.arcgis.com/4.33/"
        onLoad={() => setIsLoaded(true)}
        strategy="afterInteractive"
      />
      <div ref={mapDiv} id="routeMapDiv" className="absolute inset-0 w-full h-full outline-none focus:outline-none focus-visible:outline-none" />

      {cityTooltip && (
        <div
          className="absolute pointer-events-none bg-background/95 backdrop-blur-sm border border-border rounded-md px-3 py-2 text-sm font-medium shadow-lg"
          style={{
            left: `${cityTooltip.x + 10}px`,
            top: `${cityTooltip.y + 10}px`,
            zIndex: 1000,
          }}
        >
          {cityTooltip.cityName}
        </div>
      )}

      {mapView && (
        <>
          <BasemapButton view={mapView} />
          <FocusButton view={mapView} />
          <LayerManagerProvider view={mapView}>
            <RouteVisualizer view={mapView} />
            {stopsLayerVisible && <StopsLayer view={mapView} />}
            <TripPolygonLayer view={mapView} />
            <VehiclesLayer view={mapView} />
            {selectedVehicle && <VehicleStopsLayer view={mapView} />}
          </LayerManagerProvider>
        </>
      )}
    </>
  );
}
