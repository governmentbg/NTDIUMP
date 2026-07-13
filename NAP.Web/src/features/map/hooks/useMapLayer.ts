"use client";

import { useEffect } from "react";
import { useLayerManager } from "../contexts/LayerManagerContext";

/**
 * Hook to register a map layer with the centralized layer manager
 *
 * @param id - Unique identifier for the layer
 * @param layer - ArcGIS layer instance (or null if not yet created)
 * @param zIndex - Z-index value from LAYER_Z_INDEX constants
 *
 * @example
 * ```tsx
 * const graphicsLayerRef = useRef<any>(null);
 *
 * useMapLayer('my-layer', graphicsLayerRef.current, LAYER_Z_INDEX.VEHICLES_REGULAR);
 * ```
 */
export function useMapLayer(
  id: string,
  layer: any | null, // __esri.Layer type
  zIndex: number
): void {
  const { registerLayer, unregisterLayer } = useLayerManager();

  useEffect(() => {
    if (!layer) return;

    registerLayer(id, layer, zIndex);

    return () => {
      unregisterLayer(id);
    };
  }, [id, layer, zIndex, registerLayer, unregisterLayer]);
}
