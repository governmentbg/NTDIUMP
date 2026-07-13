/**
 * Schedule deviation colors for transit arrivals/departures
 * Unified color scheme across vehicle details, map markers, stop lists, and tooltips
 */

/**
 * Realtime state for transit arrivals/departures
 */
export type RealtimeState = "SCHEDULED" | "UPDATED" | "CANCELED";

/**
 * Threshold in seconds for determining on-time status
 * Arrivals within ±60 seconds are considered on-time
 */
export const SCHEDULE_DEVIATION_THRESHOLD = 60;

/**
 * Schedule deviation status based on delay and threshold
 */
export type ScheduleDeviationStatus =
  | "late"        // Delay > +THRESHOLD seconds
  | "on_time"     // Delay within ±THRESHOLD seconds
  | "early"       // Delay < -THRESHOLD seconds
  | "scheduled";  // No realtime data available

/**
 * Design token class names for schedule deviation colors
 * Used in React components with Tailwind CSS
 */
export const DEVIATION_COLOR_CLASSES: Record<ScheduleDeviationStatus, string> = {
  late: "text-error",
  on_time: "text-success",
  early: "text-info",
  scheduled: "text-muted-foreground",
};

/**
 * RGBA colors for schedule deviation (for ArcGIS map layers)
 * Alpha channel set to 0.9 for slight transparency on map
 */
export const DEVIATION_COLORS_RGBA: Record<ScheduleDeviationStatus, [number, number, number, number]> = {
  late: [220, 38, 38, 0.9],       // Red - matches design token --error
  on_time: [34, 197, 94, 0.9],    // Green - matches design token --success
  early: [59, 130, 246, 0.9],     // Blue - matches design token --info
  scheduled: [128, 128, 128, 0.9], // Gray - matches muted-foreground
};

/**
 * Hex colors for schedule deviation (for HTML tooltips and inline styles)
 */
export const DEVIATION_COLORS_HEX: Record<ScheduleDeviationStatus, string> = {
  late: "#dc2626",       // Red
  on_time: "#22c55e",    // Green
  early: "#3b82f6",      // Blue
  scheduled: "#808080",  // Gray
};

/**
 * Determine schedule deviation status from delay in seconds
 * @param delaySeconds - Delay in seconds (positive = late, negative = early)
 * @param realtimeState - Realtime state (SCHEDULED, UPDATED, etc.)
 * @returns Schedule deviation status
 */
export function getScheduleDeviationStatus(
  delaySeconds: number | null | undefined,
  realtimeState?: RealtimeState
): ScheduleDeviationStatus {
  // No realtime data
  if (delaySeconds === null || delaySeconds === undefined || realtimeState === "SCHEDULED") {
    return "scheduled";
  }

  // Late
  if (delaySeconds > SCHEDULE_DEVIATION_THRESHOLD) {
    return "late";
  }

  // Early
  if (delaySeconds < -SCHEDULE_DEVIATION_THRESHOLD) {
    return "early";
  }

  // On time (within threshold)
  return "on_time";
}

/**
 * Get Tailwind CSS class name for schedule deviation color
 * @param delaySeconds - Delay in seconds (positive = late, negative = early)
 * @param realtimeState - Realtime state (SCHEDULED, UPDATED, etc.)
 * @returns Tailwind color class (e.g., "text-error", "text-success")
 */
export function getScheduleDeviationColor(
  delaySeconds: number | null | undefined,
  realtimeState?: RealtimeState
): string {
  const status = getScheduleDeviationStatus(delaySeconds, realtimeState);
  return DEVIATION_COLOR_CLASSES[status];
}

/**
 * Get RGBA color array for schedule deviation (for ArcGIS map layers)
 * @param delaySeconds - Delay in seconds (positive = late, negative = early)
 * @param realtimeState - Realtime state (SCHEDULED, UPDATED, etc.)
 * @returns RGBA array [r, g, b, a]
 */
export function getScheduleDeviationColorRGBA(
  delaySeconds: number | null | undefined,
  realtimeState?: RealtimeState
): [number, number, number, number] {
  const status = getScheduleDeviationStatus(delaySeconds, realtimeState);
  return DEVIATION_COLORS_RGBA[status];
}

/**
 * Get hex color for schedule deviation (for HTML tooltips)
 * @param delaySeconds - Delay in seconds (positive = late, negative = early)
 * @param realtimeState - Realtime state (SCHEDULED, UPDATED, etc.)
 * @returns Hex color string (e.g., "#dc2626")
 */
export function getScheduleDeviationColorHex(
  delaySeconds: number | null | undefined,
  realtimeState?: RealtimeState
): string {
  const status = getScheduleDeviationStatus(delaySeconds, realtimeState);
  return DEVIATION_COLORS_HEX[status];
}

/**
 * Format delay in seconds to human-readable string with sign
 * @param delaySeconds - Delay in seconds (positive = late, negative = early)
 * @param t - Translation function from next-intl
 * @returns Formatted string (e.g., "+5min", "-2min", "On time")
 */
export function formatScheduleDeviation(
  delaySeconds: number | null | undefined,
  t: (key: string) => string
): string {
  if (delaySeconds === null || delaySeconds === undefined) {
    return t("scheduled");
  }

  const delayMinutes = Math.floor(Math.abs(delaySeconds) / 60);

  // Within threshold = on time
  if (Math.abs(delaySeconds) <= SCHEDULE_DEVIATION_THRESHOLD) {
    return t("onTime");
  }

  // Format as "+Xmin" or "-Xmin"
  const sign = delaySeconds > 0 ? "+" : "-";
  return `${sign}${delayMinutes}${t("min")}`;
}
