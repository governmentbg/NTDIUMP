"use client";

import { useEffect, useRef, useCallback, useMemo } from "react";
import { useTranslations } from "next-intl";
import { useRoutingContext } from "../../contexts/RoutingContext";
import { useVehiclePositions } from "../../hooks/useVehiclePositions";
import {
  filterVehiclesByBounds,
  fetchTripGeometry,
} from "../../services/vehicleApi";
import type {
  VehiclePosition,
  VehicleGraphicRefs,
  AnimationState,
} from "../../types/vehicle.types";
import { LAYER_SCALES, getVehicleMarkerConfig, LUCIDE_ICONS } from "../../constants";
import { LAYER_Z_INDEX } from "../../constants/layerZIndex";
import { getModePrefix } from "../../utils/formatting";
import { useMapLayer } from "../../hooks/useMapLayer";
import {
  calculateDistance,
  calculateBearing,
  haversineInterpolate,
} from "../../utils/vehicleAnimation";

interface VehiclesLayerProps {
  view: any;
}

// Throttle utility
const throttle = <T extends (...args: any[]) => void>(
  func: T,
  delay: number
): T => {
  let lastCall = 0;
  return ((...args: any[]) => {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      func(...args);
    }
  }) as T;
};

export function VehiclesLayer({ view }: VehiclesLayerProps) {
  const t = useTranslations("map.vehicles");
  const tModes = useTranslations("map.routing.modes");
  const {
    vehiclesLayerVisible,
    vehicleModeFilter,
    selectedVehicle,
    setSelectedVehicle,
    setSelectedStop,
    tripIdsForVehicleFilter,
    routeIdsForVehicleFilter,
    incomingVehicleTripIds,
  } = useRoutingContext();

  // Merge incoming vehicle trip IDs with route planning trip IDs
  // This auto-enables vehicle display when stop is selected (via useVehiclePositions logic)
  const mergedTripIds = useMemo(() => {
    const ids = [
      ...(tripIdsForVehicleFilter || []),
      ...(incomingVehicleTripIds || []),
    ];
    return ids.length > 0 ? Array.from(new Set(ids)) : null;
  }, [tripIdsForVehicleFilter, incomingVehicleTripIds]);

  const { vehicles, loading, error } = useVehiclePositions(
    vehiclesLayerVisible,
    vehicleModeFilter,
    mergedTripIds,
    routeIdsForVehicleFilter
  );
  const vehiclesRef = useRef<VehiclePosition[]>([]);
  const previousPositionsRef = useRef<
    Map<string, { lat: number; lon: number; heading: number | null }>
  >(new Map());
  const graphicsLayerRef = useRef<any>(null);
  const graphicsLabelsLayerRef = useRef<any>(null);
  const routeVehiclesLayerRef = useRef<any>(null);
  const routeVehiclesLabelsLayerRef = useRef<any>(null);
  const selectedVehicleLayerRef = useRef<any>(null);
  const selectedVehicleLabelsLayerRef = useRef<any>(null);
  const pendingOperationRef = useRef<number>(0);
  const hoverDivRef = useRef<HTMLDivElement | null>(null);
  const suppressHoverRef = useRef<boolean>(false);
  const currentZoomRef = useRef<number>(view?.zoom || 13);

  // Animation state refs (stored outside React state to avoid 60fps re-renders)
  const graphicsMapRef = useRef<Map<string, VehicleGraphicRefs>>(new Map());
  const animationStateRef = useRef<Map<string, AnimationState>>(new Map());
  const animationFrameRef = useRef<number | null>(null);
  const PointConstructorRef = useRef<any>(null);

  // Calculate marker size based on zoom level (smaller when labels are hidden)
  const getMarkerSize = (isSelected: boolean, zoom: number): number => {
    // At higher zoom (>= 16) or selected: uniform size for markers with icons
    if (zoom >= 16 || isSelected) {
      return 38;
    }
    // Lower zoom levels: simple circles, scaled by zoom
    if (zoom < 14) return 18;
    return 22; // zoom 14-15
  };

  // Cache for fetched icon SVG content
  const iconCacheRef = useRef<Map<string, string>>(new Map());

  // Fetch and cache SVG icon content
  const fetchIconSvg = useCallback(async (path: string): Promise<string> => {
    if (iconCacheRef.current.has(path)) {
      return iconCacheRef.current.get(path)!;
    }
    try {
      const response = await fetch(path);
      const svgText = await response.text();
      iconCacheRef.current.set(path, svgText);
      return svgText;
    } catch (error) {
      console.error(`Failed to fetch icon: ${path}`, error);
      return '';
    }
  }, []);

  // Calculate label dimensions based on text length (includes shadow padding)
  const getLabelDimensions = (text: string): { width: number; height: number } => {
    const charWidth = 7;
    const paddingX = 6; // Match route planner px-1.5 (6px)
    const shadowPadding = 3; // Equal padding on all sides for centered shadow
    const baseWidth = Math.max(text.length * charWidth + paddingX * 2, 22);
    const baseHeight = 18;
    return {
      width: baseWidth + shadowPadding * 2,
      height: baseHeight + shadowPadding * 2,
    };
  };

  // Calculate label width based on text length (legacy, for backward compatibility)
  const getLabelWidth = (text: string): number => {
    return getLabelDimensions(text).width;
  };

  // Create SVG for designation label below marker (hemisphere-shaped wrapper)
  // Uses 3x resolution for crisp rendering
  const createDesignationLabelSvg = (text: string, bgColor: string, opacity: number = 1): string => {
    const scale = 3; // 3x resolution for crisp rendering

    // Display dimensions
    const displayWidth = getLabelWidth(text);
    const displayHeight = 18;

    // SVG dimensions (scaled up)
    const svgWidth = displayWidth * scale;
    const svgHeight = displayHeight * scale;
    const borderRadius = svgHeight / 2; // Full hemisphere on sides
    const fontSize = 11 * scale; // Reduced from 12 (~10% less)

    // Parse hex color to RGB for opacity support
    const r = parseInt(bgColor.slice(1, 3), 16);
    const g = parseInt(bgColor.slice(3, 5), 16);
    const b = parseInt(bgColor.slice(5, 7), 16);

    // Add padding for drop shadow (emitted equally from all sides)
    const shadowBlur = 3 * scale;
    const shadowPadding = shadowBlur; // Equal padding on all sides
    const totalWidth = svgWidth + shadowPadding * 2;
    const totalHeight = svgHeight + shadowPadding * 2;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${totalHeight}" viewBox="0 0 ${totalWidth} ${totalHeight}">
      <defs>
        <filter id="dropShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="0" stdDeviation="${shadowBlur / 2}" flood-color="rgba(0,0,0,0.25)"/>
        </filter>
      </defs>
      <rect x="${shadowPadding}" y="${shadowPadding}" width="${svgWidth}" height="${svgHeight}"
            fill="rgb(${r},${g},${b})"
            fill-opacity="${opacity}"
            rx="${borderRadius}" ry="${borderRadius}"
            filter="url(#dropShadow)"/>
      <text x="${shadowPadding + svgWidth / 2}" y="${shadowPadding + svgHeight / 2}"
            text-anchor="middle"
            dominant-baseline="central"
            fill="white"
            font-size="${fontSize}"
            font-weight="600"
            font-family="Arial, system-ui, -apple-system, sans-serif">${text}</text>
    </svg>`;

    return `data:image/svg+xml;base64,${btoa(svg)}`;
  };

  // Get simple colored circle SVG for low zoom levels
  // Uses 3x resolution for crisp rendering
  const getSimpleCircleSvg = (colorHex: string, opacity: number = 1): string => {
    const scale = 3; // 3x resolution for crisp rendering
    const baseSize = 100;
    const size = baseSize * scale;
    const center = size / 2;
    const radius = 40 * scale;
    const strokeWidth = 4 * scale;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <circle cx="${center}" cy="${center}" r="${radius}" fill="${colorHex}" fill-opacity="${opacity}" stroke="#FFFFFF" stroke-width="${strokeWidth}" stroke-opacity="${opacity}"/>
</svg>`;
    return svg;
  };

  // Get Lucide icon path for inline SVG
  const getLucideIconPath = (iconName: string): string => {
    return LUCIDE_ICONS[iconName as keyof typeof LUCIDE_ICONS] || '';
  };

  // Get vehicle marker SVG with icon inside circle (for high zoom)
  // Uses 3x resolution for crisp rendering
  const getVehicleMarkerWithIconSvg = (mode: string, opacity: number = 1): string => {
    const config = getVehicleMarkerConfig(mode);
    const scale = 3; // 3x resolution for crisp rendering
    const baseSize = 100;
    const size = baseSize * scale;
    const center = size / 2;
    const radius = 38 * scale;
    const strokeWidth = 3 * scale;
    const iconSize = 40 * scale; // Icon size inside circle
    const iconOffset = (size - iconSize) / 2;

    let iconContent = '';

    if (config.iconType === 'lucide' && config.lucideIcon) {
      const iconPath = getLucideIconPath(config.lucideIcon);
      if (iconPath) {
        // Lucide icons use 24x24 viewBox, scale to fit
        const iconScale = iconSize / 24;
        iconContent = `<g transform="translate(${iconOffset}, ${iconOffset}) scale(${iconScale})">
          <path d="${iconPath}" fill="${config.iconColor}" stroke="${config.iconColor}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </g>`;
      }
    } else if (config.iconType === 'image-fill') {
      // For subway: use image pattern to fill circle
      // Since we can't easily embed external image, use a placeholder or simple icon
      iconContent = `<circle cx="${center}" cy="${center}" r="${radius - 4 * scale}" fill="#4169E1" fill-opacity="${opacity}"/>`;
    } else {
      // For SVG path icons (bus, tram, etc.), we'll use a simplified inline version
      // Create a generic transport icon based on mode
      iconContent = getInlineIconForMode(mode, center, iconSize, config.iconColor, opacity, scale);
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <circle cx="${center}" cy="${center}" r="${radius}" fill="${config.circleColor}" fill-opacity="${opacity}" stroke="#FFFFFF" stroke-width="${strokeWidth}" stroke-opacity="${opacity}"/>
  ${iconContent}
</svg>`;
    return svg;
  };

  // Get inline icon SVG content for different modes
  // svgScale parameter for high-resolution rendering (default 1, use 3 for 3x resolution)
  const getInlineIconForMode = (mode: string, center: number, iconSize: number, iconColor: string, opacity: number, svgScale: number = 1): string => {
    const baseSize = 100 * svgScale;
    const offset = (baseSize - iconSize) / 2;
    const iconScale = iconSize / 24;

    // Simplified inline icons for each mode - larger icons, minimal outline
    const largeOffset = offset - 5 * svgScale;
    const largeScale = iconScale * 1.25;
    const strokeWidth = 0.3 * svgScale;
    const strokeWidthThick = 0.8 * svgScale;
    const strokeWidthThin = 0.6 * svgScale;
    const icons: Record<string, string> = {
      // Bus icon (simplified)
      BUS: `<g transform="translate(${largeOffset}, ${largeOffset}) scale(${largeScale})" fill="${iconColor}" fill-opacity="${opacity}" stroke="${iconColor}" stroke-opacity="${opacity}" stroke-width="${strokeWidth}">
        <path d="M4 16V6c0-2.2 3.6-4 8-4s8 1.8 8 4v10c0 1.1-.4 2.1-1 2.9V21a1 1 0 01-1 1h-1a1 1 0 01-1-1v-1H8v1a1 1 0 01-1 1H6a1 1 0 01-1-1v-2.1c-.6-.8-1-1.8-1-2.9zm3-3a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm10 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3zM5 10h14V6H5v4z"/>
      </g>`,
      // Tram icon (simplified)
      TRAM: `<g transform="translate(${largeOffset}, ${largeOffset}) scale(${largeScale})" fill="${iconColor}" fill-opacity="${opacity}" stroke="${iconColor}" stroke-opacity="${opacity}" stroke-width="${strokeWidth * 0.5}">
        <path d="M5 18V8c0-1.7 1.3-3 3-3h8c1.7 0 3 1.3 3 3v10c0 .8-.3 1.6-.9 2.1l1.4 1.4a.5.5 0 01-.4.9l-2.1-.7-2 .7h-6l-2-.7-2.1.7a.5.5 0 01-.4-.9l1.4-1.4c-.6-.5-.9-1.3-.9-2.1zm3-2a1 1 0 100 2 1 1 0 000-2zm8 0a1 1 0 100 2 1 1 0 000-2zM6 11h12V8H6v3zM10 3V1h4v2"/>
      </g>`,
      // Trolleybus icon (similar to bus with overhead lines)
      TROLLEYBUS: `<g transform="translate(${largeOffset}, ${largeOffset}) scale(${largeScale})" fill="${iconColor}" fill-opacity="${opacity}" stroke="${iconColor}" stroke-opacity="${opacity}" stroke-width="${strokeWidth}">
        <path d="M8 1v3M16 1v3M4 16V7c0-1.7 1.3-3 3-3h10c1.7 0 3 1.3 3 3v9c0 1.1-.4 2.1-1 2.9V21a1 1 0 01-1 1h-1a1 1 0 01-1-1v-1H8v1a1 1 0 01-1 1H6a1 1 0 01-1-1v-2.1c-.6-.8-1-1.8-1-2.9zm3-3a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm10 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3zM5 11h14V7H5v4z"/>
      </g>`,
      // Ferry/Ship icon (simplified)
      FERRY: `<g transform="translate(${largeOffset}, ${largeOffset}) scale(${largeScale})" fill="${iconColor}" fill-opacity="${opacity}" stroke="${iconColor}" stroke-opacity="${opacity}" stroke-width="${strokeWidth}">
        <path d="M2 20c2 1 4 1 6 0s4-1 6 0 4 1 6 0M4 17l1.3-4.7c.2-.7.8-1.3 1.5-1.3H8V8a2 2 0 012-2h4a2 2 0 012 2v3h1.2c.7 0 1.3.6 1.5 1.3L20 17M12 6V3"/>
      </g>`,
      // Airplane icon (simplified)
      AIRPLANE: `<g transform="translate(${largeOffset}, ${largeOffset}) scale(${largeScale})" fill="${iconColor}" fill-opacity="${opacity}" stroke="${iconColor}" stroke-opacity="${opacity}" stroke-width="${strokeWidth}">
        <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
      </g>`,
      // Bike icon (simplified)
      BICYCLE: `<g transform="translate(${largeOffset}, ${largeOffset}) scale(${largeScale})" fill="none" stroke="${iconColor}" stroke-opacity="${opacity}" stroke-width="${strokeWidthThin}" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="5.5" cy="17.5" r="3.5"/>
        <circle cx="18.5" cy="17.5" r="3.5"/>
        <path d="M15 6a1 1 0 100-2 1 1 0 000 2zm-3 11.5V14l-3-3 4-3 2 3h3"/>
      </g>`,
    };

    return icons[mode] || icons.BUS; // Default to bus icon
  };


  // Register layers with centralized layer manager
  useMapLayer(
    "vehicles-regular",
    graphicsLayerRef.current,
    LAYER_Z_INDEX.VEHICLES_REGULAR
  );
  useMapLayer(
    "vehicles-regular-labels",
    graphicsLabelsLayerRef.current,
    LAYER_Z_INDEX.VEHICLES_REGULAR_LABELS
  );
  useMapLayer(
    "vehicles-route-matched",
    routeVehiclesLayerRef.current,
    LAYER_Z_INDEX.VEHICLES_ROUTE_MATCHED
  );
  useMapLayer(
    "vehicles-route-matched-labels",
    routeVehiclesLabelsLayerRef.current,
    LAYER_Z_INDEX.VEHICLES_ROUTE_MATCHED_LABELS
  );
  useMapLayer(
    "vehicles-selected",
    selectedVehicleLayerRef.current,
    LAYER_Z_INDEX.VEHICLES_SELECTED
  );
  useMapLayer(
    "vehicles-selected-labels",
    selectedVehicleLabelsLayerRef.current,
    LAYER_Z_INDEX.VEHICLES_SELECTED_LABELS
  );

  // Track zoom changes to update marker sizes
  useEffect(() => {
    if (!view) return;

    const watchHandle = view.watch("zoom", (newZoom: number) => {
      const oldZoom = currentZoomRef.current;
      currentZoomRef.current = newZoom;

      // Only update if zoom crosses size threshold
      const oldSize = getMarkerSize(false, oldZoom);
      const newSize = getMarkerSize(false, newZoom);

      // Check if label visibility changed (crossing zoom 16 threshold)
      const oldShowLabels = oldZoom >= 16;
      const newShowLabels = newZoom >= 16;
      const labelVisibilityChanged = oldShowLabels !== newShowLabels;

      if (oldSize !== newSize || labelVisibilityChanged) {
        // Trigger marker size update and label visibility toggle
        graphicsMapRef.current.forEach((refs, vehicleId) => {
          const vehicle = vehiclesRef.current.find(
            (v) => v.vehicleId === vehicleId
          );
          if (!vehicle) return;

          const isSelected = selectedVehicle?.vehicleId === vehicleId;
          const isIncoming =
            incomingVehicleTripIds.length > 0 &&
            incomingVehicleTripIds.includes(vehicle.tripId);
          const isRouteMatched =
            !!(tripIdsForVehicleFilter &&
              tripIdsForVehicleFilter.length > 0 &&
              tripIdsForVehicleFilter.includes(vehicle.tripId)) ||
            !!(routeIdsForVehicleFilter &&
              routeIdsForVehicleFilter.length > 0 &&
              routeIdsForVehicleFilter.includes(vehicle.routeId));
          const hasSelection = !!selectedVehicle;
          const hasStopSelection = incomingVehicleTripIds.length > 0;

          // Opacity logic matches main rendering logic
          let markerOpacity = 1;
          let labelOpacity = 1;

          if (hasSelection) {
            markerOpacity = isSelected ? 1 : 0.3;
            labelOpacity = isSelected ? 1 : 0.3;
          } else if (hasStopSelection) {
            markerOpacity = isIncoming ? 1 : 0;
            labelOpacity = isIncoming ? 1 : 0;
          }

          const config = getVehicleMarkerConfig(vehicle.mode);
          const size = getMarkerSize(isSelected || isRouteMatched, newZoom);

          // Use different marker style based on zoom level
          // Route-matched vehicles always show icon regardless of zoom
          const isHighZoom = newZoom >= 16 || isSelected || isRouteMatched;
          let markerSvg: string;
          if (isHighZoom) {
            // High zoom: circle with icon inside
            markerSvg = getVehicleMarkerWithIconSvg(vehicle.mode, markerOpacity);
          } else {
            // Low zoom: simple colored circle
            markerSvg = getSimpleCircleSvg(config.circleColor, markerOpacity);
          }
          const markerDataUri = `data:image/svg+xml;base64,${btoa(markerSvg)}`;

          refs.marker.symbol = {
            type: "picture-marker",
            url: markerDataUri,
            width: size,
            height: size,
          };

          // Update label visibility based on zoom (always show for selected/route-matched vehicles)
          const shouldShowLabelForVehicle = isSelected || isRouteMatched || newShowLabels;
          const credentialText = `${getModePrefix(vehicle.mode)}${vehicle.routeShortName || "?"}`;

          if (shouldShowLabelForVehicle) {
            // Use picture-marker with designation label SVG
            const labelSvgUrl = createDesignationLabelSvg(credentialText, config.circleColor, labelOpacity);
            const labelDims = getLabelDimensions(credentialText);
            refs.label.symbol = {
              type: "picture-marker",
              url: labelSvgUrl,
              width: labelDims.width,
              height: labelDims.height,
              yoffset: -(size / 2) - 8, // Position below marker with margin
            };
          } else {
            // Hide label with tiny transparent marker
            refs.label.symbol = {
              type: "picture-marker",
              url: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMSIgaGVpZ2h0PSIxIi8+",
              width: 1,
              height: 1,
            };
          }
        });
      }
    });

    return () => {
      watchHandle.remove();
    };
  }, [view, selectedVehicle, incomingVehicleTripIds, tripIdsForVehicleFilter, routeIdsForVehicleFilter]);

  // Calculate headings from position deltas
  const vehiclesWithHeadings = vehicles.map((vehicle) => {
    const prevPos = previousPositionsRef.current.get(vehicle.vehicleId);
    let calculatedHeading: number | null = null;

    // Try GPS delta-based calculation first
    if (prevPos) {
      const distance = calculateDistance(
        prevPos.lat,
        prevPos.lon,
        vehicle.position.latitude,
        vehicle.position.longitude
      );

      const speed = vehicle.position.speed || 0;
      if (distance > 10 && speed > 0.5) {
        calculatedHeading = calculateBearing(
          prevPos.lat,
          prevPos.lon,
          vehicle.position.latitude,
          vehicle.position.longitude
        );
      } else if (prevPos.heading !== null) {
        calculatedHeading = prevPos.heading;
      }
    }

    // Fallback to API heading if no calculated heading
    if (
      calculatedHeading === null &&
      vehicle.position.heading !== null &&
      vehicle.position.heading !== undefined
    ) {
      calculatedHeading = vehicle.position.heading;
    }

    previousPositionsRef.current.set(vehicle.vehicleId, {
      lat: vehicle.position.latitude,
      lon: vehicle.position.longitude,
      heading: calculatedHeading,
    });

    return {
      ...vehicle,
      calculatedHeading,
    } as VehiclePosition & { calculatedHeading: number | null };
  });

  vehiclesRef.current = vehiclesWithHeadings;

  // Animation loop: smooth interpolation between position updates
  const animateVehiclePositions = useCallback(() => {
    const now = performance.now();
    let stillAnimating = false;

    // Check if Point constructor is available
    if (!PointConstructorRef.current) {
      // Point constructor not ready, try again next frame
      animationFrameRef.current = requestAnimationFrame(
        animateVehiclePositions
      );
      return;
    }

    const Point = PointConstructorRef.current;

    animationStateRef.current.forEach((state, vehicleId) => {
      const elapsed = now - state.startTime;
      const progress = Math.min(elapsed / state.duration, 1);

      // Interpolate position using haversine for geographic accuracy (linear, no easing)
      const interpolatedPos = haversineInterpolate(
        state.startPos,
        state.endPos,
        progress
      );

      // Update graphic geometry directly (no removeAll - prevents flicker)
      const graphicRefs = graphicsMapRef.current.get(vehicleId);
      if (graphicRefs) {
        const newGeometry = new Point({
          longitude: interpolatedPos.lon,
          latitude: interpolatedPos.lat,
        });

        graphicRefs.marker.geometry = newGeometry;
        graphicRefs.label.geometry = newGeometry;
      }

      // Clean up completed animations
      if (progress >= 1) {
        animationStateRef.current.delete(vehicleId);
      } else {
        stillAnimating = true;
      }
    });

    // Continue animation loop if vehicles still animating
    if (stillAnimating) {
      animationFrameRef.current = requestAnimationFrame(
        animateVehiclePositions
      );
    } else {
      animationFrameRef.current = null;
    }
  }, []);

  // Initialize graphics layer once
  useEffect(() => {
    if (!view || !view.map) return;

    let mounted = true;
    const currentView = view;
    const win = window as any;

    if (!win.require) return;

    // Increment operation ID to track this specific initialization
    const operationId = ++pendingOperationRef.current;

    win.require(
      ["esri/Graphic", "esri/layers/GraphicsLayer", "esri/geometry/Point"],
      (Graphic: any, GraphicsLayer: any, Point: any) => {
        // Check if this operation is still valid (not superseded by newer operation)
        if (
          !mounted ||
          !currentView ||
          !currentView.map ||
          operationId !== pendingOperationRef.current
        ) {
          return;
        }

        // Cache Point constructor for animation loop
        PointConstructorRef.current = Point;

        // Create regular vehicles layer (markers only)
        let graphicsLayer = currentView.map.findLayerById("vehicles-layer");
        if (!graphicsLayer) {
          graphicsLayer = new GraphicsLayer({
            id: "vehicles-layer",
            minScale: LAYER_SCALES.VEHICLES.minScale,
            maxScale: LAYER_SCALES.VEHICLES.maxScale,
          });
          graphicsLayerRef.current = graphicsLayer;
        } else {
          graphicsLayerRef.current = graphicsLayer;
        }

        // Create regular vehicles labels layer
        let graphicsLabelsLayer = currentView.map.findLayerById(
          "vehicles-labels-layer"
        );
        if (!graphicsLabelsLayer) {
          graphicsLabelsLayer = new GraphicsLayer({
            id: "vehicles-labels-layer",
            minScale: LAYER_SCALES.VEHICLE_LABELS.minScale,
            maxScale: LAYER_SCALES.VEHICLE_LABELS.maxScale,
          });
          graphicsLabelsLayerRef.current = graphicsLabelsLayer;
        } else {
          graphicsLabelsLayerRef.current = graphicsLabelsLayer;
        }

        // Create route vehicles layer (markers only, no scale constraint - always visible for route-matched)
        let routeVehiclesLayer = currentView.map.findLayerById(
          "route-vehicles-layer"
        );
        if (!routeVehiclesLayer) {
          routeVehiclesLayer = new GraphicsLayer({
            id: "route-vehicles-layer",
            // No minScale - route-matched vehicle markers always visible
          });
          routeVehiclesLayerRef.current = routeVehiclesLayer;
        } else {
          routeVehiclesLayerRef.current = routeVehiclesLayer;
        }

        // Create route vehicles labels layer (no scale constraint - always visible for route-matched)
        let routeVehiclesLabelsLayer = currentView.map.findLayerById(
          "route-vehicles-labels-layer"
        );
        if (!routeVehiclesLabelsLayer) {
          routeVehiclesLabelsLayer = new GraphicsLayer({
            id: "route-vehicles-labels-layer",
            // No minScale - route-matched vehicle labels always visible
          });
          routeVehiclesLabelsLayerRef.current = routeVehiclesLabelsLayer;
        } else {
          routeVehiclesLabelsLayerRef.current = routeVehiclesLabelsLayer;
        }

        // Create selected vehicle layer (markers only)
        let selectedVehicleLayer = currentView.map.findLayerById(
          "selected-vehicle-layer"
        );
        if (!selectedVehicleLayer) {
          selectedVehicleLayer = new GraphicsLayer({
            id: "selected-vehicle-layer",
          });
          selectedVehicleLayerRef.current = selectedVehicleLayer;
        } else {
          selectedVehicleLayerRef.current = selectedVehicleLayer;
        }

        // Create selected vehicle labels layer (no scale constraint - always visible for selected)
        let selectedVehicleLabelsLayer = currentView.map.findLayerById(
          "selected-vehicle-labels-layer"
        );
        if (!selectedVehicleLabelsLayer) {
          selectedVehicleLabelsLayer = new GraphicsLayer({
            id: "selected-vehicle-labels-layer",
            // No minScale - selected vehicle labels always visible
          });
          selectedVehicleLabelsLayerRef.current = selectedVehicleLabelsLayer;
        } else {
          selectedVehicleLabelsLayerRef.current = selectedVehicleLabelsLayer;
        }
      }
    );

    return () => {
      mounted = false;
    };
  }, [view]);

  // Update vehicle graphics with differential updates (no removeAll - prevents flicker)
  useEffect(() => {
    if (
      !view ||
      !view.map ||
      !graphicsLayerRef.current ||
      !graphicsLabelsLayerRef.current ||
      !routeVehiclesLayerRef.current ||
      !routeVehiclesLabelsLayerRef.current ||
      !selectedVehicleLayerRef.current ||
      !selectedVehicleLabelsLayerRef.current
    )
      return;

    const win = window as any;
    if (!win.require) return;

    win.require(
      ["esri/Graphic", "esri/geometry/Point"],
      (Graphic: any, Point: any) => {
        const graphicsLayer = graphicsLayerRef.current;
        const graphicsLabelsLayer = graphicsLabelsLayerRef.current;
        const routeVehiclesLayer = routeVehiclesLayerRef.current;
        const routeVehiclesLabelsLayer = routeVehiclesLabelsLayerRef.current;
        const selectedVehicleLayer = selectedVehicleLayerRef.current;
        const selectedVehicleLabelsLayer =
          selectedVehicleLabelsLayerRef.current;
        if (
          !graphicsLayer ||
          !graphicsLabelsLayer ||
          !routeVehiclesLayer ||
          !routeVehiclesLabelsLayer ||
          !selectedVehicleLayer ||
          !selectedVehicleLabelsLayer
        )
          return;

        // Helper to parse hex color with alpha
        const hexToRgba = (
          hex: string,
          alpha: number
        ): [number, number, number, number] => {
          const r = parseInt(hex.slice(1, 3), 16);
          const g = parseInt(hex.slice(3, 5), 16);
          const b = parseInt(hex.slice(5, 7), 16);
          return [r, g, b, alpha];
        };

        // Helper to check if vehicle is incoming to selected stop
        const isIncomingVehicle = (vehicle: any): boolean => {
          return (
            incomingVehicleTripIds.length > 0 &&
            incomingVehicleTripIds.includes(vehicle.tripId)
          );
        };

        // Helper to determine layer type for vehicle
        const getLayerType = (
          vehicle: any
        ): "regular" | "route" | "selected" => {
          const isSelected = selectedVehicle?.vehicleId === vehicle.vehicleId;
          if (isSelected) return "selected";

          const isRouteMatched =
            !!(tripIdsForVehicleFilter &&
              tripIdsForVehicleFilter.includes(vehicle.tripId)) ||
            !!(routeIdsForVehicleFilter &&
              routeIdsForVehicleFilter.includes(vehicle.routeId));
          if (isRouteMatched) return "route";

          return "regular";
        };

        // Track current vehicle IDs
        const currentVehicleIds = new Set(
          vehiclesRef.current.map((v: any) => v.vehicleId)
        );

        // Update existing vehicles or create new ones
        vehiclesRef.current.forEach((vehicle: any) => {
          const existingRefs = graphicsMapRef.current.get(vehicle.vehicleId);
          const isSelected = selectedVehicle?.vehicleId === vehicle.vehicleId;
          const isIncoming = isIncomingVehicle(vehicle);
          const hasSelection = !!selectedVehicle;
          const hasStopSelection = incomingVehicleTripIds.length > 0;

          // Opacity logic:
          // - If vehicle selected: selected=1, others=0.3
          // - If stop selected: incoming vehicles=1, others=0 (hide them)
          // - Otherwise: all=1
          let markerOpacity = 1;
          let labelOpacity = 1;

          if (hasSelection) {
            markerOpacity = isSelected ? 1 : 0.3;
            labelOpacity = isSelected ? 1 : 0.3;
          } else if (hasStopSelection) {
            markerOpacity = isIncoming ? 1 : 0;
            labelOpacity = isIncoming ? 1 : 0;
          }

          const layerType = getLayerType(vehicle);

          if (existingRefs) {
            // Existing vehicle: update attributes and start animation
            const oldPos = {
              lat: existingRefs.marker.geometry.latitude,
              lon: existingRefs.marker.geometry.longitude,
            };

            const newPos = {
              lat: vehicle.position.latitude,
              lon: vehicle.position.longitude,
            };

            // Check if position changed (beyond ~1m threshold to avoid micro-animations)
            const distance = calculateDistance(
              oldPos.lat,
              oldPos.lon,
              newPos.lat,
              newPos.lon
            );
            if (distance > 1) {
              // Use 6-second animation (20% overshoot beyond 5s poll interval)
              // This covers network latency - new data interrupts animation smoothly
              // Vehicle never stops, always moving toward latest position
              const duration = 6000;

              // Schedule animation for position change
              animationStateRef.current.set(vehicle.vehicleId, {
                vehicleId: vehicle.vehicleId,
                startPos: oldPos,
                endPos: newPos,
                startTime: performance.now(),
                duration: duration,
              });

              // Start animation loop if not already running
              if (!animationFrameRef.current) {
                animationFrameRef.current = requestAnimationFrame(
                  animateVehiclePositions
                );
              }
            }

            // Update marker attributes and symbol
            existingRefs.marker.attributes = {
              vehicleId: vehicle.vehicleId,
              tripId: vehicle.tripId,
              routeId: vehicle.routeId,
              mode: vehicle.mode,
              routeNumber: vehicle.routeShortName || "?",
              label: vehicle.label,
              speed: vehicle.position.speed,
              lastUpdate: vehicle.lastUpdate,
              heading: vehicle.calculatedHeading,
            };

            const config = getVehicleMarkerConfig(vehicle.mode);
            const isRouteMatched = layerType === "route";
            const markerSize = getMarkerSize(isSelected || isRouteMatched, currentZoomRef.current);
            // Route-matched vehicles always show icon regardless of zoom
            const isHighZoom = currentZoomRef.current >= 16 || isSelected || isRouteMatched;

            // Use different marker style based on zoom level
            let markerSvg: string;
            if (isHighZoom) {
              // High zoom: circle with icon inside
              markerSvg = getVehicleMarkerWithIconSvg(vehicle.mode, markerOpacity);
            } else {
              // Low zoom: simple colored circle
              markerSvg = getSimpleCircleSvg(config.circleColor, markerOpacity);
            }
            const markerDataUri = `data:image/svg+xml;base64,${btoa(markerSvg)}`;
            existingRefs.marker.symbol = {
              type: "picture-marker",
              url: markerDataUri,
              width: markerSize,
              height: markerSize,
            };

            // Update label attributes and symbol
            // Route-matched vehicles always show label regardless of zoom
            const shouldShowLabel = isSelected || isRouteMatched || currentZoomRef.current >= 16;
            const credentialText = `${getModePrefix(vehicle.mode)}${vehicle.routeShortName || "?"}`;

            if (shouldShowLabel) {
              // Use picture-marker with designation label SVG
              const labelSvgUrl = createDesignationLabelSvg(credentialText, config.circleColor, labelOpacity);
              const labelDims = getLabelDimensions(credentialText);
              existingRefs.label.symbol = {
                type: "picture-marker",
                url: labelSvgUrl,
                width: labelDims.width,
                height: labelDims.height,
                yoffset: -(markerSize / 2) - 8, // Position below marker with margin
              };
            } else {
              // Hide label with tiny transparent marker
              existingRefs.label.symbol = {
                type: "picture-marker",
                url: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMSIgaGVpZ2h0PSIxIi8+",
                width: 1,
                height: 1,
              };
            }

            // Check if vehicle moved to different layer
            if (existingRefs.layerType !== layerType) {
              // Remove from old layers
              if (existingRefs.layerType === "selected") {
                selectedVehicleLayer.remove(existingRefs.marker);
                selectedVehicleLabelsLayer.remove(existingRefs.label);
              } else if (existingRefs.layerType === "route") {
                routeVehiclesLayer.remove(existingRefs.marker);
                routeVehiclesLabelsLayer.remove(existingRefs.label);
              } else {
                graphicsLayer.remove(existingRefs.marker);
                graphicsLabelsLayer.remove(existingRefs.label);
              }

              // Add to new layers
              if (layerType === "selected") {
                selectedVehicleLayer.add(existingRefs.marker);
                selectedVehicleLabelsLayer.add(existingRefs.label);
              } else if (layerType === "route") {
                routeVehiclesLayer.add(existingRefs.marker);
                routeVehiclesLabelsLayer.add(existingRefs.label);
              } else {
                graphicsLayer.add(existingRefs.marker);
                graphicsLabelsLayer.add(existingRefs.label);
              }

              existingRefs.layerType = layerType;
            }
          } else {
            // New vehicle: create graphics and add to map
            const config = getVehicleMarkerConfig(vehicle.mode);
            const isRouteMatched = layerType === "route";
            // Route-matched vehicles always show icon and label regardless of zoom
            const isHighZoom = currentZoomRef.current >= 16 || isSelected || isRouteMatched;
            const shouldShowLabel = isSelected || isRouteMatched || currentZoomRef.current >= 16;
            const credentialText = `${getModePrefix(vehicle.mode)}${vehicle.routeShortName || "?"}`;

            // Create marker - use appropriate style based on zoom level
            const markerSize = getMarkerSize(isSelected || isRouteMatched, currentZoomRef.current);
            let markerSvg: string;
            if (isHighZoom) {
              // High zoom: circle with icon inside
              markerSvg = getVehicleMarkerWithIconSvg(vehicle.mode, markerOpacity);
            } else {
              // Low zoom: simple colored circle
              markerSvg = getSimpleCircleSvg(config.circleColor, markerOpacity);
            }
            const markerDataUri = `data:image/svg+xml;base64,${btoa(markerSvg)}`;
            const markerSymbol: any = {
              type: "picture-marker",
              url: markerDataUri,
              width: markerSize,
              height: markerSize,
            };

            const marker = new Graphic({
              geometry: new Point({
                longitude: vehicle.position.longitude,
                latitude: vehicle.position.latitude,
              }),
              symbol: markerSymbol,
              attributes: {
                vehicleId: vehicle.vehicleId,
                tripId: vehicle.tripId,
                routeId: vehicle.routeId,
                mode: vehicle.mode,
                routeNumber: vehicle.routeShortName || "?",
                label: vehicle.label,
                speed: vehicle.position.speed,
                lastUpdate: vehicle.lastUpdate,
                heading: vehicle.calculatedHeading,
              },
            });

            // Create label
            let labelSymbol: any;
            if (shouldShowLabel) {
              // High zoom: hemisphere-shaped wrapper below marker
              const labelSvgUrl = createDesignationLabelSvg(credentialText, config.circleColor, labelOpacity);
              const labelDims = getLabelDimensions(credentialText);
              labelSymbol = {
                type: "picture-marker",
                url: labelSvgUrl,
                width: labelDims.width,
                height: labelDims.height,
                yoffset: -(markerSize / 2) - 8, // Position below marker with margin
              };
            } else {
              // Low zoom: No label - use tiny transparent marker
              labelSymbol = {
                type: "picture-marker",
                url: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMSIgaGVpZ2h0PSIxIi8+", // 1x1 transparent SVG
                width: 1,
                height: 1,
              };
            }

            const label = new Graphic({
              geometry: new Point({
                longitude: vehicle.position.longitude,
                latitude: vehicle.position.latitude,
              }),
              symbol: labelSymbol,
            });

            // Add to appropriate layers
            if (layerType === "selected") {
              selectedVehicleLayer.add(marker);
              selectedVehicleLabelsLayer.add(label);
            } else if (layerType === "route") {
              routeVehiclesLayer.add(marker);
              routeVehiclesLabelsLayer.add(label);
            } else {
              graphicsLayer.add(marker);
              graphicsLabelsLayer.add(label);
            }

            // Store in graphics map for future updates
            graphicsMapRef.current.set(vehicle.vehicleId, {
              marker,
              label,
              layerType,
            });
          }
        });

        // Remove stale vehicles (no longer in data)
        graphicsMapRef.current.forEach((refs, vehicleId) => {
          if (!currentVehicleIds.has(vehicleId)) {
            // Remove from layers
            if (refs.layerType === "selected") {
              selectedVehicleLayer.remove(refs.marker);
              selectedVehicleLabelsLayer.remove(refs.label);
            } else if (refs.layerType === "route") {
              routeVehiclesLayer.remove(refs.marker);
              routeVehiclesLabelsLayer.remove(refs.label);
            } else {
              graphicsLayer.remove(refs.marker);
              graphicsLabelsLayer.remove(refs.label);
            }

            // Remove from maps
            graphicsMapRef.current.delete(vehicleId);
            animationStateRef.current.delete(vehicleId);
          }
        });
      }
    );
  }, [
    view,
    vehicles,
    selectedVehicle,
    tripIdsForVehicleFilter,
    routeIdsForVehicleFilter,
    incomingVehicleTripIds,
    animateVehiclePositions,
  ]);

  // Handle vehicle marker clicks
  useEffect(() => {
    if (!view || !vehiclesLayerVisible) return;

    const handleClick = (event: any) => {
      view.hitTest(event).then((response: any) => {
        if (response.results.length > 0) {
          const result = response.results.find(
            (r: any) =>
              r.graphic &&
              r.graphic.layer &&
              (r.graphic.layer.id === "vehicles-layer" ||
                r.graphic.layer.id === "route-vehicles-layer") &&
              r.graphic.attributes &&
              r.graphic.attributes.vehicleId
          );

          if (result) {
            event.stopPropagation();

            // Hide hover tooltip and suppress further hover events
            suppressHoverRef.current = true;
            if (hoverDivRef.current) {
              hoverDivRef.current.style.display = "none";
            }

            const vehicleId = result.graphic.attributes.vehicleId;
            const tripId = result.graphic.attributes.tripId;
            const vehicle = vehiclesRef.current.find(
              (v) => v.vehicleId === vehicleId
            );

            if (vehicle && tripId) {
              // Clear stop selection when selecting vehicle
              setSelectedStop(null);

              fetchTripGeometry(tripId)
                .then((tripGeometry) => {
                  setSelectedVehicle({
                    ...vehicle,
                    tripGeometry: {
                      ...tripGeometry,
                      decodedPath: [], // Will be decoded by TripPolygonLayer
                    },
                  });
                })
                .catch((error) => {
                  console.error("Failed to fetch trip geometry:", error);
                  setSelectedVehicle({ ...vehicle, tripGeometry: null });
                });
            }
          }
        }
      });
    };

    const clickHandle = view.on("click", handleClick);

    return () => {
      clickHandle.remove();
    };
  }, [view, vehiclesLayerVisible, setSelectedVehicle, setSelectedStop]);

  // Handle vehicle marker hover
  useEffect(() => {
    if (!view || !vehiclesLayerVisible) return;

    const handlePointerMove = throttle((event: any) => {
      view.hitTest(event).then((response: any) => {
        const result = response.results.find(
          (r: any) =>
            r.graphic &&
            r.graphic.layer &&
            (r.graphic.layer.id === "vehicles-layer" ||
              r.graphic.layer.id === "route-vehicles-layer") &&
            r.graphic.attributes &&
            r.graphic.attributes.vehicleId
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
            hoverDivRef.current.className =
              "rounded-md px-3 py-2 text-sm text-foreground shadow-md";
            view.container.appendChild(hoverDivRef.current);
          }

          const speedKmh =
            attrs.speed !== null && attrs.speed !== undefined
              ? Math.round(attrs.speed * 3.6)
              : null;
          const lastUpdatedDate = new Date(attrs.lastUpdate * 1000);
          const now = Date.now();
          const minutesAgo = Math.floor(
            (now - lastUpdatedDate.getTime()) / 60000
          );
          const updateText =
            minutesAgo < 1
              ? t("justUpdated")
              : t("updatedMinutesAgo", { minutes: minutesAgo });

          const headingArrow =
            attrs.heading !== null && attrs.heading !== undefined
              ? `<svg width="24" height="24" viewBox="0 0 24 24" style="transform: rotate(${attrs.heading}deg); display: inline-block; vertical-align: middle; margin-left: 8px;">
                <path d="M12 2 L8 10 L12 8 L16 10 Z" fill="currentColor"/>
                <path d="M12 8 L12 22" stroke="currentColor" stroke-width="2"/>
               </svg>`
              : "";

          hoverDivRef.current.innerHTML = `
            <div class="font-semibold mb-1.5">${t("route")} ${getModePrefix(
            attrs.mode
          )}${attrs.routeNumber}${headingArrow}</div>
            ${attrs.label
              ? `<div class="text-xs mb-1">${t("vehicle")}: ${attrs.label
              }</div>`
              : ""
            }
            <div class="text-muted-foreground text-xs">${tModes(
              attrs.mode
            )}</div>
            <div class="text-muted-foreground text-xs opacity-70">${updateText}</div>
            <div class="text-muted-foreground text-xs mt-1.5 italic opacity-70">${t(
              "clickForDetails"
            )}</div>
          `;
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
          if (view.container) {
            view.container.style.cursor = "default";
          }
          suppressHoverRef.current = false;
        }
      });
    }, 150);

    const pointerMoveHandle = view.on("pointer-move", handlePointerMove);

    return () => {
      pointerMoveHandle.remove();
      if (hoverDivRef.current && hoverDivRef.current.parentNode) {
        hoverDivRef.current.parentNode.removeChild(hoverDivRef.current);
        hoverDivRef.current = null;
      }
      if (view.container) {
        view.container.style.cursor = "default";
      }
    };
  }, [view, vehiclesLayerVisible, t, tModes]);

  // Cleanup effect: remove layers and cancel animations when component unmounts
  useEffect(() => {
    const currentView = view;
    const animationFrameId = animationFrameRef.current;
    const animationState = animationStateRef.current;
    const graphicsMap = graphicsMapRef.current;

    return () => {
      // Cancel ongoing animations to prevent memory leaks
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameRef.current = null;
      }

      // Clear animation state
      animationState.clear();
      graphicsMap.clear();

      // Remove layers from map
      if (!currentView || !currentView.map) return;

      const win = window as any;
      if (!win.require) return;

      win.require([], () => {
        const existingLayer = currentView.map?.findLayerById("vehicles-layer");
        if (existingLayer) {
          currentView.map.remove(existingLayer);
          graphicsLayerRef.current = null;
        }

        const existingRouteLayer = currentView.map?.findLayerById(
          "route-vehicles-layer"
        );
        if (existingRouteLayer) {
          currentView.map.remove(existingRouteLayer);
          routeVehiclesLayerRef.current = null;
        }

        const existingSelectedLayer = currentView.map?.findLayerById(
          "selected-vehicle-layer"
        );
        if (existingSelectedLayer) {
          currentView.map.remove(existingSelectedLayer);
          selectedVehicleLayerRef.current = null;
        }
      });
    };
  }, [view]);

  return null;
}
