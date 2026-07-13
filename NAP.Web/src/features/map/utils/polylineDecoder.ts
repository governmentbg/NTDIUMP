/**
 * Decodes an encoded polyline string into an array of [longitude, latitude] coordinates.
 * Based on the Google Polyline Encoding Algorithm.
 * @param encoded The encoded polyline string
 * @param precision The precision of the encoding (default 5 for Google, OTP uses 5)
 * @returns Array of [lon, lat] coordinate pairs
 */
export function decodePolyline(
  encoded: string,
  precision: number = 5
): [number, number][] {
  const factor = Math.pow(10, precision);
  const coordinates: [number, number][] = [];
  let index = 0;
  let lat = 0;
  let lon = 0;

  while (index < encoded.length) {
    // Decode latitude
    let shift = 0;
    let result = 0;
    let byte;

    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);

    const deltaLat = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
    lat += deltaLat;

    // Decode longitude
    shift = 0;
    result = 0;

    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);

    const deltaLon = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
    lon += deltaLon;

    // Store as [longitude, latitude] for GIS libraries
    coordinates.push([lon / factor, lat / factor]);
  }

  return coordinates;
}
