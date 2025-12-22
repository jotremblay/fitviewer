/**
 * FIT file parser wrapper
 * Provides typed interface for fit-file-parser library
 */

// fit-file-parser is a CommonJS module without TypeScript definitions
// eslint-disable-next-line @typescript-eslint/no-var-requires, @typescript-eslint/no-require-imports
const FitParser = require('fit-file-parser').default;
import type { ParsedFitFile, FitRecord } from '../types/fit';

/**
 * Parser options
 */
interface FitParserOptions {
  mode: 'cascade' | 'list' | 'both';
  speedUnit: 'm/s' | 'km/h' | 'mph';
  lengthUnit: 'm' | 'km' | 'mi';
  temperatureUnit: 'celsius' | 'kelvin' | 'fahrenheit';
  elapsedRecordField: boolean;
  force: boolean;
}

const defaultOptions: FitParserOptions = {
  mode: 'list',              // Flat structure for easier processing
  speedUnit: 'm/s',          // Keep raw units, convert in UI
  lengthUnit: 'm',
  temperatureUnit: 'celsius',
  elapsedRecordField: true,  // Add elapsed time to records
  force: true,               // Continue on parse errors
};

/**
 * Parse a FIT file buffer into typed structures
 * @param buffer - Binary FIT file data
 * @param options - Parser options (optional)
 * @returns Parsed FIT file with typed data
 */
export async function parseFitFile(
  buffer: Buffer,
  options: Partial<FitParserOptions> = {}
): Promise<ParsedFitFile> {
  const parser = new FitParser({
    ...defaultOptions,
    ...options,
  });

  return new Promise((resolve, reject) => {
    parser.parse(buffer, (error: Error | null, data: RawFitData) => {
      if (error) {
        reject(new Error(`Failed to parse FIT file: ${error.message}`));
        return;
      }

      try {
        const parsed = transformFitData(data);
        resolve(parsed);
      } catch (transformError) {
        reject(new Error(`Failed to transform FIT data: ${transformError}`));
      }
    });
  });
}

/**
 * Raw data structure from fit-file-parser
 */
interface RawFitData {
  file_id?: RawFileId;
  activity?: RawActivity;
  sessions?: RawSession[];
  laps?: RawLap[];
  records?: RawRecord[];
  device_info?: RawDeviceInfo[];
  events?: RawEvent[];
  hrv?: RawHrv[];
}

interface RawFileId {
  type?: string;
  manufacturer?: string;
  product?: number;
  serial_number?: number;
  time_created?: string | Date;
  product_name?: string;
}

interface RawActivity {
  timestamp?: string | Date;
  total_timer_time?: number;
  num_sessions?: number;
  type?: string;
  event?: string;
  event_type?: string;
  local_timestamp?: string | Date;
}

interface RawSession {
  timestamp?: string | Date;
  start_time?: string | Date;
  sport?: string;
  sub_sport?: string;
  total_elapsed_time?: number;
  total_timer_time?: number;
  total_distance?: number;
  total_calories?: number;
  avg_speed?: number;
  max_speed?: number;
  avg_heart_rate?: number;
  max_heart_rate?: number;
  avg_cadence?: number;
  max_cadence?: number;
  avg_power?: number;
  max_power?: number;
  normalized_power?: number;
  training_stress_score?: number;
  intensity_factor?: number;
  total_ascent?: number;
  total_descent?: number;
  avg_temperature?: number;
  max_temperature?: number;
  min_temperature?: number;
  nec_lat?: number;
  nec_long?: number;
  swc_lat?: number;
  swc_long?: number;
}

interface RawLap {
  timestamp?: string | Date;
  start_time?: string | Date;
  start_position_lat?: number;
  start_position_long?: number;
  end_position_lat?: number;
  end_position_long?: number;
  total_elapsed_time?: number;
  total_timer_time?: number;
  total_distance?: number;
  total_calories?: number;
  avg_speed?: number;
  max_speed?: number;
  avg_heart_rate?: number;
  max_heart_rate?: number;
  avg_cadence?: number;
  max_cadence?: number;
  avg_power?: number;
  max_power?: number;
  normalized_power?: number;
  total_ascent?: number;
  total_descent?: number;
  lap_trigger?: string;
  event?: string;
  event_type?: string;
}

interface RawRecord {
  timestamp?: string | Date;
  position_lat?: number;
  position_long?: number;
  altitude?: number;
  enhanced_altitude?: number;
  heart_rate?: number;
  cadence?: number;
  speed?: number;
  enhanced_speed?: number;
  power?: number;
  temperature?: number;
  distance?: number;
  grade?: number;
  calories?: number;
  left_right_balance?: number;
  gps_accuracy?: number;
  vertical_speed?: number;
}

interface RawDeviceInfo {
  timestamp?: string | Date;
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

interface RawEvent {
  timestamp?: string | Date;
  event?: string;
  event_type?: string;
  data?: number;
  data16?: number;
}

interface RawHrv {
  time?: number[];
}

/**
 * Transform raw parser output to typed structure
 */
function transformFitData(rawData: RawFitData): ParsedFitFile {
  return {
    file_id: transformFileId(rawData.file_id),
    activity: rawData.activity ? transformActivity(rawData.activity) : undefined,
    sessions: (rawData.sessions || []).map(transformSession),
    laps: (rawData.laps || []).map(transformLap),
    records: (rawData.records || []).map(transformRecord),
    device_info: rawData.device_info?.map(transformDeviceInfo),
    events: rawData.events?.map(transformEvent),
    hrv: rawData.hrv?.map(transformHrv),
  };
}

function transformFileId(raw?: RawFileId) {
  return {
    type: raw?.type || 'unknown',
    manufacturer: raw?.manufacturer || 'unknown',
    product: raw?.product || 0,
    serial_number: raw?.serial_number,
    time_created: raw?.time_created ? new Date(raw.time_created) : undefined,
    product_name: raw?.product_name,
  };
}

function transformActivity(raw: RawActivity) {
  return {
    timestamp: new Date(raw.timestamp || Date.now()),
    total_timer_time: raw.total_timer_time || 0,
    num_sessions: raw.num_sessions || 1,
    type: raw.type || 'manual',
    event: raw.event,
    event_type: raw.event_type,
    local_timestamp: raw.local_timestamp ? new Date(raw.local_timestamp) : undefined,
  };
}

function transformSession(raw: RawSession): FitSession {
  return {
    timestamp: new Date(raw.timestamp || Date.now()),
    start_time: new Date(raw.start_time || Date.now()),
    sport: raw.sport || 'generic',
    sub_sport: raw.sub_sport,
    total_elapsed_time: raw.total_elapsed_time || 0,
    total_timer_time: raw.total_timer_time || 0,
    total_distance: raw.total_distance || 0,
    total_calories: raw.total_calories,
    avg_speed: raw.avg_speed,
    max_speed: raw.max_speed,
    avg_heart_rate: raw.avg_heart_rate,
    max_heart_rate: raw.max_heart_rate,
    avg_cadence: raw.avg_cadence,
    max_cadence: raw.max_cadence,
    avg_power: raw.avg_power,
    max_power: raw.max_power,
    normalized_power: raw.normalized_power,
    training_stress_score: raw.training_stress_score,
    intensity_factor: raw.intensity_factor,
    total_ascent: raw.total_ascent,
    total_descent: raw.total_descent,
    avg_temperature: raw.avg_temperature,
    max_temperature: raw.max_temperature,
    min_temperature: raw.min_temperature,
    nec_lat: raw.nec_lat,
    nec_long: raw.nec_long,
    swc_lat: raw.swc_lat,
    swc_long: raw.swc_long,
  };
}

function transformLap(raw: RawLap): FitLap {
  return {
    timestamp: new Date(raw.timestamp || Date.now()),
    start_time: new Date(raw.start_time || Date.now()),
    start_position_lat: raw.start_position_lat,
    start_position_long: raw.start_position_long,
    end_position_lat: raw.end_position_lat,
    end_position_long: raw.end_position_long,
    total_elapsed_time: raw.total_elapsed_time || 0,
    total_timer_time: raw.total_timer_time || 0,
    total_distance: raw.total_distance || 0,
    total_calories: raw.total_calories,
    avg_speed: raw.avg_speed,
    max_speed: raw.max_speed,
    avg_heart_rate: raw.avg_heart_rate,
    max_heart_rate: raw.max_heart_rate,
    avg_cadence: raw.avg_cadence,
    max_cadence: raw.max_cadence,
    avg_power: raw.avg_power,
    max_power: raw.max_power,
    normalized_power: raw.normalized_power,
    total_ascent: raw.total_ascent,
    total_descent: raw.total_descent,
    lap_trigger: raw.lap_trigger,
    event: raw.event,
    event_type: raw.event_type,
  };
}

function transformRecord(raw: RawRecord): FitRecord {
  return {
    timestamp: new Date(raw.timestamp || Date.now()),
    position_lat: raw.position_lat,
    position_long: raw.position_long,
    altitude: raw.altitude,
    enhanced_altitude: raw.enhanced_altitude,
    heart_rate: raw.heart_rate,
    cadence: raw.cadence,
    speed: raw.speed,
    enhanced_speed: raw.enhanced_speed,
    power: raw.power,
    temperature: raw.temperature,
    distance: raw.distance,
    grade: raw.grade,
    calories: raw.calories,
    left_right_balance: raw.left_right_balance,
    gps_accuracy: raw.gps_accuracy,
    vertical_speed: raw.vertical_speed,
  };
}

function transformDeviceInfo(raw: RawDeviceInfo) {
  return {
    timestamp: raw.timestamp ? new Date(raw.timestamp) : undefined,
    device_index: raw.device_index,
    device_type: raw.device_type,
    manufacturer: raw.manufacturer,
    product: raw.product,
    serial_number: raw.serial_number,
    software_version: raw.software_version,
    hardware_version: raw.hardware_version,
    battery_status: raw.battery_status,
    battery_voltage: raw.battery_voltage,
    ant_device_number: raw.ant_device_number,
    ant_transmission_type: raw.ant_transmission_type,
  };
}

function transformEvent(raw: RawEvent) {
  return {
    timestamp: new Date(raw.timestamp || Date.now()),
    event: raw.event || '',
    event_type: raw.event_type || '',
    data: raw.data,
    data16: raw.data16,
  };
}

function transformHrv(raw: RawHrv) {
  return {
    time: raw.time || [],
  };
}
