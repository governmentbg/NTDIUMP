"use client";

import { useTranslations } from "next-intl";
import { CatalogDatasetCard } from "./CatalogDatasetCard";
import type { Dataset, SubsetSummary } from "../types";

interface CatalogGridProps {
  data: Dataset[];
  subsetsByDataset: Record<string, SubsetSummary[]>;
}

export function CatalogGrid({ data, subsetsByDataset }: CatalogGridProps) {
  const t = useTranslations("catalog");

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-center">
        <div>
          <p className="text-lg font-semibold text-muted-foreground">
            {t("noDatasets")}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {t("noDatasetsSub")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      {data.map((dataset, index) => (
        <CatalogDatasetCard
          key={dataset.id}
          dataset={dataset}
          subsets={subsetsByDataset[dataset.id]}
          index={index}
        />
      ))}
    </div>
  );
}
