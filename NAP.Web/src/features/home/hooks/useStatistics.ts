"use client";

import { useState, useEffect } from "react";
import { useLocale } from "next-intl";
import type { Statistics } from "@/app/api/statistics/route";
import { withBasePath } from "@/shared/utils";

export function useStatistics() {
  const locale = useLocale();
  const [data, setData] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStatistics() {
      try {
        const response = await fetch(withBasePath(`/api/statistics?locale=${locale}`));
        if (!response.ok) {
          throw new Error("Failed to fetch statistics");
        }
        const json = await response.json();
        setData(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    fetchStatistics();
  }, [locale]);

  return { data, loading, error };
}
