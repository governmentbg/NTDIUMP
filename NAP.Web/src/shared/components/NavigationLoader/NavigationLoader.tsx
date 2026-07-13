"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "@/i18n/navigation";
import { useLoading } from "@/shared/contexts";

export function NavigationLoader() {
  const pathname = usePathname();
  const { startLoading, stopLoading } = useLoading();
  const previousPathnameRef = useRef<string | null>(null);

  useEffect(() => {
    // On initial mount, store the current pathname
    if (previousPathnameRef.current === null) {
      previousPathnameRef.current = pathname;
      return;
    }

    // If pathname changed, start loading
    if (previousPathnameRef.current !== pathname) {
      startLoading();
      previousPathnameRef.current = pathname;

      // Stop loading after a brief delay to allow page to render
      const timer = setTimeout(() => {
        stopLoading();
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [pathname, startLoading, stopLoading]);

  return null;
}
