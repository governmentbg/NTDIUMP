"use client";

import { useEffect, useState } from "react";
import { useRoutingContext } from "@/features/map";
import { RouteInputSection } from "./RouteInputSection";
import { RouteDetailsSection } from "./RouteDetailsSection";
import { cn } from "@/shared/utils";

export function UnifiedRouteControls() {
  const [isMobile, setIsMobile] = useState(false);
  const {
    allItineraries,
    selectedStop,
    selectedVehicle,
  } = useRoutingContext();

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Visibility logic
  const hasRouteResults = allItineraries.length > 0;
  const hasEntityDetails = selectedStop !== null || selectedVehicle !== null;

  // Show input section by default (always visible unless route results exist)
  const showInputSection = !hasRouteResults;
  // Show details section when route results exist
  const showDetailsSection = hasRouteResults;

  // Hide the entire control when entity details panel is showing
  if (hasEntityDetails) {
    return null;
  }

  return (
    <div
      className={cn(
        "fixed z-[40] bg-white border border-border shadow-lg pointer-events-auto flex flex-col",
        isMobile
          ? "bottom-0 left-0 right-0 rounded-t-xl max-h-[85vh]"
          : "top-16 right-4 w-96 max-h-[calc(100vh-5rem)] rounded-lg"
      )}
    >
      {/* Scrollable content area */}
      <div
        className={cn(
          "overflow-y-auto scrollbar-hide",
          isMobile ? "max-h-[calc(85vh-60px)]" : "max-h-[calc(100vh-6rem)]"
        )}
      >
        <div className="p-4">
          {/* Route Input Section */}
          {showInputSection && <RouteInputSection />}

          {/* Route Details Section */}
          {showDetailsSection && <RouteDetailsSection />}
        </div>
      </div>
    </div>
  );
}
