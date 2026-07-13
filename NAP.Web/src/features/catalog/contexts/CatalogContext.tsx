"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Dataset, SubsetSummary } from "../types";
import type { DatasetFilterState } from "../components/DatasetFilters";
import { withBasePath } from "@/shared/utils";

interface CatalogContextType {
  data: Dataset[];
  loading: boolean;
  error: string | null;
  filters: DatasetFilterState;
  setFilters: (filters: DatasetFilterState) => void;
  subsetsByDataset: Record<string, SubsetSummary[]>;
}

const CatalogContext = createContext<CatalogContextType | undefined>(undefined);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const locale = useLocale();
  const t = useTranslations("catalog");
  const [data, setData] = useState<Dataset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<DatasetFilterState>({
    regions: new Set(),
    operators: new Set(),
  });
  const [subsetsByDataset, setSubsetsByDataset] = useState<Record<string, SubsetSummary[]>>({});

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch(withBasePath(`/api/catalog/datasets?locale=${locale}`));
        if (!response.ok) {
          throw new Error(t("errorFetchingData"));
        }
        const json = await response.json();
        setData(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : t("unknownError"));
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [locale, t]);

  // Fetch all subset summaries in a single call
  useEffect(() => {
    async function fetchAllSubsets() {
      try {
        const response = await fetch(withBasePath("/api/catalog/subsets"));
        if (response.ok) {
          const grouped: Record<string, SubsetSummary[]> = await response.json();
          setSubsetsByDataset(grouped);
        }
      } catch {
        // Non-critical, don't set error
      }
    }

    fetchAllSubsets();
  }, []);

  return (
    <CatalogContext.Provider
      value={{
        data,
        loading,
        error,
        filters,
        setFilters,
        subsetsByDataset,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalogContext() {
  const context = useContext(CatalogContext);
  if (context === undefined) {
    throw new Error("useCatalogContext must be used within a CatalogProvider");
  }
  return context;
}
