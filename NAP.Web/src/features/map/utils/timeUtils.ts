/**
 * Shared time and delay utilities for consistent visualization across map components
 */

/**
 * @deprecated Use formatScheduleDeviation from @/shared/constants instead.
 * This function is maintained for backwards compatibility only.
 *
 * Formats delay with ±1 minute tolerance for "on time" classification
 * @param delaySeconds - Delay in seconds (positive = late, negative = early)
 * @param onTimeLabel - Localized label for "on time" status
 * @returns Formatted delay string
 */
export function formatDelay(delaySeconds: number, onTimeLabel: string): string {
  const minutes = Math.floor(Math.abs(delaySeconds) / 60);

  // Apply ±1 minute tolerance (0 minutes = on time)
  if (minutes === 0) {
    return onTimeLabel;
  }

  if (delaySeconds > 0) {
    return `+${minutes}min`;
  }
  return `-${minutes}min`;
}

/**
 * @deprecated Use getScheduleDeviationColor from @/shared/constants instead.
 * This function is maintained for backwards compatibility only.
 *
 * Returns consistent color classes based on delay and realtime state
 * @param delaySeconds - Delay in seconds (positive = late, negative = early)
 * @param realtimeState - Realtime state ("SCHEDULED", "UPDATED", "CANCELED")
 * @returns Tailwind CSS color classes
 */
export function getDelayColor(
  delaySeconds: number,
  realtimeState: "SCHEDULED" | "UPDATED" | "CANCELED"
): string {
  // No realtime data - use grey
  if (realtimeState === "SCHEDULED") {
    return "text-muted-foreground";
  }

  const minutes = Math.floor(Math.abs(delaySeconds) / 60);

  // Apply ±1 minute tolerance (0 minutes = on time)
  if (minutes === 0) {
    return "text-success";
  }

  // Late (> 0 minutes)
  if (delaySeconds > 0) {
    return "text-error";
  }

  // Early (> 0 minutes)
  return "text-success";
}
