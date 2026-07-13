import { NextRequest, NextResponse } from "next/server";
import { logger, withLogging } from "@/shared/utils";

export const POST = withLogging(async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { objectId, stopCode, headsign, locale } = body;
    const apiUrl = process.env.ESRI_API_URL;

    if (!apiUrl) {
      logger.error("ESRI_API_URL environment variable is not configured");
      return NextResponse.json(
        { error: "Esri API not configured" },
        { status: 500 }
      );
    };
    if (!objectId) {
      return NextResponse.json(
        {
          error: "Invalid request body"
        },
        { status: 400 }
      );
    }

    const requestBody = {
      objectId: objectId
    };
    if (stopCode) {
      Object.assign(requestBody, { stopCode: stopCode });
    };
    if (headsign) {
      Object.assign(requestBody, { headsign: headsign });
    };
    if (locale) {
      Object.assign(requestBody, { lang: locale });
    };

    const backendUrl = new URL(`${apiUrl}/Routes/GetSchedule`);

    const response = await fetch(backendUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
      body: JSON.stringify(requestBody)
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
