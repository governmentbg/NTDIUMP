/**
 * Vehicle animation utilities for smooth position transitions
 * Provides geographic interpolation and easing functions for real-time vehicle tracking
 */

export interface LatLon {
  lat: number;
  lon: number;
}

/**
 * Calculate distance between two GPS positions using Haversine formula
 * @param lat1 Latitude of first point (degrees)
 * @param lon1 Longitude of first point (degrees)
 * @param lat2 Latitude of second point (degrees)
 * @param lon2 Longitude of second point (degrees)
 * @returns Distance in meters
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Earth radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/**
 * Interpolate between two geographic positions using Haversine formula
 * Accounts for Earth's curvature for accurate geographic interpolation
 * @param start Starting position
 * @param end Target position
 * @param progress Animation progress (0 to 1)
 * @returns Interpolated position
 */
export function haversineInterpolate(
  start: LatLon,
  end: LatLon,
  progress: number
): LatLon {
  // Clamp progress to [0, 1]
  const t = Math.max(0, Math.min(1, progress));

  // Convert to radians
  const φ1 = (start.lat * Math.PI) / 180;
  const λ1 = (start.lon * Math.PI) / 180;
  const φ2 = (end.lat * Math.PI) / 180;
  const λ2 = (end.lon * Math.PI) / 180;

  // Calculate angular distance
  const Δφ = φ2 - φ1;
  const Δλ = λ2 - λ1;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const δ = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  // Handle same position edge case
  if (δ < 1e-10) {
    return { lat: start.lat, lon: start.lon };
  }

  // Interpolate along great circle
  const A = Math.sin((1 - t) * δ) / Math.sin(δ);
  const B = Math.sin(t * δ) / Math.sin(δ);

  const x = A * Math.cos(φ1) * Math.cos(λ1) + B * Math.cos(φ2) * Math.cos(λ2);
  const y = A * Math.cos(φ1) * Math.sin(λ1) + B * Math.cos(φ2) * Math.sin(λ2);
  const z = A * Math.sin(φ1) + B * Math.sin(φ2);

  const φ3 = Math.atan2(z, Math.sqrt(x * x + y * y));
  const λ3 = Math.atan2(y, x);

  // Convert back to degrees
  return {
    lat: (φ3 * 180) / Math.PI,
    lon: (λ3 * 180) / Math.PI,
  };
}

/**
 * Ease-out cubic easing function for natural deceleration
 * Provides smooth deceleration effect matching user expectations
 * @param t Progress value (0 to 1)
 * @returns Eased progress value (0 to 1)
 */
export function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

/**
 * Calculate bearing from two GPS positions
 * @param lat1 Latitude of first point (degrees)
 * @param lon1 Longitude of first point (degrees)
 * @param lat2 Latitude of second point (degrees)
 * @param lon2 Longitude of second point (degrees)
 * @returns Bearing in degrees (0-359, 0=north, 90=east)
 */
export function calculateBearing(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);

  const θ = Math.atan2(y, x);
  return (θ * 180 / Math.PI + 360) % 360;
}
