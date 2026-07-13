import { NextRequest, NextResponse } from "next/server";
import { withLogging } from "@/shared/utils";

export const POST = withLogging(async function POST(_request: NextRequest) {
  // Datex II validation endpoint not yet available
  // This is a placeholder that returns "format not supported"
  return NextResponse.json(
    {
      error: "Datex II validation is not yet available",
      code: "FORMAT_NOT_SUPPORTED",
    },
    { status: 501 }
  );
});
