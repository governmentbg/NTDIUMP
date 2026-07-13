import { NextRequest, NextResponse } from "next/server";
import { logger, withLogging } from "@/shared/utils";

type Params = Promise<{ geometry: string, id: string }>;

export const GET = withLogging(async function GET(request: NextRequest, { params }: { params: Params }) {
  try {
    const { geometry, id } = await params;
    const apiUrl = process.env.ESRI_API_URL;

    if (!apiUrl) {
      logger.error("ESRI_API_URL environment variable is not configured");
      return NextResponse.json(
        { error: "Esri API not configured" },
        { status: 500 }
      );
    };

    const searchParams = request.nextUrl.searchParams;
    const locale = searchParams.get("locale") || "en";

    const backendUrl = new URL(`${apiUrl}/Events/${encodeURIComponent(geometry)}/${encodeURIComponent(id)}`);
    backendUrl.searchParams.set("lang", locale);

    const response = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      logger.error(
        `Backend API error: ${response.status} ${response.statusText} - URL: ${backendUrl}`
      );

      return NextResponse.json(
        {
          error: "Failed",
          details: response.statusText,
        },
        { status: response.status === 404 ? 404 : 500 }
      );
    }

    const backendData = await response.json();

    return NextResponse.json(backendData);
  } catch (error) {
    logger.error({ err: error }, "Error");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
});
