import { NextRequest, NextResponse } from "next/server";
import { getCatalogApiUrl } from "@/shared/constants";
import { logger, withLogging } from "@/shared/utils";

type Params = Promise<{ id: string }>;

export const GET = withLogging(async function GET(request: NextRequest, { params }: { params: Params }) {
  try {
    const { id } = await params;
    const catalogApiUrl = getCatalogApiUrl();

    const backendUrl = `${catalogApiUrl}/api/v1/subsets/${id}/realtime-download`;

    const response = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Accept: "application/octet-stream",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      logger.error(
        `Backend API error: ${response.status} ${response.statusText} - URL: ${backendUrl}`
      );

      return NextResponse.json(
        {
          error: "Failed to download realtime data",
          details: response.statusText,
        },
        { status: response.status === 404 ? 404 : 500 }
      );
    }

    const contentType = response.headers.get("content-type") || "application/octet-stream";
    const contentDisposition = response.headers.get("content-disposition") || `attachment; filename="realtime-${id}.bin"`;
    const fileBlob = await response.blob();

    return new NextResponse(fileBlob, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": contentDisposition,
      },
    });
  } catch (error) {
    logger.error({ err: error }, "BFF proxy error");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
});
