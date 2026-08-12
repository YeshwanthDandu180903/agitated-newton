export interface TelemetryCheckInput {
  salespersonId: string;
  isMocked?: boolean;
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: Date;
  lastKnownTimestamp?: Date;
  lastKnownLat?: number;
  lastKnownLng?: number;
}

export interface AntiCheatFlag {
  eventType: 'MOCK_LOCATION' | 'LOCATION_DISABLED' | 'TRACKING_GAP' | 'TELEPORTATION_JUMP' | 'DUPLICATE_VISIT';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  details: string;
}

/**
 * Anti-Cheat Audit Engine
 * Flags suspicious activity for human admin review without automated punishment.
 */
export function evaluateTelemetryForAntiCheatFlags(input: TelemetryCheckInput): AntiCheatFlag[] {
  const flags: AntiCheatFlag[] = [];

  // Flag 1: GPS Spoofing / Mock Location
  if (input.isMocked) {
    flags.push({
      eventType: 'MOCK_LOCATION',
      severity: 'HIGH',
      details: `⚠️ Possible mock location software detected on salesperson's device.`,
    });
  }

  // Flag 2: Tracking Gap / Telemetry Silence (> 15 minutes during active session)
  if (input.lastKnownTimestamp) {
    const elapsedMinutes = (new Date(input.timestamp).getTime() - new Date(input.lastKnownTimestamp).getTime()) / (1000 * 60);
    if (elapsedMinutes > 15) {
      flags.push({
        eventType: 'TRACKING_GAP',
        severity: 'MEDIUM',
        details: `⚠️ No location telemetry recorded for ${Math.round(elapsedMinutes)} minutes between pings.`,
      });
    }
  }

  // Flag 3: Teleportation / Impossible Speed
  if (input.lastKnownLat && input.lastKnownLng && input.lastKnownTimestamp) {
    const R = 6371; // km
    const dLat = ((input.latitude - input.lastKnownLat) * Math.PI) / 180;
    const dLon = ((input.longitude - input.lastKnownLng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((input.lastKnownLat * Math.PI) / 180) *
        Math.cos((input.latitude * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distanceKm = R * c;

    const timeHours = Math.max(0.0001, (new Date(input.timestamp).getTime() - new Date(input.lastKnownTimestamp).getTime()) / (1000 * 3600));
    const speedKmh = distanceKm / timeHours;

    if (speedKmh > 160 && distanceKm > 5) {
      flags.push({
        eventType: 'TELEPORTATION_JUMP',
        severity: 'CRITICAL',
        details: `⚠️ Impossible spatial jump detected: ${distanceKm.toFixed(1)} km covered at ${Math.round(speedKmh)} km/h.`,
      });
    }
  }

  return flags;
}
