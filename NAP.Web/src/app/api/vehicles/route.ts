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
  });
}

const VEHICLE_POSITIONS_QUERY = gql`
  query VehiclePositions {
    routes {
      gtfsId
      shortName
      mode
      patterns {
        code
        vehiclePositions {
          vehicleId
          label
          lat
          lon
          speed
          heading
          lastUpdated
          trip {
            gtfsId
            blockId
            route {
              gtfsId
              mode
              shortName
            }
          }
        }
      }
    }
  }
`;

interface VehiclePositionResponse {
  vehicleId: string;
  label: string | null;
  lat: number;
  lon: number;
  speed: number | null;
  heading: number | null;
  lastUpdated: number; // Unix timestamp (seconds)
  trip: {
    gtfsId: string;
    blockId: string | null;
    route: {
      gtfsId: string;
      mode: string;
      shortName: string;
      }
  };
}

interface PatternResponse {
  code: string;
  vehiclePositions: VehiclePositionResponse[];
}

interface RouteResponse {
  gtfsId: string;
  shortName: string;
  mode: string;
  patterns: PatternResponse[];
}

interface GraphQLResponse {
  routes: RouteResponse[];
}

export const GET = withLogging(async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const modesParam = searchParams.get("modes");
    const modeFilter = modesParam ? modesParam.split(",") : null;
    const tripIdsParam = searchParams.get("tripIds");
    const tripIdsFilter = tripIdsParam ? tripIdsParam.split(",") : null;
    const routeIdsParam = searchParams.get("routeIds");
    const routeIdsFilter = routeIdsParam ? routeIdsParam.split(",") : null;
    const blockIdsParam = searchParams.get("blockIds");
    const blockIdsFilter = blockIdsParam ? blockIdsParam.split(",") : null;

    const locale = searchParams.get("locale") || request.headers.get("accept-language")?.split(",")[0]?.split("-")[0];

    const graphqlClient = getGraphQLClient(locale);
    const data = await graphqlClient.request<GraphQLResponse>(VEHICLE_POSITIONS_QUERY);

    // Flatten vehicle positions from all routes and patterns
    const vehicles = data.routes
      .flatMap((route) =>
        route.patterns
          .filter((pattern) => pattern.vehiclePositions && pattern.vehiclePositions.length > 0)
          .flatMap((pattern) =>
            pattern.vehiclePositions.map((vehicle) => {
              return {
                vehicleId: vehicle.vehicleId,
                label: vehicle.label,
                position: {
                  latitude: vehicle.lat,
                  longitude: vehicle.lon,
                  speed: vehicle.speed,
                  heading: vehicle.heading,
                },
                lastUpdate: vehicle.lastUpdated,
                tripId: vehicle.trip.gtfsId,
                blockId: vehicle.trip.blockId,
                routeId: vehicle.trip.route.gtfsId,
                routeShortName: vehicle.trip.route.shortName,
                mode: vehicle.trip.route.mode,
                patternCode: pattern.code,
              };
            })
          )
      )
      // Filter out stale data (>600 seconds old - temporary for testing)
      .filter((v) => {
        const ageSeconds = Date.now() / 1000 - v.lastUpdate;
        return ageSeconds < 600;
      })
      // Filter by mode if specified
      .filter((v) => {
        if (!modeFilter || modeFilter.length === 0) return true;
        return modeFilter.includes(v.mode);
      })
      // Filter by trip IDs, block IDs, or route IDs
      .filter((v) => {
        if (tripIdsFilter && tripIdsFilter.length > 0) {
          return tripIdsFilter.includes(v.tripId);
        }
        if (blockIdsFilter && blockIdsFilter.length > 0) {
          return v.blockId && blockIdsFilter.includes(v.blockId);
        }
        if (routeIdsFilter && routeIdsFilter.length > 0) {
          return routeIdsFilter.includes(v.routeId);
        }
        return true;
      });

    return NextResponse.json({ vehicles, timestamp: Date.now() });
  } catch (error) {
    logger.error({ err: error }, "Vehicle positions API error");
    return NextResponse.json(
      {
        error: "Failed to fetch vehicle positions",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
});
