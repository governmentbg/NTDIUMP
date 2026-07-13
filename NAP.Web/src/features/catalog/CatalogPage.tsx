"use client";

import { Suspense } from "react";
import { Spinner } from "@/shared/components";
import { CatalogContent } from "./components";

export function CatalogPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 md:px-8 md:py-8">
        <Suspense fallback={<Spinner label="Loading catalog..." />}>
          <CatalogContent />
        </Suspense>
      </div>
    </div>
  );
}
