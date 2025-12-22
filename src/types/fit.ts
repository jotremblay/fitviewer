/**
 * Core FIT file data structures
 * Based on Garmin FIT SDK Profile
 */

/**
 * A single data point recorded during the activity
 * Typically captured at 1Hz (once per second)
 */
export interface FitRecord {
  timestamp: Date;
  position_lat?: number;        // Degrees (semicircles converted)
  position_long?: number;       // Degrees (semicircles converted)
  altitude?: number;            // Meters
  enhanced_altitude?: number;   // Meters (higher precision)
  heart_rate?: number;          // Beats per minute
  cadence?: number;             // Revolutions per minute
  speed?: number;               // m/s
  enhanced_speed?: number;      // m/s (higher precision)
  power?: number;               // Watts
  temperature?: number;         // Celsius
  distance?: number;            // Cumulative meters
  grade?: number;               // Percentage (slope)
  calories?: number;            // Cumulative kcal
  left_right_balance?: number;  // Percentage (cycling)
  gps_accuracy?: number;        // Meters (GPS error)
  vertical_speed?: number;      // m/s (climb rate)
}

/**
 * A lap segment within the activity
 * Created manually (lap button) or automatically (distance/time)
 */
export interface FitLap {
  timestamp: Date;
  start_time: Date;
  start_position_lat?: number;
  start_position_long?: number;
  end_position_lat?: number;
  end_position_long?: number;
  total_elapsed_time: number;   // Seconds (including pauses)
  total_timer_time: number;     // Seconds (moving time)
  total_distance: number;       // Meters
  total_calories?: number;      // kcal
  avg_speed?: number;           // m/s
  max_speed?: number;           // m/s
  avg_heart_rate?: number;      // BPM
  max_heart_rate?: number;      // BPM
  avg_cadence?: number;         // RPM
  max_cadence?: number;         // RPM
  avg_power?: number;           // Watts
  max_power?: number;           // Watts
  normalized_power?: number;    // Watts (cycling)
  total_ascent?: number;        // Meters
  total_descent?: number;       // Meters
  lap_trigger?: string;         // 'manual', 'distance', 'time'
  event?: string;
  event_type?: string;
}

/**
 * Session represents the overall activity
 * A FIT file can have multiple sessions (multisport)
 */
export interface FitSession {
  timestamp: Date;
  start_time: Date;
  sport: Sport;
  sub_sport?: SubSport;
  total_elapsed_time: number;   // Seconds
  total_timer_time: number;     // Seconds
  total_distance: number;       // Meters
  total_calories?: number;      // kcal
  avg_speed?: number;           // m/s
  max_speed?: number;           // m/s
  avg_heart_rate?: number;      // BPM
  max_heart_rate?: number;      // BPM
  avg_cadence?: number;         // RPM
  max_cadence?: number;         // RPM
  avg_power?: number;           // Watts
  max_power?: number;           // Watts
  normalized_power?: number;    // Watts (cycling)
  training_stress_score?: number; // TSS (cycling)
  intensity_factor?: number;    // IF (cycling)
  total_ascent?: number;        // Meters
  total_descent?: number;       // Meters
  avg_temperature?: number;     // Celsius
  max_temperature?: number;     // Celsius
  min_temperature?: number;     // Celsius
  nec_lat?: number;             // Bounding box - northeast corner
  nec_long?: number;
  swc_lat?: number;             // Bounding box - southwest corner
  swc_long?: number;
}

/**
 * Activity is the top-level container
 */
export interface FitActivity {
  timestamp: Date;
  total_timer_time: number;     // Seconds
  num_sessions: number;
  type: ActivityType;
  event?: string;
  event_type?: string;
  local_timestamp?: Date;
}

/**
 * File identification information
 */
export interface FitFileId {
  type: string;
  manufacturer: string;
  product: number;
  serial_number?: number;
  time_created?: Date;
  product_name?: string;
}

/**
 * Device information (watch, sensors, etc.)
 */
export interface FitDeviceInfo {
  timestamp?: Date;
  device_index?: number;
  device_type?: string;
  manufacturer?: string;
  product?: number;
  serial_number?: number;
  software_version?: number;
  hardware_version?: number;
  battery_status?: string;
  battery_voltage?: number;
  ant_device_number?: number;
  ant_transmission_type?: number;
}

/**
 * Events during the activity (start, stop, etc.)
 */
export interface FitEvent {
  timestamp: Date;
  event: string;
  event_type: string;
  data?: number;
  data16?: number;
}

/**
 * Heart rate variability data
 */
export interface FitHrv {
  time: number[];
}

/**
 * Complete parsed FIT file
 */
export interface ParsedFitFile {
  file_id: FitFileId;
  activity?: FitActivity;
  sessions: FitSession[];
  laps: FitLap[];
  records: FitRecord[];
  device_info?: FitDeviceInfo[];
  events?: FitEvent[];
  hrv?: FitHrv[];
}

/**
 * Summary statistics derived from FIT data
 * Used for display in the dashboard
 */
export interface FitSummary {
  sport: Sport;
  subSport?: SubSport;
  startTime: Date;
  endTime: Date;
  duration: number;           // Seconds (elapsed)
  movingTime: number;         // Seconds (timer)
  distance: number;           // Meters

  // Elevation
  elevationGain: number;      // Meters
  elevationLoss: number;      // Meters
  minElevation?: number;      // Meters
  maxElevation?: number;      // Meters

  // Speed
  avgSpeed?: number;          // m/s
  maxSpeed?: number;          // m/s

  // Heart Rate
  avgHeartRate?: number;      // BPM
  maxHeartRate?: number;      // BPM
  minHeartRate?: number;      // BPM

  // Cadence
  avgCadence?: number;        // RPM
  maxCadence?: number;        // RPM

  // Power (cycling)
  avgPower?: number;          // Watts
  maxPower?: number;          // Watts
  normalizedPower?: number;   // Watts
  trainingStressScore?: number;
  intensityFactor?: number;

  // Calories
  totalCalories?: number;     // kcal

  // Temperature
  avgTemperature?: number;    // Celsius
  maxTemperature?: number;    // Celsius
  minTemperature?: number;    // Celsius

  // Counts
  lapCount: number;
  recordCount: number;
}

/**
 * GPS track point for map display
 */
export interface TrackPoint {
  lat: number;
  lng: number;
  elevation?: number;
  timestamp: Date;
  heartRate?: number;
  speed?: number;
  power?: number;
  cadence?: number;
}

/**
 * Lap marker for visualization
 */
export interface LapMarker {
  index: number;
  timestamp: Date;
  recordIndex: number;
  distance: number;
  duration: number;
}

/**
 * Sport types from FIT SDK
 */
export type Sport =
  | 'running'
  | 'cycling'
  | 'swimming'
  | 'hiking'
  | 'walking'
  | 'fitness_equipment'
  | 'multisport'
  | 'rowing'
  | 'cross_country_skiing'
  | 'alpine_skiing'
  | 'snowboarding'
  | 'paddling'
  | 'e_biking'
  | 'generic'
  | string;

/**
 * Sub-sport types from FIT SDK
 */
export type SubSport =
  | 'road'
  | 'mountain'
  | 'track'
  | 'trail'
  | 'indoor_cycling'
  | 'indoor_running'
  | 'treadmill'
  | 'virtual_activity'
  | 'gravel_cycling'
  | 'open_water'
  | 'lap_swimming'
  | 'generic'
  | string;

/**
 * Activity type
 */
export type ActivityType =
  | 'manual'
  | 'auto_multi_sport'
  | string;
