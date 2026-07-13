"use client";

import { Suspense } from "react";
import dynamic from "next/dynamic";
import { defineCustomElements as defineCalcite } from "@esri/calcite-components/dist/loader";
import { useLoading } from "@/shared/contexts";

// Define Calcite custom elements
if (typeof window !== "undefined") {
  defineCalcite(window);
}

const CalciteLoader = dynamic(
  () =>
    import("@esri/calcite-components-react").then(
      (mod) => mod.CalciteLoader
    ),
  {
    ssr: false,
    loading: () => <div className="h-16 w-16" />
  }
);

export function LoadingScreen() {
  const { isLoading } = useLoading();

  if (!isLoading) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[60] bg-primary-dark flex items-center justify-center">
      <Suspense fallback={<div className="h-16 w-16" />}>
        <CalciteLoader label="Loading..." />
      </Suspense>
    </div>
  );
}
