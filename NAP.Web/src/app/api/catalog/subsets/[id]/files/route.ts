import { NextRequest, NextResponse } from "next/server";
import { getCatalogApiUrl } from "@/shared/constants";
import { logger, withLogging } from "@/shared/utils";
import type { SubsetFile } from "@/features/catalog/types";

type Params = Promise<{ id: string }>;

export const GET = withLogging(async function GET(_request: NextRequest, { params }: { params: Params }) {
  try {
    const { id } = await params;
    const catalogApiUrl = getCatalogApiUrl();

    const backendUrl = `${catalogApiUrl}/api/v1/subsets/${id}/processed_files`;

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
          error: "Failed to fetch subset files",
          details: response.statusText,
        },
        { status: response.status === 404 ? 404 : 500 }
      );
    }

    const data: SubsetFile[] = await response.json();

    // Filter to only return the latest files
    const latestFiles = data.filter((file) => file.is_latest === true);

    return NextResponse.json(latestFiles);
  } catch (error) {
    logger.error({ err: error }, "BFF proxy error");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
});
