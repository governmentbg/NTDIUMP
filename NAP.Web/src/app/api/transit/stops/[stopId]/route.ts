import { NextRequest, NextResponse } from "next/server";
import { GraphQLClient, gql } from "graphql-request";
import { getOtpGraphqlUrl } from "@/shared/constants";
import { logger, withLogging } from "@/shared/utils";

function getGraphQLClient(locale?: string) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (locale) {
    headers["Accept-Language"] = locale;
  }

  return new GraphQLClient(getOtpGraphqlUrl(), {
    headers,
    next: { revalidate: 300 }, // Cache for 5 minutes
  });
}

const STOP_DETAILS_QUERY = gql`
  query StopDetails($stopId: String!) {
    stop(id: $stopId) {
      gtfsId
      name
      lat
      lon
      code
      routes {
        gtfsId
        shortName
        longName
        mode
      }
    }
  }
`;

interface StopRoute {
  gtfsId: string;
  shortName: string;
  longName: string;
  mode: string;
}

interface StopWithRoutes {
  gtfsId: string;
  name: string;
  lat: number;
  lon: number;
  code: string | null;
  routes: StopRoute[];
}

interface StopDetailsResponse {
  stop: StopWithRoutes | null;
}

export const GET = withLogging(async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ stopId: string }> }
) {
  try {
    const { stopId } = await params;

    if (!stopId) {
      return NextResponse.json(
        {
          error: "Invalid request",
          details: "stopId is required",
        },
        { status: 400 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const locale = searchParams.get("locale") || request.headers.get("accept-language")?.split(",")[0]?.split("-")[0];

    const graphqlClient = getGraphQLClient(locale);
    const data = await graphqlClient.request<StopDetailsResponse>(
      STOP_DETAILS_QUERY,
      { stopId }
    );

    if (!data.stop) {
      return NextResponse.json(
        {
          error: "Stop not found",
          details: `No stop found with ID: ${stopId}`,
        },
        { status: 404 }
      );
    }

    return NextResponse.json(data.stop);
  } catch (error) {
    logger.error({ err: error }, "OpenTripPlanner stop details API error");

    if (error instanceof Error) {
      return NextResponse.json(
        {
          error: "Transit service error",
          details: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        error: "Internal server error",
      },
      { status: 500 }
    );
  }
});
