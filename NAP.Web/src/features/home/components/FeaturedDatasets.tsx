"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CatalogDatasetCard } from "@/features/catalog/components";
import type { Dataset } from "@/features/catalog/types";
import { withBasePath } from "@/shared/utils";

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function FeaturedDatasets() {
  const t = useTranslations("home");
  const locale = useLocale();
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDatasets() {
      try {
        const response = await fetch(withBasePath(`/api/catalog/datasets?locale=${locale}`));
        if (!response.ok) {
          throw new Error("Failed to fetch datasets");
        }
        const allDatasets: Dataset[] = await response.json();

        // Randomly select 3 datasets
        const shuffled = shuffleArray(allDatasets);
        const selected = shuffled.slice(0, 3);

        setDatasets(selected);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    fetchDatasets();
  }, [locale]);

  if (loading) {
    return (
      <section>
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-2">{t("featuredDatasets")}</h2>
          <p className="text-muted-foreground">{t("featuredDatasetsDescription")}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section>
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-2">{t("featuredDatasets")}</h2>
          <p className="text-muted-foreground">{t("featuredDatasetsDescription")}</p>
        </div>
        <div className="text-center text-muted-foreground p-8">
          <p>{t("errorLoading")}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="animate-slide-in-up" style={{ animationDelay: "300ms" }}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">{t("featuredDatasets")}</h2>
          <p className="text-sm text-muted-foreground">{t("featuredDatasetsDescription")}</p>
        </div>
        <Link
          href="/catalog"
          className="text-sm font-medium flex items-center gap-2 whitespace-nowrap group"
        >
          <span className="text-primary hover:underline">{t("exploreAll")}</span>
          <span className="text-primary transition-transform duration-200 group-hover:translate-x-1">→</span>
        </Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {datasets.map((dataset, index) => (
          <CatalogDatasetCard key={dataset.id} dataset={dataset} index={index} />
        ))}
      </div>
    </section>
  );
}
