"use client";

import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Database, MapPin, Calendar } from "lucide-react";
import { Card, Badge } from "@/shared/components";
import type { Dataset, SubsetSummary } from "../types";

interface CatalogDatasetCardProps {
  dataset: Dataset;
  subsets?: SubsetSummary[];
  index?: number;
}

export function CatalogDatasetCard({ dataset, subsets = [], index = 0 }: CatalogDatasetCardProps) {
  const t = useTranslations("catalog");
  const locale = useLocale();

  const getFormatLabel = (format: string, type: string) => {
    const formatLabel = t.has(`subsetFormats.${format}`) ? t(`subsetFormats.${format}`) : format.toUpperCase();
    if (type && type !== "unknown" && t.has(`subsetTypes.${type}`)) {
      return `${formatLabel} · ${t(`subsetTypes.${type}`)}`;
    }
    return formatLabel;
  };

  return (
    <Link href={`/catalog/${dataset.id}`}>
      <Card
        className="p-6 cursor-pointer h-full relative overflow-hidden transition-all duration-200 ease-out hover:shadow-lg hover:border-primary/50 animate-card-in group bg-white "
        style={{
          animationDelay: `${index * 50}ms`,
        }}
      >

        <div className="flex items-start gap-4">
          <div className="rounded bg-primary/10 p-2.5 transition-colors duration-200 group-hover:bg-primary/15">
            <Database className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 space-y-3">
            <div>
              <h3 className="font-semibold text-base leading-tight mb-1 group-hover:text-primary transition-colors">
                {dataset.name}
              </h3>
              <p className="text-sm text-muted-foreground">
                {dataset.operator.name}
              </p>
            </div>

            {dataset.description && (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {dataset.description}
              </p>
            )}

            {subsets.length > 0 && (() => {
              const isRealtime = (format: string) => format === "gtfs-realtime" || format === "siri";
              const staticSubsets = subsets.filter((s) => !isRealtime(s.format));
              const realtimeSubsets = subsets.filter((s) => isRealtime(s.format));

              return (
                <div className="space-y-1.5">
                  {staticSubsets.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {staticSubsets.map((subset, i) => (
                        <Badge key={`s-${i}`} variant="outline" className="text-xs">
                          {getFormatLabel(subset.format, subset.type)}
                        </Badge>
                      ))}
                    </div>
                  )}
                  {realtimeSubsets.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {realtimeSubsets.map((subset, i) => (
                        <Badge key={`r-${i}`} variant="default" className="text-xs">
                          {getFormatLabel(subset.format, subset.type)}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                <span>
                  {new Date(dataset.updated_at).toLocaleDateString(locale, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
              {dataset.regions.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{dataset.regions.join(", ")}</span>
                </div>
              )}
            </div>

          </div>
        </div>
      </Card>
    </Link>
  );
}
