import { NextResponse } from "next/server";
import { getAdminPortalUrl, getFeedbackSurveyUrl } from "@/shared/constants";
import { withLogging } from "@/shared/utils";

/**
 * Returns runtime configuration for the client.
 * These values are set via ConfigMap at runtime, not baked at build time.
 */
export const GET = withLogging(async function GET() {
  return NextResponse.json({
    adminPortalUrl: getAdminPortalUrl(),
    feedbackSurveyUrl: getFeedbackSurveyUrl(),
  });
});
