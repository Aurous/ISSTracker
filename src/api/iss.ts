import { getJson } from './http';

// 25544 is the ISS's NORAD catalog number.
const ISS_URL = 'https://api.wheretheiss.at/v1/satellites/25544';

export interface IssPosition {
  latitude: number;
  longitude: number;
  /** Kilometres above the surface. */
  altitude: number;
  /** Kilometres per hour. */
  velocity: number;
  /** Unix time in seconds. */
  timestamp: number;
}

export async function fetchIssPosition(signal: AbortSignal): Promise<IssPosition> {
  const data = await getJson<IssPosition>(ISS_URL, signal);
  if (!Number.isFinite(data.latitude) || !Number.isFinite(data.longitude)) {
    throw new Error('The ISS position response was not in the expected format');
  }
  return data;
}

/**
 * Place a coordinate on an equirectangular map, as percentages of its size.
 * Percentages keep the marker in place when the map is resized.
 */
export function toMapPercent({ latitude, longitude }: Pick<IssPosition, 'latitude' | 'longitude'>) {
  return {
    left: ((longitude + 180) / 360) * 100,
    top: ((90 - latitude) / 180) * 100,
  };
}
