import { calculateHaversineDistanceMeters } from './distanceFilter';

export interface GarageCheckInput {
  ownerPhone?: string;
  garageName?: string;
  latitude: number;
  longitude: number;
  salespersonId: string;
}

export interface ProximityDuplicateResult {
  hasDuplicateToday: boolean;
  message?: string;
  previousVisit?: {
    salespersonName: string;
    visitTime: string;
    garageName: string;
    ownerPhone: string;
  };
}

/**
 * Checks for multi-signal same-garage visits on the current date
 */
export async function checkSameGarageDuplicate(
  input: GarageCheckInput,
  existingVisitsToday: Array<{
    id: string;
    salespersonId: string;
    salespersonName: string;
    garageName: string;
    ownerPhone: string;
    latitude: number;
    longitude: number;
    checkInTime: Date;
  }>
): Promise<ProximityDuplicateResult> {
  const PROXIMITY_THRESHOLD_METERS = 100.0;

  for (const visit of existingVisitsToday) {
    // Exclude visits by the same salesperson if checking self
    if (visit.salespersonId === input.salespersonId) continue;

    let isMatch = false;

    // Signal 1: Matching Owner Phone Number
    if (
      input.ownerPhone &&
      visit.ownerPhone &&
      input.ownerPhone.trim() === visit.ownerPhone.trim()
    ) {
      isMatch = true;
    }

    // Signal 2: GPS Proximity (< 100m)
    if (!isMatch) {
      const dist = calculateHaversineDistanceMeters(
        input.latitude,
        input.longitude,
        visit.latitude,
        visit.longitude
      );
      if (dist <= PROXIMITY_THRESHOLD_METERS) {
        isMatch = true;
      }
    }

    // Signal 3: Matching Garage Name case-insensitive
    if (
      !isMatch &&
      input.garageName &&
      visit.garageName &&
      input.garageName.toLowerCase().trim() === visit.garageName.toLowerCase().trim()
    ) {
      isMatch = true;
    }

    if (isMatch) {
      const formattedTime = new Date(visit.checkInTime).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });

      return {
        hasDuplicateToday: true,
        message: `⚠️ Another salesperson visited this garage today. ${visit.salespersonName} visited at ${formattedTime}. You can still record your visit.`,
        previousVisit: {
          salespersonName: visit.salespersonName,
          visitTime: formattedTime,
          garageName: visit.garageName,
          ownerPhone: visit.ownerPhone,
        },
      };
    }
  }

  return {
    hasDuplicateToday: false,
  };
}
