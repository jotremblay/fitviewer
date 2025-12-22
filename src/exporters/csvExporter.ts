/**
 * CSV Exporter
 * Exports FIT records to a flat CSV table
 */

import type { ParsedFitFile } from '../types/fit';

/**
 * Export FIT data to CSV format
 */
export function exportToCsv(data: ParsedFitFile): string {
  const headers = [
    'timestamp',
    'latitude',
    'longitude',
    'altitude',
    'heart_rate',
    'speed',
    'cadence',
    'power',
    'temperature',
    'distance',
    'grade',
    'calories',
  ];

  const rows = data.records.map(record => {
    const values = [
      record.timestamp.toISOString(),
      record.position_lat ?? '',
      record.position_long ?? '',
      record.enhanced_altitude ?? record.altitude ?? '',
      record.heart_rate ?? '',
      record.enhanced_speed ?? record.speed ?? '',
      record.cadence ?? '',
      record.power ?? '',
      record.temperature ?? '',
      record.distance ?? '',
      record.grade ?? '',
      record.calories ?? '',
    ];

    return values.map(v => escapeCsvValue(String(v))).join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

/**
 * Escape a CSV value if it contains special characters
 */
function escapeCsvValue(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
