"use client";

import { useState, useEffect } from "react";

interface AppConfig {
  adminPortalUrl: string;
  feedbackSurveyUrl: string;
}

const defaultConfig: AppConfig = {
  adminPortalUrl: "",
  feedbackSurveyUrl: "https://survey123.arcgis.com/share/903ce37f0a5442e7893d4f3fa5216ef3?portalUrl=https://sipbg.gov.bg/portal",
};

// Get basePath from build-time env
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function useAppConfig() {
  const [config, setConfig] = useState<AppConfig>(defaultConfig);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`${basePath}/api/config`)
      .then((res) => res.json())
      .then((data) => {
        setConfig(data);
        setIsLoading(false);
      })
      .catch(() => {
        setIsLoading(false);
      });
  }, []);

  return { config, isLoading };
}
