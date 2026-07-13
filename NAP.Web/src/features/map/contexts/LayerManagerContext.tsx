"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

interface LayerRegistration {
  id: string;
  layer: any; // __esri.Layer type
  zIndex: number;
}

interface LayerManagerContextValue {
  registerLayer: (id: string, layer: any, zIndex: number) => void;
  unregisterLayer: (id: string) => void;
}

const LayerManagerContext = createContext<LayerManagerContextValue | null>(null);

interface LayerManagerProviderProps {
  view: any; // __esri.MapView type
  children: React.ReactNode;
}

export function LayerManagerProvider({ view, children }: LayerManagerProviderProps) {
  const [registry, setRegistry] = useState<Map<string, LayerRegistration>>(new Map());

  const registerLayer = useCallback((id: string, layer: any, zIndex: number) => {
    setRegistry((prev) => {
      const next = new Map(prev);
      next.set(id, { id, layer, zIndex });
      return next;
    });
  }, []);

  const unregisterLayer = useCallback((id: string) => {
    setRegistry((prev) => {
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
  }, []);

  // Synchronous layer management - add layers at correct index immediately
  useEffect(() => {
    if (!view || !view.map) return;

    // Sort layers by z-index
    const sorted = Array.from(registry.values())
      .sort((a, b) => a.zIndex - b.zIndex);

    // Get current layer IDs in map
    const currentLayerIds = new Set(
      view.map.layers.toArray().map((l: any) => l.id).filter(Boolean)
    );

    // Get registry layer IDs
    const registryLayerIds = new Set(sorted.map((r) => r.id));

    // Remove layers not in registry
    view.map.layers.toArray().forEach((layer: any) => {
      if (layer.id && !registryLayerIds.has(layer.id)) {
        view.map.layers.remove(layer);
      }
    });

    // Add layers at correct indices using explicit index
    sorted.forEach((reg, targetIndex) => {
      const existingLayer = view.map.layers.find((l: any) => l.id === reg.id);

      if (!existingLayer) {
        // Layer doesn't exist - add it at the correct z-index position
        view.map.layers.add(reg.layer, targetIndex);
      } else {
        // Layer exists - verify it's at correct position
        const currentIndex = view.map.layers.indexOf(existingLayer);
        if (currentIndex !== targetIndex) {
          view.map.layers.reorder(existingLayer, targetIndex);
        }
      }
    });
  }, [registry, view]);

  const value: LayerManagerContextValue = {
    registerLayer,
    unregisterLayer,
  };

  return (
    <LayerManagerContext.Provider value={value}>
      {children}
    </LayerManagerContext.Provider>
  );
}

export function useLayerManager(): LayerManagerContextValue {
  const context = useContext(LayerManagerContext);
  if (!context) {
    throw new Error("useLayerManager must be used within LayerManagerProvider");
  }
  return context;
}
