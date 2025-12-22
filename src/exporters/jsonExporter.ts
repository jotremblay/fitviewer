/**
 * JSON Exporter
 * Exports complete parsed FIT data as JSON
 */

import type { ParsedFitFile } from '../types/fit';

/**
 * Export FIT data to JSON format
 */
export function exportToJson(data: ParsedFitFile): string {
  // Create a serializable version of the data
  const output = {
    fileId: data.file_id,
    activity: data.activity,
    sessions: data.sessions,
    laps: data.laps,
    records: data.records,
    deviceInfo: data.device_info,
    events: data.events,
    hrv: data.hrv,
  };

  return JSON.stringify(output, dateReplacer, 2);
}

/**
 * JSON replacer function to handle Date objects
 */
function dateReplacer(_key: string, value: unknown): unknown {
  if (value instanceof Date) {
    return value.toISOString();
  }
  return value;
}
