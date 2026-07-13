import { NextRequest, NextResponse } from "next/server";
import { GraphQLClient, gql } from "graphql-request";
import { getOtpGraphqlUrl } from "@/shared/constants";
import { logger, withLogging } from "@/shared/utils";

export const dynamic = "force-dynamic";

function getGraphQLClient(locale?: string) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (locale) {
    headers["Accept-Language"] = locale;
  }

  return new GraphQLClient(getOtpGraphqlUrl(), {
    headers,
    next: { revalidate: 3600 }, // Cache 1 hour (trip shapes rarely change)
  });
}

const TRIP_GEOMETRY_QUERY = gql`
  query TripGeometry($tripId: String!) {
    trip(id: $tripId) {
      gtfsId
      blockId
      tripGeometry {
        points
      }
      route {
        gtfsId
        shortName
        longName
        mode
      }
    }
  }
`;

interface TripGeometryResponse {
  trip: {
    gtfsId: string;
    blockId: string | null;
    tripGeometry: {
      points: string;
    } | null;
    route: {
      gtfsId: string;
      shortName: string;
      longName: string;
      mode: string;
    };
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
    const data = await graphqlClient.request<TripGeometryResponse>(
      TRIP_GEOMETRY_QUERY,
      { tripId }
    );

    if (!data.trip) {
      return NextResponse.json(
        { error: "Trip not found" },
        { status: 404 }
      );
    }

    if (!data.trip.tripGeometry?.points) {
      return NextResponse.json(
        { error: "Trip geometry not available" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      tripId: data.trip.gtfsId,
      blockId: data.trip.blockId,
      routeId: data.trip.route.gtfsId,
      geometry: data.trip.tripGeometry.points,
      route: data.trip.route,
    });
  } catch (error) {
    logger.error({ err: error }, "Trip geometry API error");
    return NextResponse.json(
      { error: "Failed to fetch trip geometry" },
      { status: 500 }
    );
  }
});
