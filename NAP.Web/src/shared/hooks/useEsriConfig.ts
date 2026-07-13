"use client";

import { useState, useEffect } from "react";
import type { EsriConfig } from "@/shared/types";
import { withBasePath } from "@/shared/utils";

interface UseEsriConfigResult {
  config: EsriConfig | null;
  isLoading: boolean;
  error: Error | null;
}

// Module-level cache for the config
let cachedConfig: EsriConfig | null = null;
let fetchPromise: Promise<EsriConfig> | null = null;

/**
 * Client-side hook to fetch ESRI configuration from the API.
 * The config is cached after the first successful fetch.
 */
export function useEsriConfig(): UseEsriConfigResult {
  const [config, setConfig] = useState<EsriConfig | null>(cachedConfig);
  const [isLoading, setIsLoading] = useState(!cachedConfig);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // If already cached, no need to fetch
    if (cachedConfig) {
      setConfig(cachedConfig);
      setIsLoading(false);
      return;
    }

    // If a fetch is already in progress, wait for it
    if (fetchPromise) {
      fetchPromise
        .then((data) => {
          setConfig(data);
          setIsLoading(false);
        })
        .catch((err) => {
          setError(err);
          setIsLoading(false);
        });
      return;
    }

    // Start a new fetch
    setIsLoading(true);
    fetchPromise = fetch(withBasePath("/api/config/esri"))
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to fetch ESRI config: ${res.status}`);
        }
        return res.json();
      })
      .then((data: EsriConfig) => {
        cachedConfig = data;
        fetchPromise = null;
        return data;
      });

    fetchPromise
      .then((data) => {
        setConfig(data);
        setIsLoading(false);
      })
      .catch((err) => {
        setError(err);
        setIsLoading(false);
        fetchPromise = null;
      });
  }, []);

  return { config, isLoading, error };
}

/**
 * Fetch ESRI config directly (for use outside of React components).
 * Returns cached config if available, otherwise fetches from API.
 */
export async function fetchEsriConfig(): Promise<EsriConfig> {
  if (cachedConfig) {
    return cachedConfig;
  }

  if (fetchPromise) {
    return fetchPromise;
  }

  fetchPromise = fetch(withBasePath("/api/config/esri"))
    .then((res) => {
      if (!res.ok) {
        throw new Error(`Failed to fetch ESRI config: ${res.status}`);
      }
      return res.json();
    })
    .then((data: EsriConfig) => {
      cachedConfig = data;
      fetchPromise = null;
      return data;
    })
    .catch((err) => {
      fetchPromise = null;
      throw err;
    });

  return fetchPromise;
}
