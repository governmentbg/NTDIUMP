"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Card, Badge } from "@/shared/components";
import { Calendar } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Dataset } from "@/features/catalog/types";
import { withBasePath } from "@/shared/utils";

export function ActivityFeed() {
  const t = useTranslations("home");
  const locale = useLocale();
  const [recentDatasets, setRecentDatasets] = useState<Dataset[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch(withBasePath(`/api/catalog/datasets?locale=${locale}`));
        if (!response.ok) throw new Error("Failed to fetch");

        const datasets: Dataset[] = await response.json();

        // Get 5 most recent datasets
        const sorted = [...datasets].sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        setRecentDatasets(sorted.slice(0, 5));
      } catch (err) {
        console.error("Failed to fetch activity data:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [locale]);

  if (loading) {
    return (
      <Card className="p-6 h-full">
        <h3 className="text-xl font-semibold mb-4">{t("activityFeed")}</h3>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 bg-muted animate-pulse rounded" />
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 h-full flex flex-col relative overflow-hidden group transition-all duration-300 hover:shadow-2xl border-2 hover:border-primary/30">
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      <div className="relative z-10">
        <h3 className="text-xl font-semibold mb-6 transition-colors duration-200 group-hover:text-primary">{t("activityFeed")}</h3>

        {/* Recent Datasets */}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="h-4 w-4 text-muted-foreground transition-colors duration-200 group-hover:text-primary" />
            <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
              {t("recentDatasets")}
            </h4>
          </div>
          <div className="space-y-2">
            {recentDatasets.map((dataset, index) => (
              <div
                key={dataset.id}
                className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors animate-slide-in-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate hover:text-primary transition-colors duration-200">
                    {dataset.name}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {dataset.operator.name}
                  </p>
                </div>
                <Badge variant="outline" className="text-xs whitespace-nowrap">
                  {new Date(dataset.created_at).toLocaleDateString(locale, {
                    month: "short",
                    day: "numeric",
                  })}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        {/* View All Link */}
        <div className="mt-6 pt-6 border-t">
          <Link
            href="/catalog"
            className="text-sm font-medium flex items-center justify-center gap-2 group/link"
          >
            <span className="text-primary hover:underline">{t("viewAllDatasets")}</span>
            <span className="text-primary transition-transform duration-200 group-hover/link:translate-x-1">→</span>
          </Link>
        </div>
      </div>
    </Card>
  );
}
