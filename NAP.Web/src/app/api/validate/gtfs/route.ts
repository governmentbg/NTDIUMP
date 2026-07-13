import { NextRequest, NextResponse } from "next/server";
import { getToolkitUrl } from "@/shared/constants";
import { logger, withLogging } from "@/shared/utils";

export const POST = withLogging(async function POST(request: NextRequest) {
  try {
    const toolkitUrl = getToolkitUrl();

    // Get the form data from the request
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    // Build the validation URL with query parameters
    const validationUrl = new URL(`${toolkitUrl}/gtfs/validate`);
    validationUrl.searchParams.set("mode", "default");
    validationUrl.searchParams.set("countryCode", "BG");
    validationUrl.searchParams.set("maxNoticesPerType", "100");
    validationUrl.searchParams.set("parallelWorkers", "4");
    validationUrl.searchParams.set("maxMemory", "512");

    // Create form data for the backend request
    const backendFormData = new FormData();
    backendFormData.append("file", file);

    // Call the validation service
    const response = await fetch(validationUrl.toString(), {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
      body: backendFormData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error(`Validation service error: ${response.status} ${errorText}`);

      return NextResponse.json(
        {
          error: "Validation service error",
          details: response.statusText,
        },
        { status: response.status }
      );
    }

    const validationResult = await response.json();

    return NextResponse.json(validationResult);
  } catch (error) {
    logger.error({ err: error }, "BFF validation proxy error");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
});
