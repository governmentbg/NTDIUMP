import { NextResponse } from "next/server";
import { getEsriConfig } from "@/shared/config/esri";
import { logger, withLogging } from "@/shared/utils";

/**
 * GET /api/config/esri
 * Returns ESRI configuration for the current environment.
 * This endpoint allows client-side components to access ESRI URLs
 * without exposing them as NEXT_PUBLIC_* build-time variables.
 */
export const GET = withLogging(async function GET() {
  try {
    const config = getEsriConfig();

    return NextResponse.json(config, {
      headers: {
        // Cache for 5 minutes - config rarely changes at runtime
        "Cache-Control": "public, max-age=300, s-maxage=300",
      },
    });
  } catch (error) {
    logger.error({ err: error }, "Failed to get ESRI config");
    return NextResponse.json(
      { error: "Failed to load ESRI configuration" },
      { status: 500 }
    );
  }
});
