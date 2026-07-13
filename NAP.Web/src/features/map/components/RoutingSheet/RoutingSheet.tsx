"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { Button } from "@/shared/components";
import { LocationPicker } from "../LocationPicker";
import { useRoutingContext } from "../../contexts/RoutingContext";

export function RoutingSheet() {
  const t = useTranslations("map.routing");
  const { allItineraries, selectedStop, selectedVehicle } = useRoutingContext();
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const hasRouteResults = allItineraries.length > 0;
  const hasEntityDetails = selectedStop !== null || selectedVehicle !== null;

  // Notify MapControlsPanel of routing sheet state changes
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("routing-sheet-change", { detail: { open } })
    );
  }, [open]);

  // Listen for open requests from MapControlsPanel
  useEffect(() => {
    const handleOpenRequest = () => setOpen(true);
    window.addEventListener("open-routing-sheet", handleOpenRequest);
    return () => window.removeEventListener("open-routing-sheet", handleOpenRequest);
  }, []);

  // Auto-close when route results or entity details are shown
  useEffect(() => {
    if (hasRouteResults || hasEntityDetails) {
      setOpen(false);
    }
  }, [hasRouteResults, hasEntityDetails]);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Handle Escape key to close the sheet
  useEffect(() => {
    if (!open) return;

    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscapeKey);
    return () => window.removeEventListener("keydown", handleEscapeKey);
  }, [open]);

  const handleClose = () => setOpen(false);

  if (isMobile) {
    return (
      <>
        {open && (
          <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-[1000]">
            <div className="pointer-events-auto bg-white  border border-border/50 rounded-t-xl shadow-2xl max-h-[85vh] flex flex-col overflow-hidden">
              <div className="flex justify-center py-3 border-b border-border/30 flex-shrink-0">
                <div className="w-12 h-1.5 bg-muted-foreground/30 rounded-full" />
              </div>
              <div className="bg-white  px-4 py-3 flex items-center justify-between border-b border-border/30 flex-shrink-0">
                <h2 className="text-lg font-semibold truncate flex-1">
                  {t("routePlanner")}
                </h2>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleClose}
                  className="h-8 w-8 p-0 hover:bg-muted/20 flex-shrink-0 ml-2"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 min-h-0 scrollbar-hide">
                <LocationPicker />
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      {open && (
        <div className="pointer-events-none fixed top-1/2 -translate-y-1/2 right-0 z-[1000] w-96">
          <div className="pointer-events-auto max-h-[85vh] bg-white  border border-border/50 shadow-2xl rounded-l-lg flex flex-col overflow-hidden">
            <div className="bg-white  px-4 py-3 flex items-center justify-between border-b border-border/30 flex-shrink-0 rounded-tl-lg">
              <h2 className="text-base font-semibold truncate flex-1">
                {t("routePlanner")}
              </h2>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleClose}
                className="h-7 w-7 p-0 hover:bg-muted/20 flex-shrink-0 ml-2"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 min-h-0 scrollbar-hide">
              <LocationPicker />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
