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

const PLAN_TRIP_QUERY = gql`
  query PlanTrip(
    $fromLat: Float!
    $fromLon: Float!
    $toLat: Float!
    $toLon: Float!
    $locale: String
    $date: String
    $time: String
    $arriveBy: Boolean
  ) {
    plan(
      from: { lat: $fromLat, lon: $fromLon }
      to: { lat: $toLat, lon: $toLon }
      locale: $locale
      date: $date
      time: $time
      arriveBy: $arriveBy
      walkBoardCost: 60
      numItineraries: 5
      walkReluctance: 2.0
    ) {
      itineraries {
        startTime
        endTime
        duration
        walkDistance
        legs {
          mode
          startTime
          endTime
          distance
          duration
          from {
            name
            lat
            lon
          }
          to {
            name
            lat
            lon
          }
          route {
            gtfsId
            shortName
            longName
          }
          trip {
            gtfsId
          }
          legGeometry {
            points
          }
        }
      }
    }
  }
`;

interface PlanTripVariables {
  fromLat: number;
  fromLon: number;
  toLat: number;
  toLon: number;
  locale?: string;
  date?: string;
  time?: string;
  arriveBy?: boolean;
}

type Itinerary = {
  startTime: number;
  endTime: number;
  duration: number;
  walkDistance: number;
  legs: Array<{
    mode: string;
    startTime: number;
    endTime: number;
    distance: number;
    duration: number;
    from: { name: string; lat: number; lon: number };
    to: { name: string; lat: number; lon: number };
    route?: { gtfsId: string; shortName: string; longName: string };
    trip?: { gtfsId: string };
    legGeometry?: { points: string };
  }>;
};

interface PlanTripResponse {
  plan?: {
    itineraries?: Itinerary[];
  };
}

// Helper: Format Date object to OTP date/time format
function formatDateForOTP(date: Date): { date: string; time: string } {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  return {
    date: `${year}-${month}-${day}`,
    time: `${hours}:${minutes}:${seconds}`,
  };
}

// Helper: Find time gaps in itineraries (returns gaps > threshold in ms)
function findTimeGaps(
  itineraries: Itinerary[],
  thresholdMs: number
): Array<{ start: number; end: number }> {
  if (itineraries.length === 0) return [];

  const sorted = [...itineraries].sort((a, b) => a.startTime - b.startTime);
  const gaps: Array<{ start: number; end: number }> = [];

  for (let i = 0; i < sorted.length - 1; i++) {
    const currentEnd = sorted[i].endTime;
    const nextStart = sorted[i + 1].startTime;
    const gapSize = nextStart - currentEnd;

    if (gapSize > thresholdMs) {
      gaps.push({ start: currentEnd, end: nextStart });
    }
  }

  return gaps;
}

// Helper: Deduplicate itineraries based on signature (startTime + leg sequence)
function deduplicateItineraries(itineraries: Itinerary[]): Itinerary[] {
  const seen = new Set<string>();
  const unique: Itinerary[] = [];

  for (const it of itineraries) {
    // Create signature: startTime + route sequence
    const routeSeq = it.legs
      .map((l) => `${l.mode}-${l.route?.gtfsId || "NONE"}-${l.startTime}`)
      .join("|");
    const signature = `${it.startTime}-${routeSeq}`;

    if (!seen.has(signature)) {
      seen.add(signature);
      unique.push(it);
    }
  }

  return unique;
}

export const POST = withLogging(async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();
    const { from, to, date, time, arriveBy } = body;

    // Validate coordinates
    if (
      !from ||
      typeof from.lat !== "number" ||
      typeof from.lon !== "number" ||
      !to ||
      typeof to.lat !== "number" ||
      typeof to.lon !== "number"
    ) {
      return NextResponse.json(
        {
          error: "Invalid request body",
          details: "from and to must have lat and lon as numbers",
        },
        { status: 400 }
      );
    }

    // Validate coordinate bounds (rough bounds for Bulgaria/Europe)
    if (
      from.lat < 40 ||
      from.lat > 50 ||
      from.lon < 20 ||
      from.lon > 30 ||
      to.lat < 40 ||
      to.lat > 50 ||
      to.lon < 20 ||
      to.lon > 30
    ) {
      return NextResponse.json(
        {
          error: "Coordinates out of bounds",
          details: "Coordinates must be within Bulgaria/Europe region",
        },
        { status: 400 }
      );
    }

    // Call OpenTripPlanner GraphQL API
    const locale = request.headers.get("accept-language")?.split(",")[0]?.split("-")[0];
    const graphqlClient = getGraphQLClient(locale);

    // Helper: Query OTP with optional time parameters
    async function queryOTP(searchTime?: Date, useArriveBy?: boolean): Promise<Itinerary[]> {
      const variables: PlanTripVariables = {
        fromLat: from.lat,
        fromLon: from.lon,
        toLat: to.lat,
        toLon: to.lon,
        locale: locale,
      };

      if (searchTime) {
        const { date, time } = formatDateForOTP(searchTime);
        variables.date = date;
        variables.time = time;
        variables.arriveBy = useArriveBy ?? false;
      }

      const data = await graphqlClient.request<PlanTripResponse>(PLAN_TRIP_QUERY, variables);
      return data?.plan?.itineraries || [];
    }

    // Parse user-provided datetime if available
    let userDateTime: Date | undefined;
    if (date && time) {
      try {
        // Validate date format (YYYY-MM-DD)
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
          return NextResponse.json(
            { error: "Invalid date format", details: "Date must be in YYYY-MM-DD format" },
            { status: 400 }
          );
        }
        // Validate time format (HH:mm:ss or HH:mm)
        if (!/^\d{2}:\d{2}(:\d{2})?$/.test(time)) {
          return NextResponse.json(
            { error: "Invalid time format", details: "Time must be in HH:mm:ss or HH:mm format" },
            { status: 400 }
          );
        }
        userDateTime = new Date(`${date}T${time}`);
        if (isNaN(userDateTime.getTime())) {
          return NextResponse.json(
            { error: "Invalid datetime", details: "Could not parse date and time" },
            { status: 400 }
          );
        }
      } catch (error) {
        return NextResponse.json(
          { error: "Invalid datetime", details: "Could not parse date and time" },
          { status: 400 }
        );
      }
    }

    // Phase 1: Initial search (use user time if provided, otherwise current time)
    let allItineraries = await queryOTP(userDateTime, arriveBy);

    // Phase 2: Extended search if no results
    // Search in appropriate time direction based on arriveBy mode
    if (allItineraries.length === 0) {
      const maxAttempts = 6;
      const searchWindowHours = 2;
      const baseTime = userDateTime || new Date();

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        // For arriveBy mode, search backward in time
        // For depart mode, search forward in time
        const timeOffset = arriveBy
          ? -attempt * searchWindowHours * 60 * 60 * 1000
          : attempt * searchWindowHours * 60 * 60 * 1000;

        const searchTime = new Date(baseTime.getTime() + timeOffset);
        const results = await queryOTP(searchTime, arriveBy);

        if (results.length > 0) {
          allItineraries = results;
          break; // Found routes, stop searching
        }
      }
    }

    // Phase 3: Gap filling if results exist but have large gaps
    if (allItineraries.length > 0) {
      const oneHourMs = 60 * 60 * 1000;
      const gaps = findTimeGaps(allItineraries, oneHourMs);

      if (gaps.length > 0) {
        const maxGapFillAttempts = 3;
        let gapFillCount = 0;

        for (const gap of gaps) {
          if (gapFillCount >= maxGapFillAttempts) break;

          // Query at middle of gap, respecting arriveBy mode
          const gapMiddleTime = new Date((gap.start + gap.end) / 2);
          const gapResults = await queryOTP(gapMiddleTime, arriveBy);

          if (gapResults.length > 0) {
            allItineraries.push(...gapResults);
            gapFillCount++;
          }
        }
      }
    }

    // Deduplicate and sort
    allItineraries = deduplicateItineraries(allItineraries);

    if (allItineraries.length > 0) {
      // Sort itineraries: transit routes first, walk-only routes last
      allItineraries.sort((a, b) => {
        const aIsWalkOnly = a.legs.every((leg) => leg.mode === "WALK");
        const bIsWalkOnly = b.legs.every((leg) => leg.mode === "WALK");

        if (aIsWalkOnly && !bIsWalkOnly) return 1; // a after b
        if (!aIsWalkOnly && bIsWalkOnly) return -1; // a before b
        return 0; // preserve original order
      });
    }

    // Return response
    return NextResponse.json({ plan: { itineraries: allItineraries } });
  } catch (error) {
    logger.error({ err: error }, "OpenTripPlanner API error");

    // Handle GraphQL errors
    if (error instanceof Error) {
      return NextResponse.json(
        {
          error: "Routing service error",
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
