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
    next: { revalidate: 30 }, // Cache 30 seconds (real-time data)
  });
}

const TRIP_STOPTIMES_QUERY = gql`
  query TripStopTimes($tripId: String!) {
    trip(id: $tripId) {
      gtfsId
      stoptimesForDate {
        stop {
          gtfsId
          name
          lat
          lon
        }
        scheduledArrival
        realtimeArrival
        arrivalDelay
        realtime
        realtimeState
        headsign
        serviceDay
      }
    }
  }
`;

interface StopTimeResponse {
  stop: {
    gtfsId: string;
    name: string;
    lat: number;
    lon: number;
  };
  scheduledArrival: number;
  realtimeArrival: number;
  arrivalDelay: number;
  realtime: boolean;
  realtimeState: "SCHEDULED" | "UPDATED" | "CANCELED" | "MODIFIED";
  headsign: string | null;
  serviceDay: number;
}

interface TripStopTimesResponse {
  trip: {
    gtfsId: string;
    stoptimesForDate: StopTimeResponse[];
  } | null;
}

type RouteContext = {
  params: Promise<{ tripId: string }>;
};

export const GET = withLogging(async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { tripId } = await context.params;

    if (!tripId) {
      return NextResponse.json(
        { error: "tripId required" },
        { status: 400 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const locale = searchParams.get("locale") || request.headers.get("accept-language")?.split(",")[0]?.split("-")[0];

    const graphqlClient = getGraphQLClient(locale);
    const data = await graphqlClient.request<TripStopTimesResponse>(
      TRIP_STOPTIMES_QUERY,
      { tripId }
    );

    if (!data.trip) {
      return NextResponse.json(
        { error: "Trip not found" },
        { status: 404 }
      );
    }

    // Check if ANY stop has realtime data
    const hasRealtimeData = data.trip.stoptimesForDate.some((st) => st.realtime);

    let stopsToReturn;
    if (hasRealtimeData) {
      // If realtime available, filter to only future stops
      const now = Date.now() / 1000;
      stopsToReturn = data.trip.stoptimesForDate.filter((st) => {
        const arrivalTime = st.serviceDay + st.realtimeArrival;
        return arrivalTime > now;
      });
    } else {
      // If scheduled only, return ALL stops
      stopsToReturn = data.trip.stoptimesForDate;
    }

    return NextResponse.json({
      tripId: data.trip.gtfsId,
      remainingStops: stopsToReturn.map((st) => ({
        stopId: st.stop.gtfsId,
        stopName: st.stop.name,
        stopLat: st.stop.lat,
        stopLon: st.stop.lon,
        scheduledArrival: st.scheduledArrival,
        realtimeArrival: st.realtimeArrival,
        arrivalDelay: st.arrivalDelay,
        realtime: st.realtime,
        realtimeState: st.realtimeState,
        headsign: st.headsign,
        serviceDay: st.serviceDay,
      })),
    });
  } catch (error) {
    logger.error({ err: error }, "Trip stoptimes API error");
    return NextResponse.json(
      { error: "Failed to fetch trip stoptimes" },
      { status: 500 }
    );
  }
});
