import { describe, it, expect } from 'vitest';
import { exportToCsv } from '../../src/exporters/csvExporter';
import { exportToJson } from '../../src/exporters/jsonExporter';
import type { ParsedFitFile } from '../../src/types/fit';

// Mock FIT data for testing
const mockFitData: ParsedFitFile = {
  file_id: {
    type: 'activity',
    manufacturer: 'garmin',
    product: 3943,
    serial_number: 12345,
    time_created: new Date('2024-01-15T10:00:00Z'),
    product_name: 'Edge 540',
  },
  sessions: [
    {
      timestamp: new Date('2024-01-15T11:00:00Z'),
      start_time: new Date('2024-01-15T10:00:00Z'),
      sport: 'cycling',
      total_elapsed_time: 3600,
      total_timer_time: 3540,
      total_distance: 30000,
      total_calories: 800,
      avg_speed: 8.33,
      max_speed: 12.5,
      avg_heart_rate: 145,
      max_heart_rate: 175,
      total_ascent: 500,
      total_descent: 480,
    },
  ],
  laps: [
    {
      timestamp: new Date('2024-01-15T10:30:00Z'),
      start_time: new Date('2024-01-15T10:00:00Z'),
      total_elapsed_time: 1800,
      total_timer_time: 1770,
      total_distance: 15000,
    },
  ],
  records: [
    {
      timestamp: new Date('2024-01-15T10:00:00Z'),
      position_lat: 45.5,
      position_long: -73.6,
      altitude: 100,
      heart_rate: 120,
      speed: 5.0,
      distance: 0,
    },
    {
      timestamp: new Date('2024-01-15T10:01:00Z'),
      position_lat: 45.501,
      position_long: -73.601,
      altitude: 105,
      heart_rate: 130,
      speed: 8.0,
      distance: 500,
    },
    {
      timestamp: new Date('2024-01-15T10:02:00Z'),
      position_lat: 45.502,
      position_long: -73.602,
      altitude: 110,
      heart_rate: 140,
      speed: 10.0,
      distance: 1000,
    },
  ],
};

describe('CSV Exporter', () => {
  it('exports records to CSV format', () => {
    const csv = exportToCsv(mockFitData);

    // Check header row (uses 'latitude'/'longitude' not 'position_lat'/'position_long')
    expect(csv).toContain('timestamp');
    expect(csv).toContain('latitude');
    expect(csv).toContain('longitude');
    expect(csv).toContain('altitude');
    expect(csv).toContain('heart_rate');
    expect(csv).toContain('speed');

    // Check data rows exist
    const lines = csv.split('\n').filter(line => line.trim());
    expect(lines.length).toBe(4); // header + 3 records

    // Check first data row contains expected values
    expect(csv).toContain('45.5');
    expect(csv).toContain('-73.6');
    expect(csv).toContain('120');
  });
});

describe('JSON Exporter', () => {
  it('exports full data to JSON format', () => {
    const json = exportToJson(mockFitData);
    const parsed = JSON.parse(json);

    // Check structure (uses camelCase: fileId, deviceInfo)
    expect(parsed).toHaveProperty('fileId');
    expect(parsed).toHaveProperty('sessions');
    expect(parsed).toHaveProperty('laps');
    expect(parsed).toHaveProperty('records');

    // Check data integrity
    expect(parsed.sessions).toHaveLength(1);
    expect(parsed.laps).toHaveLength(1);
    expect(parsed.records).toHaveLength(3);

    // Check specific values
    expect(parsed.fileId.manufacturer).toBe('garmin');
    expect(parsed.sessions[0].sport).toBe('cycling');
    expect(parsed.sessions[0].total_distance).toBe(30000);
  });

  it('produces valid JSON', () => {
    const json = exportToJson(mockFitData);
    expect(() => JSON.parse(json)).not.toThrow();
  });
});
