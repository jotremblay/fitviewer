/**
 * Utility functions for calculating summary statistics from FIT data
 */

import type {
  ParsedFitFile,
  FitRecord,
  FitSummary,
  TrackPoint,
  LapMarker,
  Sport,
} from '../types/fit';

/**
 * Calculate summary statistics from parsed FIT data
 */
export function calculateSummary(data: ParsedFitFile): FitSummary {
  const session = data.sessions[0];
  const records = data.records;
  const laps = data.laps;

  // Get sport type
  const sport: Sport = session?.sport || 'generic';
  const subSport = session?.sub_sport;

  // Calculate time range
  const timestamps = records
    .map(r => r.timestamp.getTime())
    .filter(t => !isNaN(t));

  const startTime = timestamps.length > 0
    ? new Date(Math.min(...timestamps))
    : session?.start_time || new Date();

  const endTime = timestamps.length > 0
    ? new Date(Math.max(...timestamps))
    : session?.timestamp || new Date();

  // Duration
  const duration = session?.total_elapsed_time || (endTime.getTime() - startTime.getTime()) / 1000;
  const movingTime = session?.total_timer_time || duration;

  // Distance
  const distance = session?.total_distance || getMaxDistance(records);

  // Elevation
  const elevations = records
    .map(r => r.enhanced_altitude ?? r.altitude)
    .filter((e): e is number => e !== undefined);

  const { gain: elevationGain, loss: elevationLoss } = calculateElevationChange(elevations);
  const minElevation = elevations.length > 0 ? Math.min(...elevations) : undefined;
  const maxElevation = elevations.length > 0 ? Math.max(...elevations) : undefined;

  // Speed
  const avgSpeed = session?.avg_speed ?? calculateAverage(records, r => r.enhanced_speed ?? r.speed);
  const maxSpeed = session?.max_speed ?? calculateMax(records, r => r.enhanced_speed ?? r.speed);

  // Heart Rate
  const avgHeartRate = session?.avg_heart_rate ?? calculateAverage(records, r => r.heart_rate);
  const maxHeartRate = session?.max_heart_rate ?? calculateMax(records, r => r.heart_rate);
  const minHeartRate = calculateMin(records, r => r.heart_rate);

  // Cadence
  const avgCadence = session?.avg_cadence ?? calculateAverage(records, r => r.cadence);
  const maxCadence = session?.max_cadence ?? calculateMax(records, r => r.cadence);

  // Power
  const avgPower = session?.avg_power ?? calculateAverage(records, r => r.power);
  const maxPower = session?.max_power ?? calculateMax(records, r => r.power);
  const normalizedPower = session?.normalized_power;
  const trainingStressScore = session?.training_stress_score;
  const intensityFactor = session?.intensity_factor;

  // Calories
  const totalCalories = session?.total_calories ?? getMaxCalories(records);

  // Temperature
  const avgTemperature = session?.avg_temperature ?? calculateAverage(records, r => r.temperature);
  const maxTemperature = session?.max_temperature ?? calculateMax(records, r => r.temperature);
  const minTemperature = session?.min_temperature ?? calculateMin(records, r => r.temperature);

  return {
    sport,
    subSport,
    startTime,
    endTime,
    duration,
    movingTime,
    distance,
    elevationGain,
    elevationLoss,
    minElevation,
    maxElevation,
    avgSpeed,
    maxSpeed,
    avgHeartRate,
    maxHeartRate,
    minHeartRate,
    avgCadence,
    maxCadence,
    avgPower,
    maxPower,
    normalizedPower,
    trainingStressScore,
    intensityFactor,
    totalCalories,
    avgTemperature,
    maxTemperature,
    minTemperature,
    lapCount: laps.length,
    recordCount: records.length,
  };
}

/**
 * Extract GPS track points for map display
 */
export function extractTrackPoints(data: ParsedFitFile): TrackPoint[] {
  return data.records
    .filter(r => r.position_lat !== undefined && r.position_long !== undefined)
    .map(r => ({
      lat: r.position_lat!,
      lng: r.position_long!,
      elevation: r.enhanced_altitude ?? r.altitude,
      timestamp: r.timestamp,
      heartRate: r.heart_rate,
      speed: r.enhanced_speed ?? r.speed,
      power: r.power,
      cadence: r.cadence,
    }));
}

/**
 * Extract lap markers for visualization
 */
export function extractLapMarkers(data: ParsedFitFile): LapMarker[] {
  const records = data.records;

  return data.laps.map((lap, index) => {
    // Find the record index closest to this lap's end time
    const lapEndTime = lap.timestamp.getTime();
    let closestIndex = 0;
    let closestDiff = Infinity;

    for (let i = 0; i < records.length; i++) {
      const diff = Math.abs(records[i].timestamp.getTime() - lapEndTime);
      if (diff < closestDiff) {
        closestDiff = diff;
        closestIndex = i;
      }
    }

    // Calculate cumulative distance up to this lap
    const cumulativeDistance = data.laps
      .slice(0, index + 1)
      .reduce((sum, l) => sum + l.total_distance, 0);

    // Calculate cumulative duration
    const cumulativeDuration = data.laps
      .slice(0, index + 1)
      .reduce((sum, l) => sum + l.total_timer_time, 0);

    return {
      index: index + 1,
      timestamp: lap.timestamp,
      recordIndex: closestIndex,
      distance: cumulativeDistance,
      duration: cumulativeDuration,
    };
  });
}

/**
 * Calculate average of a numeric field
 */
function calculateAverage<T>(
  items: T[],
  getter: (item: T) => number | undefined
): number | undefined {
  const values = items
    .map(getter)
    .filter((v): v is number => v !== undefined);

  if (values.length === 0) {return undefined;}
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

/**
 * Calculate maximum of a numeric field
 */
function calculateMax<T>(
  items: T[],
  getter: (item: T) => number | undefined
): number | undefined {
  const values = items
    .map(getter)
    .filter((v): v is number => v !== undefined);

  if (values.length === 0) {return undefined;}
  return Math.max(...values);
}

/**
 * Calculate minimum of a numeric field
 */
function calculateMin<T>(
  items: T[],
  getter: (item: T) => number | undefined
): number | undefined {
  const values = items
    .map(getter)
    .filter((v): v is number => v !== undefined);

  if (values.length === 0) {return undefined;}
  return Math.min(...values);
}

/**
 * Get maximum distance (cumulative)
 */
function getMaxDistance(records: FitRecord[]): number {
  const distances = records
    .map(r => r.distance)
    .filter((d): d is number => d !== undefined);

  return distances.length > 0 ? Math.max(...distances) : 0;
}

/**
 * Get maximum calories (cumulative)
 */
function getMaxCalories(records: FitRecord[]): number | undefined {
  const calories = records
    .map(r => r.calories)
    .filter((c): c is number => c !== undefined);

  return calories.length > 0 ? Math.max(...calories) : undefined;
}

/**
 * Calculate elevation gain and loss from elevation array
 */
function calculateElevationChange(elevations: number[]): { gain: number; loss: number } {
  if (elevations.length < 2) {
    return { gain: 0, loss: 0 };
  }

  let gain = 0;
  let loss = 0;

  // Use a threshold to filter out GPS noise (2 meters)
  const threshold = 2;

  for (let i = 1; i < elevations.length; i++) {
    const diff = elevations[i] - elevations[i - 1];
    if (Math.abs(diff) > threshold) {
      if (diff > 0) {
        gain += diff;
      } else {
        loss += Math.abs(diff);
      }
    }
  }

  return { gain, loss };
}
