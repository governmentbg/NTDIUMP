"use client";

import { Suspense } from "react";
import dynamic from "next/dynamic";
import { defineCustomElements as defineCalcite } from "@esri/calcite-components/dist/loader";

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
    loading: () => <div className="h-8 w-8" />
  }
);

interface SpinnerProps {
  /**
   * Label for accessibility
   */
  label?: string;
  /**
   * Additional CSS classes for the container
   */
  className?: string;
  /**
   * Whether to center the spinner in a container
   */
  centered?: boolean;
}

export function Spinner({ label = "Loading...", className, centered = true }: SpinnerProps) {
  const loader = (
    <Suspense fallback={<div className="h-8 w-8" />}>
      <CalciteLoader label={label} />
    </Suspense>
  );

  if (centered) {
    return (
      <div className={`flex items-center justify-center py-12 ${className || ""}`}>
        {loader}
      </div>
    );
  }

  return loader;
}
