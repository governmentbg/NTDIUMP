"use client";

import { useTranslations } from "next-intl";
import { Users, Activity, Database, MapPin } from "lucide-react";
import { Card } from "@/shared/components";
import { useStatistics } from "../hooks/useStatistics";
import { AreaChart, Area, ResponsiveContainer } from "recharts";

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  trend?: number[];
  loading?: boolean;
}

function StatCard({ title, value, icon, trend, loading }: StatCardProps) {
  const trendData = trend?.map((value, index) => ({ value, index })) || [];

  return (
    <Card className="p-6 relative overflow-hidden group transition-all duration-300 hover:shadow-2xl border-2 hover:border-primary/30">
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Shine effect */}
      <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 ease-out" />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className="rounded-xl bg-gradient-to-br from-primary/10 to-primary/20 p-3 shadow-sm">
            {icon}
          </div>
          {trend && trend.length > 0 && (
            <div className="w-full h-10 -mr-1 -mt-1 opacity-70 group-hover:opacity-100 transition-opacity duration-300">
              <AreaChart data={trendData} width={80} height={40}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="hsl(var(--primary))"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor="hsl(var(--primary))"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  fill="url(#colorValue)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </div>
          )}
        </div>

        <div>
          <div className="text-3xl font-bold mb-2 transition-colors duration-200 group-hover:text-primary">
            {loading ? (
              <div className="h-9 w-24 bg-muted rounded animate-shimmer" />
            ) : (
              value
            )}
          </div>
          <div className="text-sm text-muted-foreground transition-colors duration-200 group-hover:text-foreground/80">
            {title}
          </div>
        </div>
      </div>
    </Card>
  );
}

export function StatisticsSection() {
  const t = useTranslations("home");
  const { data, loading, error } = useStatistics();

  if (error) {
    return (
      <Card className="p-6">
        <div className="text-center text-muted-foreground">
          <p>{t("errorLoading")}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 text-primary hover:underline"
          >
            {t("tryAgain")}
          </button>
        </div>
      </Card>
    );
  }

  // Mock trend data for visualizations (would come from API in production)
  const providersTrend = [8, 10, 12, 15, 18, data?.active_providers || 20];
  const apiCallsTrend = [
    850000,
    920000,
    1050000,
    1180000,
    1250000,
    data?.api_calls_monthly || 1300000,
  ];
  const datasetsTrend = [42, 45, 48, 52, 55, data?.available_datasets || 58];

  return (
    <div className="space-y-4 h-full flex flex-col">
      <div className="grid grid-cols-1 gap-4 flex-1">
        {[
          {
            title: t("activeProviders"),
            value: loading ? "..." : data?.active_providers || 0,
            icon: <Users className="h-6 w-6 text-primary" />,
            trend: providersTrend,
            delay: "0ms",
          },
          {
            title: t("apiCallsMonthly"),
            value: loading
              ? "..."
              : (data?.api_calls_monthly || 0).toLocaleString(),
            icon: <Activity className="h-6 w-6 text-primary" />,
            trend: apiCallsTrend,
            delay: "50ms",
          },
          {
            title: t("availableDatasets"),
            value: loading ? "..." : data?.available_datasets || 0,
            icon: <Database className="h-6 w-6 text-primary" />,
            trend: datasetsTrend,
            delay: "100ms",
          },
        ].map((stat, index) => (
          <div
            key={index}
            className="animate-card-in"
            style={{ animationDelay: stat.delay }}
          >
            <StatCard
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              trend={stat.trend}
              loading={loading}
            />
          </div>
        ))}
      </div>

      {data?.last_updated && (
        <div className="text-xs text-muted-foreground text-right opacity-70">
          {t("lastUpdated")}: {new Date(data.last_updated).toLocaleString()}
        </div>
      )}
    </div>
  );
}
