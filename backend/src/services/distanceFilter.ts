/**
 * Smart Distance Filtering Engine for Petrol Reimbursement Precision
 * Prevents GPS drift, high-accuracy noise, and mock/teleportation jumps from corrupting distance calculations.
 */

export interface RawGPSPoint {
  latitude: number;
  longitude: number;
  accuracy: number; // in meters
  speed: number;    // in m/s
  timestamp: Date | string;
  isMocked?: boolean;
}

export interface FilterResult {
  validPoints: RawGPSPoint[];
  rejectedPointsCount: number;
  totalDistanceKm: number;
  driftPointsCount: number;
  teleportationCount: number;
}

/**
 * Calculates Haversine distance in meters between two lat/lng pairs
 */
export function calculateHaversineDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Earth radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Filters a stream of raw GPS points for a work session
 */
export function filterGPSPointsAndCalculateDistance(points: RawGPSPoint[]): FilterResult {
  if (!points || points.length < 2) {
    return {
      validPoints: points || [],
      rejectedPointsCount: 0,
      totalDistanceKm: 0,
      driftPointsCount: 0,
      teleportationCount: 0,
    };
  }

  const validPoints: RawGPSPoint[] = [];
  let rejectedPointsCount = 0;
  let driftPointsCount = 0;
  let teleportationCount = 0;
  let accumulatedMeters = 0;

  // Max accuracy radius allowed for petrol distance (e.g. 35 meters)
  const MAX_ACCURACY_METERS = 35.0;
  // Min distance to count as real movement (e.g. 15 meters) to eliminate stationary jitter
  const MIN_STATIONARY_DRIFT_METERS = 15.0;
  // Max physical speed (150 km/h = 41.67 m/s)
  const MAX_PHYSICAL_SPEED_MPS = 41.67;

  for (let i = 0; i < points.length; i++) {
    const pt = points[i];

    // Rule 1: Reject mock location or bad accuracy
    if (pt.isMocked || pt.accuracy > MAX_ACCURACY_METERS) {
      rejectedPointsCount++;
      continue;
    }

    if (validPoints.length === 0) {
      validPoints.push(pt);
      continue;
    }

    const prevPt = validPoints[validPoints.length - 1];
    const distMeters = calculateHaversineDistanceMeters(
      prevPt.latitude,
      prevPt.longitude,
      pt.latitude,
      pt.longitude
    );

    const prevTime = new Date(prevPt.timestamp).getTime();
    const currTime = new Date(pt.timestamp).getTime();
    const timeDeltaSeconds = Math.max(0.1, (currTime - prevTime) / 1000);

    const calculatedSpeedMps = distMeters / timeDeltaSeconds;

    // Rule 2: Reject Teleportation Jumps (> 150 km/h)
    if (calculatedSpeedMps > MAX_PHYSICAL_SPEED_MPS && distMeters > 500) {
      teleportationCount++;
      rejectedPointsCount++;
      continue; // Skip impossible jump
    }

    // Rule 3: Reject Stationary GPS Drift
    // If movement is small (< 15 meters) and speed is very low (< 1 m/s), consider it stationary jitter
    if (distMeters < MIN_STATIONARY_DRIFT_METERS && (pt.speed < 1.0 || calculatedSpeedMps < 1.0)) {
      driftPointsCount++;
      continue; // Skip accumulating jitter
    }

    // Point is valid!
    accumulatedMeters += distMeters;
    validPoints.push(pt);
  }

  return {
    validPoints,
    rejectedPointsCount,
    totalDistanceKm: Number((accumulatedMeters / 1000).toFixed(2)),
    driftPointsCount,
    teleportationCount,
  };
}
