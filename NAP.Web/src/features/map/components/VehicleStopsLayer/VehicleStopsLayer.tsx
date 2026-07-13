"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useRoutingContext } from "../../contexts/RoutingContext";
import { fetchTripStopTimes } from "../../services/vehicleApi";
import type { StopTimeInfo } from "../../types/vehicle.types";
import { LAYER_SCALES } from "../../constants";
import { LAYER_Z_INDEX } from "../../constants/layerZIndex";
import { useMapLayer } from "../../hooks/useMapLayer";
import { getModeColorRGB, getScheduleDeviationColorRGBA } from "@/shared/constants";

interface VehicleStopsLayerProps {
  view: any;
}

export function VehicleStopsLayer({ view }: VehicleStopsLayerProps) {
  const t = useTranslations("map.vehicles");
  const { selectedVehicle, hoveredStopId } = useRoutingContext();
  const [stopTimes, setStopTimes] = useState<StopTimeInfo[]>([]);
  const graphicsLayerRef = useRef<any>(null);
  const graphicsLabelsLayerRef = useRef<any>(null);
  const graphicsTimeLabelsLayerRef = useRef<any>(null);
  const pendingOperationRef = useRef<number>(0);

  // Register layers with centralized layer manager
  useMapLayer('vehicle-stops', graphicsLayerRef.current, LAYER_Z_INDEX.VEHICLE_STOPS);
  useMapLayer('vehicle-stops-labels', graphicsLabelsLayerRef.current, LAYER_Z_INDEX.VEHICLE_STOPS_LABELS);
  useMapLayer('vehicle-stops-time-labels', graphicsTimeLabelsLayerRef.current, LAYER_Z_INDEX.VEHICLE_STOPS_TIME_LABELS);

  // Fetch stop times when vehicle selected
  useEffect(() => {
    if (!selectedVehicle?.tripId) {
      setStopTimes([]);
      return;
    }

    const loadStopTimes = async () => {
      try {
        const times = await fetchTripStopTimes(selectedVehicle.tripId);
        setStopTimes(times);
      } catch (error) {
        console.error("Failed to fetch stop times for map:", error);
        setStopTimes([]);
      }
    };

    loadStopTimes();
  }, [selectedVehicle?.tripId]);

  // Initialize graphics layer
  useEffect(() => {
    if (!view || !view.map) return;

    let mounted = true;
    const currentView = view;
    const win = window as any;

    if (!win.require) return;

    const operationId = ++pendingOperationRef.current;

    win.require(
      ["esri/layers/GraphicsLayer"],
      (GraphicsLayer: any) => {
        if (!mounted || !currentView || !currentView.map || operationId !== pendingOperationRef.current) {
          return;
        }

        let graphicsLayer = currentView.map.findLayerById("vehicle-stops-layer");
        if (!graphicsLayer) {
          graphicsLayer = new GraphicsLayer({
            id: "vehicle-stops-layer",
            minScale: LAYER_SCALES.TRIP_POLYLINE.minScale,
            maxScale: LAYER_SCALES.TRIP_POLYLINE.maxScale
          });
          graphicsLayerRef.current = graphicsLayer;
        } else {
          graphicsLayerRef.current = graphicsLayer;
        }

        let graphicsLabelsLayer = currentView.map.findLayerById("vehicle-stops-labels-layer");
        if (!graphicsLabelsLayer) {
          graphicsLabelsLayer = new GraphicsLayer({
            id: "vehicle-stops-labels-layer",
            minScale: LAYER_SCALES.TRIP_POLYLINE.minScale,
            maxScale: LAYER_SCALES.TRIP_POLYLINE.maxScale
          });
          graphicsLabelsLayerRef.current = graphicsLabelsLayer;
        } else {
          graphicsLabelsLayerRef.current = graphicsLabelsLayer;
        }

        let graphicsTimeLabelsLayer = currentView.map.findLayerById("vehicle-stops-time-labels-layer");
        if (!graphicsTimeLabelsLayer) {
          graphicsTimeLabelsLayer = new GraphicsLayer({
            id: "vehicle-stops-time-labels-layer",
            minScale: LAYER_SCALES.TRIP_POLYLINE.minScale,
            maxScale: LAYER_SCALES.TRIP_POLYLINE.maxScale
          });
          graphicsTimeLabelsLayerRef.current = graphicsTimeLabelsLayer;
        } else {
          graphicsTimeLabelsLayerRef.current = graphicsTimeLabelsLayer;
        }
      }
    );

    return () => {
      mounted = false;
    };
  }, [view]);

  // Render stop markers
  useEffect(() => {
    if (!view || !view.map || !graphicsLayerRef.current || !graphicsLabelsLayerRef.current || !graphicsTimeLabelsLayerRef.current) return;

    const win = window as any;
    if (!win.require) return;

    win.require(
      ["esri/Graphic"],
      (Graphic: any) => {
        const graphicsLayer = graphicsLayerRef.current;
        const graphicsLabelsLayer = graphicsLabelsLayerRef.current;
        const graphicsTimeLabelsLayer = graphicsTimeLabelsLayerRef.current;
        if (!graphicsLayer || !graphicsLabelsLayer || !graphicsTimeLabelsLayer) return;

        graphicsLayer.removeAll();
        graphicsLabelsLayer.removeAll();
        graphicsTimeLabelsLayer.removeAll();

        if (!stopTimes || stopTimes.length === 0) {
          return;
        }

        const graphics: any[] = [];
        const numberLabelGraphics: any[] = [];
        const timeLabelGraphics: any[] = [];

        stopTimes.forEach((stopTime, index) => {
          const stopNumber = index + 1;
          const arrivalTimestamp = stopTime.serviceDay + (stopTime.realtime ? stopTime.realtimeArrival : stopTime.scheduledArrival);
          const arrivalDate = new Date(arrivalTimestamp * 1000);

          // Format time in Bulgarian locale (HH:mm)
          const timeString = arrivalDate.toLocaleTimeString("bg-BG", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Europe/Sofia"
          });

          const isHovered = hoveredStopId === stopTime.stopId;

          // Get route color from vehicle mode - always used for stop circle fill
          const routeColor = getModeColorRGB(selectedVehicle?.mode || "BUS");

          // Get schedule deviation color for time label (never replaced by route color)
          const deviationColorRGBA = getScheduleDeviationColorRGBA(
            stopTime.arrivalDelay,
            stopTime.realtime ? "UPDATED" : "SCHEDULED"
          );
          const deviationColorRGB = [deviationColorRGBA[0], deviationColorRGBA[1], deviationColorRGBA[2]];

          // Create numbered marker - always uses route color for fill
          const marker = new Graphic({
            geometry: {
              type: "point",
              longitude: stopTime.stopLon,
              latitude: stopTime.stopLat,
            },
            symbol: {
              type: "simple-marker",
              color: routeColor,
              size: isHovered ? 28 : 20,
              outline: {
                color: [255, 255, 255],
                width: isHovered ? 3 : 2
              }
            },
            attributes: {
              stopId: stopTime.stopId,
              stopName: stopTime.stopName,
              stopNumber: stopNumber,
              arrivalTime: timeString
            }
          });

          // Create stop number label (centered on marker) - white text
          const numberLabel = new Graphic({
            geometry: {
              type: "point",
              longitude: stopTime.stopLon,
              latitude: stopTime.stopLat,
            },
            symbol: {
              type: "text",
              text: stopNumber.toString(),
              color: [255, 255, 255],
              font: {
                size: isHovered ? 13 : 11,
                weight: "bold"
              },
              horizontalAlignment: "center",
              verticalAlignment: "middle",
              xoffset: 0,
              yoffset: 0
            }
          });

          // Time label color - always uses schedule deviation color (already calculated above)
          const labelColor = deviationColorRGB;

          // Create time label with high-resolution pill-shaped background
          const scale = 3; // 3x resolution for crisp rendering
          const displayWidth = isHovered ? 58 : 50;
          const displayHeight = isHovered ? 26 : 22;
          const svgWidth = displayWidth * scale;
          const svgHeight = displayHeight * scale;
          const fontSize = (isHovered ? 12 : 10) * scale;
          const borderWidth = (isHovered ? 2 : 1.5) * scale;
          const paddingX = 8 * scale; // Horizontal padding
          const colorHex = `rgb(${labelColor[0]},${labelColor[1]},${labelColor[2]})`;

          const pillSvg = `
            <svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}">
              <rect x="${borderWidth / 2}" y="${borderWidth / 2}"
                    width="${svgWidth - borderWidth}" height="${svgHeight - borderWidth}"
                    rx="${(svgHeight - borderWidth) / 2}" ry="${(svgHeight - borderWidth) / 2}"
                    fill="white" stroke="${colorHex}" stroke-width="${borderWidth}"/>
              <text x="${svgWidth / 2}" y="${svgHeight / 2}"
                    text-anchor="middle" dominant-baseline="central"
                    font-family="Arial, sans-serif" font-weight="bold"
                    font-size="${fontSize}" fill="${colorHex}">${timeString}</text>
            </svg>
          `;

          const timeLabel = new Graphic({
            geometry: {
              type: "point",
              longitude: stopTime.stopLon,
              latitude: stopTime.stopLat,
            },
            symbol: {
              type: "picture-marker",
              url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(pillSvg)}`,
              width: displayWidth,
              height: displayHeight,
              xoffset: -(displayWidth / 2 + (isHovered ? 18 : 14)),
              yoffset: 0
            }
          });

          graphics.push(marker);
          numberLabelGraphics.push(numberLabel);
          timeLabelGraphics.push(timeLabel);
        });

        if (graphics.length > 0) {
          graphicsLayer.addMany(graphics);
        }
        if (numberLabelGraphics.length > 0) {
          graphicsLabelsLayer.addMany(numberLabelGraphics);
        }
        if (timeLabelGraphics.length > 0) {
          graphicsTimeLabelsLayer.addMany(timeLabelGraphics);
        }
      }
    );
  }, [view, stopTimes, hoveredStopId, selectedVehicle?.mode]);

  // Cleanup effect
  useEffect(() => {
    const currentView = view;

    return () => {
      if (!currentView || !currentView.map) return;

      const win = window as any;
      if (!win.require) return;

      win.require([], () => {
        const existingLayer = currentView.map?.findLayerById("vehicle-stops-layer");
        if (existingLayer) {
          currentView.map.remove(existingLayer);
          graphicsLayerRef.current = null;
        }
        const existingLabelsLayer = currentView.map?.findLayerById("vehicle-stops-labels-layer");
        if (existingLabelsLayer) {
          currentView.map.remove(existingLabelsLayer);
          graphicsLabelsLayerRef.current = null;
        }
        const existingTimeLabelsLayer = currentView.map?.findLayerById("vehicle-stops-time-labels-layer");
        if (existingTimeLabelsLayer) {
          currentView.map.remove(existingTimeLabelsLayer);
          graphicsTimeLabelsLayerRef.current = null;
        }
      });
    };
  }, [view]);

  return null;
}
