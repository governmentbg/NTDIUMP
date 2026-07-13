"use client";

import { useState, useEffect } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Database, MapPin, Calendar, CheckCircle2, XCircle, ChevronDown, ChevronUp } from "lucide-react";
import { Button, Card, Badge, Separator, Spinner } from "@/shared/components";
import { SubsetCard } from "./components";
import type { Dataset, Subset } from "./types";
import { useBreadcrumbs } from "@/shared/components/Layout/AppLayoutWrapper/BreadcrumbProvider";
import { withBasePath } from "@/shared/utils";

interface DatasetDetailPageProps {
  dataset: Dataset;
}

export function DatasetDetailPage({ dataset }: DatasetDetailPageProps) {
  const t = useTranslations("catalog");
  const locale = useLocale();
  const [subsets, setSubsets] = useState<Subset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({ static: true, realtime: true });
  const [expandedFormats, setExpandedFormats] = useState<Record<string, boolean>>({});
  const breadcrumbContext = useBreadcrumbs();

  useEffect(() => {
    if (breadcrumbContext) {
      breadcrumbContext.setBreadcrumbs([
        { label: t("title"), href: "/catalog" },
        { label: dataset.name, href: `/catalog/${dataset.id}` }
      ]);
    }
    return () => {
      if (breadcrumbContext) {
        breadcrumbContext.setBreadcrumbs(null);
      }
    };
  }, [dataset.id, dataset.name, t]);

  useEffect(() => {
    async function fetchSubsets() {
      try {
        const response = await fetch(withBasePath(`/api/catalog/datasets/${dataset.id}/subsets?locale=${locale}`));
        if (!response.ok) {
          throw new Error("Failed to fetch subsets");
        }
        const data = await response.json();
        setSubsets(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    fetchSubsets();
  }, [dataset.id, locale]);

  return (
    <div className="container mx-auto px-4 py-6 md:px-8 md:py-8">
      {/* Dataset Header Card */}
      <Card className="p-8 mb-6 relative overflow-hidden animate-card-in bg-white ">
        <div className="flex items-start gap-6 relative z-10">
          <div className="rounded-lg bg-gradient-to-br from-gray-100 to-gray-200 p-6">
            <Database className="h-12 w-12 text-gray-500" />
          </div>
          <div className="flex-1 space-y-4">
            <div>
              <h1 className="text-xl font-semibold mb-1">
                {dataset.name}
              </h1>
              <p className="text-base text-muted-foreground">
                {dataset.operator.name}
              </p>
            </div>

            {dataset.description && (
              <p className="text-base text-muted-foreground max-w-3xl leading-relaxed">
                {dataset.description}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4">
              <Badge variant="outline" className="gap-1.5 px-3 py-1">
                <MapPin className="h-3.5 w-3.5" />
                {dataset.operator.region}
              </Badge>
              <Badge variant="outline" className="gap-1.5 px-3 py-1">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(dataset.updated_at).toLocaleDateString(locale, {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </Badge>
              <Badge
                variant={dataset.is_active ? "default" : "secondary"}
                className="gap-1.5 px-3 py-1"
              >
                {dataset.is_active ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {t("active")}
                  </>
                ) : (
                  <>
                    <XCircle className="h-3.5 w-3.5" />
                    {t("inactive")}
                  </>
                )}
              </Badge>
            </div>
          </div>
        </div>
      </Card>

      {/* Data Feeds Section */}
      <div className="space-y-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-lg font-semibold">{t("dataFeeds")}</h2>
            {!loading && !error && subsets.length > 0 && (
              <Badge variant="secondary" className="text-sm">
                {subsets.length}
              </Badge>
            )}
          </div>
          <Separator />
        </div>

        {loading && (
          <Spinner label="Loading data feeds..." />
        )}

        {error && (
          <Card className="p-6">
            <div className="text-sm text-destructive">{error}</div>
          </Card>
        )}

        {!loading && !error && subsets.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            {t("noSubsets")}
          </div>
        )}

        {!loading && !error && subsets.length > 0 && (() => {
          const isRealtimeFormat = (f: string) => f === "gtfs-realtime" || f === "siri";

          // Split subsets into static and realtime
          const staticSubsets = subsets.filter((s) => !isRealtimeFormat(s.format));
          const realtimeSubsets = subsets.filter((s) => isRealtimeFormat(s.format));

          // Group by format within each category
          const groupByFormat = (items: Subset[]) =>
            items.reduce((acc, subset) => {
              if (!acc[subset.format]) acc[subset.format] = [];
              acc[subset.format].push(subset);
              return acc;
            }, {} as Record<string, Subset[]>);

          const staticGrouped = groupByFormat(staticSubsets);
          const realtimeGrouped = groupByFormat(realtimeSubsets);

          // Initialize format accordions as expanded
          if (Object.keys(expandedFormats).length === 0) {
            const allFormats = [...Object.keys(staticGrouped), ...Object.keys(realtimeGrouped)];
            const initialExpanded = allFormats.reduce((acc, format) => {
              acc[format] = true;
              return acc;
            }, {} as Record<string, boolean>);
            setExpandedFormats(initialExpanded);
          }

          const toggleCategory = (category: string) => {
            setExpandedCategories(prev => ({ ...prev, [category]: !prev[category] }));
          };

          const toggleFormat = (format: string) => {
            setExpandedFormats(prev => ({ ...prev, [format]: !prev[format] }));
          };

          const renderFormatGroup = (format: string, formatSubsets: Subset[]) => {
            const label = t.has(`subsetFormats.${format}`) ? t(`subsetFormats.${format}`) : format.toUpperCase();
            const isExpanded = expandedFormats[format] !== false;

            return (
              <div key={format} className="border rounded-lg overflow-hidden">
                <button
                  onClick={() => toggleFormat(format)}
                  className="w-full flex items-center justify-between p-4 bg-amber-400 hover:bg-amber-500 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      {isExpanded ? (
                        <ChevronUp className="h-5 w-5 text-primary-dark" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-primary-dark" />
                      )}
                      <h3 className="text-base font-semibold text-primary-dark">{label}</h3>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {formatSubsets.length}
                    </Badge>
                  </div>
                </button>
                {isExpanded && (
                  <div className="p-4 grid grid-cols-1 gap-4">
                    {formatSubsets.map((subset) => (
                      <SubsetCard key={subset.id} subset={subset} />
                    ))}
                  </div>
                )}
              </div>
            );
          };

          const categories = [
            { key: "static", label: t("staticFeeds"), grouped: staticGrouped, count: staticSubsets.length },
            { key: "realtime", label: t("realtimeFeeds"), grouped: realtimeGrouped, count: realtimeSubsets.length },
          ].filter((c) => c.count > 0);

          return (
            <div className="space-y-6">
              {categories.map(({ key, label, grouped, count }) => {
                const isCategoryExpanded = expandedCategories[key] !== false;
                const formats = Object.keys(grouped).sort();

                return (
                  <div key={key} className="border rounded-lg overflow-hidden">
                    {/* Category Header - Blue */}
                    <button
                      onClick={() => toggleCategory(key)}
                      className="w-full flex items-center justify-between p-4 bg-header hover:bg-header/90 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          {isCategoryExpanded ? (
                            <ChevronUp className="h-5 w-5 text-header-foreground" />
                          ) : (
                            <ChevronDown className="h-5 w-5 text-header-foreground" />
                          )}
                          <h3 className="text-base font-semibold text-header-foreground">{label}</h3>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {count}
                        </Badge>
                      </div>
                    </button>

                    {/* Format Accordions - Yellow (nested) */}
                    {isCategoryExpanded && (
                      <div className="p-4 space-y-4">
                        {formats.map((format) => renderFormatGroup(format, grouped[format]))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })()}
      </div>
    </div>
  );
}
