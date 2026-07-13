import { format } from "date-fns";
import { Coordinates, PlanResponse, RouteTimeOptions } from "../types/routing.types";
import { withBasePath } from "@/shared/utils";

/**
 * Plan a route from origin to destination using the OpenTripPlanner API
 * via the BFF proxy endpoint
 * @param from Origin coordinates
 * @param to Destination coordinates
 * @param timeOptions Optional time selection (departure/arrival time)
 * @returns Plan response with itineraries
 */
export async function planRoute(
  from: Coordinates,
  to: Coordinates,
  timeOptions?: RouteTimeOptions
): Promise<PlanResponse> {
  const locale = window.location.pathname.split("/")[1];
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (locale === "en" || locale === "bg") {
    headers["Accept-Language"] = locale;
  }

  const response = await fetch(withBasePath("/api/routing/plan"), {
    method: "POST",
    headers,
    body: JSON.stringify({
      from: {
        lat: from.latitude,
        lon: from.longitude,
      },
      to: {
        lat: to.latitude,
        lon: to.longitude,
      },
      ...(timeOptions?.date && timeOptions?.time && timeOptions.mode !== 'now' && {
        date: format(timeOptions.date, 'yyyy-MM-dd'),
        time: timeOptions.time + ':00', // Add seconds for API
        arriveBy: timeOptions.mode === 'arrive'
      })
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to plan route");
  }

  return response.json();
}
