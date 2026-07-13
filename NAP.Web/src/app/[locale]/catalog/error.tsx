"use client";

import { useEffect } from "react";
import { AlertCircle } from "lucide-react";
import { Button, Card } from "@/shared/components";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Catalog error:", error);
  }, [error]);

  return (
    <div className="container mx-auto py-10">
      <Card className="p-8">
        <div className="flex flex-col items-center justify-center text-center space-y-4">
          <div className="rounded-full bg-destructive/10 p-3">
            <AlertCircle className="h-10 w-10 text-destructive" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold mb-2">Error Loading Catalog</h2>
            <p className="text-muted-foreground">
              {error.message || "Failed to fetch catalog data"}
            </p>
          </div>
          <Button onClick={reset} variant="default">
            Try Again
          </Button>
        </div>
      </Card>
    </div>
  );
}
