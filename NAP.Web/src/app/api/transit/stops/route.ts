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
    next: { revalidate: 300 }, // Cache for 5 minutes (stops rarely change)
  });
}

const STOPS_BY_BBOX_QUERY = gql`
  query StopsByBbox(
    $minLat: Float!
    $minLon: Float!
    $maxLat: Float!
    $maxLon: Float!
  ) {
    stopsByBbox(
      minLat: $minLat
      minLon: $minLon
      maxLat: $maxLat
      maxLon: $maxLon
    ) {
      gtfsId
      name
      lat
      lon
      code
      routes {
        gtfsId
      }
    }
  }
`;

interface StopsByBboxVariables {
  minLat: number;
  minLon: number;
  maxLat: number;
  maxLon: number;
}

interface Stop {
  gtfsId: string;
  name: string;
  lat: number;
  lon: number;
  code: string | null;
  routes: Array<{ gtfsId: string }>;
}

interface StopsByBboxResponse {
  stopsByBbox: Stop[];
}

export const GET = withLogging(async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const minLat = searchParams.get("minLat");
    const minLon = searchParams.get("minLon");
    const maxLat = searchParams.get("maxLat");
    const maxLon = searchParams.get("maxLon");

    // Validate required parameters
    if (!minLat || !minLon || !maxLat || !maxLon) {
      return NextResponse.json(
        {
          error: "Invalid request parameters",
          details: "minLat, minLon, maxLat, and maxLon are required",
        },
        { status: 400 }
      );
    }

    // Parse and validate coordinates
    const minLatNum = parseFloat(minLat);
    const minLonNum = parseFloat(minLon);
    const maxLatNum = parseFloat(maxLat);
    const maxLonNum = parseFloat(maxLon);

    if (
      isNaN(minLatNum) ||
      isNaN(minLonNum) ||
      isNaN(maxLatNum) ||
      isNaN(maxLonNum)
    ) {
      return NextResponse.json(
        {
          error: "Invalid coordinates",
          details: "Coordinates must be valid numbers",
        },
        { status: 400 }
      );
    }

    // Validate bbox is valid (min < max)
    if (minLatNum >= maxLatNum || minLonNum >= maxLonNum) {
      return NextResponse.json(
        {
          error: "Invalid bounding box",
          details: "minLat must be < maxLat and minLon must be < maxLon",
        },
        { status: 400 }
      );
    }

    const variables: StopsByBboxVariables = {
      minLat: minLatNum,
      minLon: minLonNum,
      maxLat: maxLatNum,
      maxLon: maxLonNum,
    };

    const locale = searchParams.get("locale") || request.headers.get("accept-language")?.split(",")[0]?.split("-")[0];

    const graphqlClient = getGraphQLClient(locale);
    const data = await graphqlClient.request<StopsByBboxResponse>(
      STOPS_BY_BBOX_QUERY,
      variables
    );

    return NextResponse.json(data.stopsByBbox || []);
  } catch (error) {
    logger.error({ err: error }, "OpenTripPlanner stops API error");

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
