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
    next: { revalidate: 30 }, // Cache for 30 seconds (real-time data)
  });
}

const STOP_ARRIVALS_QUERY = gql`
  query StopArrivals($stopId: String!, $numberOfDepartures: Int!) {
    stop(id: $stopId) {
      gtfsId
      name
      stoptimesForPatterns(
        numberOfDepartures: $numberOfDepartures
        omitCanceled: false
      ) {
        pattern {
          route {
            gtfsId
            shortName
            longName
            mode
          }
          headsign
        }
        stoptimes {
          scheduledDeparture
          realtimeDeparture
          departureDelay
          realtimeState
          headsign
          serviceDay
          trip {
            gtfsId
          }
        }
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

interface StopTime {
  scheduledDeparture: number;
  realtimeDeparture: number;
  departureDelay: number;
  realtimeState: "SCHEDULED" | "UPDATED" | "CANCELED";
  headsign: string | null;
  serviceDay: number;
  trip: {
    gtfsId: string;
  };
}

interface StopPattern {
  pattern: {
    route: StopRoute;
    headsign: string | null;
  };
  stoptimes: StopTime[];
}

interface StopArrivalsResponse {
  stop: {
    gtfsId: string;
    name: string;
    stoptimesForPatterns: StopPattern[];
  } | null;
}

export const GET = withLogging(async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ stopId: string }> }
) {
  try {
    const { stopId } = await params;
    const searchParams = request.nextUrl.searchParams;
    const routeId = searchParams.get("routeId");
    const numberOfDepartures = parseInt(
      searchParams.get("numberOfDepartures") || "20",
      10
    );

    if (!stopId) {
      return NextResponse.json(
        {
          error: "Invalid request",
          details: "stopId is required",
        },
        { status: 400 }
      );
    }

    // Validate numberOfDepartures
    if (numberOfDepartures < 1 || numberOfDepartures > 100) {
      return NextResponse.json(
        {
          error: "Invalid parameter",
          details: "numberOfDepartures must be between 1 and 100",
        },
        { status: 400 }
      );
    }

    const locale = searchParams.get("locale") || request.headers.get("accept-language")?.split(",")[0]?.split("-")[0];

    const graphqlClient = getGraphQLClient(locale);
    const data = await graphqlClient.request<StopArrivalsResponse>(
      STOP_ARRIVALS_QUERY,
      { stopId, numberOfDepartures }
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

    // Filter by routeId if provided
    let patterns = data.stop.stoptimesForPatterns;
    if (routeId) {
      patterns = patterns.filter(
        (pattern) => pattern.pattern.route.gtfsId === routeId
      );
    }

    // Filter out canceled trips but keep both scheduled and realtime data
    patterns = patterns.map(pattern => ({
      ...pattern,
      stoptimes: pattern.stoptimes.filter(
        stoptime => stoptime.realtimeState !== "CANCELED"
      )
    })).filter(pattern => pattern.stoptimes.length > 0);

    return NextResponse.json({
      gtfsId: data.stop.gtfsId,
      name: data.stop.name,
      stoptimesForPatterns: patterns,
    });
  } catch (error) {
    logger.error({ err: error }, "OpenTripPlanner arrivals API error");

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
