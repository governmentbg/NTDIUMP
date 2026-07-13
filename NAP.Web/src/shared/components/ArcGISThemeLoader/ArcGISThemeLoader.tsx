"use client";

import { useEffect } from "react";

/*
 * ArcGIS JavaScript API CSS theme loader
 * Loads the light theme CSS for ArcGIS maps
 */
export function ArcGISThemeLoader() {
  useEffect(() => {
    const cssUrl =
      "https://js.arcgis.com/4.33/@arcgis/core/assets/esri/themes/light/main.css";
    const linkId = "arcgis-theme-css";

    // Check if already loaded
    const existingLink = document.getElementById(linkId);
    if (existingLink) {
      return;
    }

    // Create and inject theme CSS
    const link = document.createElement("link");
    link.id = linkId;
    link.rel = "stylesheet";
    link.href = cssUrl;
    document.head.appendChild(link);

    return () => {
      // Cleanup on unmount
      const linkToRemove = document.getElementById(linkId);
      if (linkToRemove) {
        linkToRemove.remove();
      }
    };
  }, []);

  return null;
}
