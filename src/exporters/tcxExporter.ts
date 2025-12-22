/**
 * TCX (Training Center XML) Exporter
 * Exports FIT data to Garmin Training Center format with lap structure
 */

import type { ParsedFitFile, FitRecord, FitLap } from '../types/fit';

/**
 * Export FIT data to TCX format
 */
export function exportToTcx(data: ParsedFitFile): string {
  const session = data.sessions[0];
  const sport = mapSportToTcx(session?.sport || 'generic');
  const activityId = data.activity?.timestamp?.toISOString() || new Date().toISOString();

  const header = `<?xml version="1.0" encoding="UTF-8"?>
<TrainingCenterDatabase
  xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2 http://www.garmin.com/xmlschemas/TrainingCenterDatabasev2.xsd">
  <Activities>
    <Activity Sport="${sport}">
      <Id>${activityId}</Id>`;

  // Format laps with their trackpoints
  const lapsXml = formatLaps(data.laps, data.records);

  const footer = `
    </Activity>
  </Activities>
</TrainingCenterDatabase>`;

  return header + lapsXml + footer;
}

/**
 * Format all laps with their trackpoints
 */
function formatLaps(laps: FitLap[], allRecords: FitRecord[]): string {
  if (laps.length === 0) {
    // No laps - create a single lap from all records
    const firstRecord = allRecords[0];
    const lastRecord = allRecords[allRecords.length - 1];

    if (!firstRecord || !lastRecord) {
      return '';
    }

    return formatLap(
      {
        timestamp: lastRecord.timestamp,
        start_time: firstRecord.timestamp,
        total_elapsed_time: (lastRecord.timestamp.getTime() - firstRecord.timestamp.getTime()) / 1000,
        total_timer_time: (lastRecord.timestamp.getTime() - firstRecord.timestamp.getTime()) / 1000,
        total_distance: lastRecord.distance || 0,
        total_calories: lastRecord.calories,
      } as FitLap,
      allRecords
    );
  }

  return laps.map((lap) => {
    // Find records belonging to this lap based on timestamps
    const lapStart = lap.start_time.getTime();
    const lapEnd = lap.timestamp.getTime();

    const lapRecords = allRecords.filter(r => {
      const t = r.timestamp.getTime();
      return t >= lapStart && t <= lapEnd;
    });

    return formatLap(lap, lapRecords);
  }).join('');
}

/**
 * Format a single lap with its trackpoints
 */
function formatLap(lap: FitLap, records: FitRecord[]): string {
  const startTime = lap.start_time.toISOString();
  const trackpoints = records.map(formatTrackpoint).join('\n');

  // Build lap metrics
  const avgHr = lap.avg_heart_rate
    ? `        <AverageHeartRateBpm><Value>${Math.round(lap.avg_heart_rate)}</Value></AverageHeartRateBpm>`
    : '';
  const maxHr = lap.max_heart_rate
    ? `        <MaximumHeartRateBpm><Value>${Math.round(lap.max_heart_rate)}</Value></MaximumHeartRateBpm>`
    : '';

  return `
      <Lap StartTime="${startTime}">
        <TotalTimeSeconds>${lap.total_timer_time}</TotalTimeSeconds>
        <DistanceMeters>${lap.total_distance}</DistanceMeters>
        <Calories>${lap.total_calories || 0}</Calories>
${avgHr}
${maxHr}
        <Intensity>Active</Intensity>
        <TriggerMethod>${lap.lap_trigger || 'Manual'}</TriggerMethod>
        <Track>
${trackpoints}
        </Track>
      </Lap>`;
}

/**
 * Format a single trackpoint
 */
function formatTrackpoint(record: FitRecord): string {
  const time = record.timestamp.toISOString();

  // Position (optional)
  let position = '';
  if (record.position_lat !== undefined && record.position_long !== undefined) {
    position = `
            <Position>
              <LatitudeDegrees>${record.position_lat}</LatitudeDegrees>
              <LongitudeDegrees>${record.position_long}</LongitudeDegrees>
            </Position>`;
  }

  // Altitude
  const altitude = record.enhanced_altitude ?? record.altitude;
  const altitudeXml = altitude !== undefined
    ? `            <AltitudeMeters>${altitude}</AltitudeMeters>`
    : '';

  // Distance
  const distanceXml = record.distance !== undefined
    ? `            <DistanceMeters>${record.distance}</DistanceMeters>`
    : '';

  // Heart rate
  const hrXml = record.heart_rate !== undefined
    ? `            <HeartRateBpm><Value>${record.heart_rate}</Value></HeartRateBpm>`
    : '';

  // Cadence
  const cadenceXml = record.cadence !== undefined
    ? `            <Cadence>${record.cadence}</Cadence>`
    : '';

  return `          <Trackpoint>
            <Time>${time}</Time>${position}
${altitudeXml}
${distanceXml}
${hrXml}
${cadenceXml}
          </Trackpoint>`;
}

/**
 * Map FIT sport type to TCX sport
 */
function mapSportToTcx(sport: string): string {
  const sportMap: Record<string, string> = {
    running: 'Running',
    cycling: 'Biking',
    swimming: 'Other',
    hiking: 'Other',
    walking: 'Other',
  };
  return sportMap[sport.toLowerCase()] || 'Other';
}
