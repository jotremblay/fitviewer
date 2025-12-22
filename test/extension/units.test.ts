import { describe, it, expect } from 'vitest';
import {
  convertSpeed,
  convertDistance,
  convertElevation,
  convertTemperature,
  formatDuration,
  formatPace,
} from '../../src/utils/units';

describe('Unit Conversions', () => {
  describe('convertSpeed', () => {
    it('returns m/s unchanged', () => {
      expect(convertSpeed(10, 'm/s')).toBe(10);
    });

    it('converts m/s to km/h', () => {
      expect(convertSpeed(10, 'km/h')).toBeCloseTo(36, 1);
    });

    it('converts m/s to mph', () => {
      expect(convertSpeed(10, 'mph')).toBeCloseTo(22.37, 1);
    });
  });

  describe('convertDistance', () => {
    it('returns meters unchanged', () => {
      expect(convertDistance(1000, 'm')).toBe(1000);
    });

    it('converts meters to kilometers', () => {
      expect(convertDistance(1000, 'km')).toBe(1);
    });

    it('converts meters to miles', () => {
      expect(convertDistance(1609.344, 'mi')).toBeCloseTo(1, 4);
    });
  });

  describe('convertElevation', () => {
    it('returns meters unchanged', () => {
      expect(convertElevation(100, 'm')).toBe(100);
    });

    it('converts meters to feet', () => {
      expect(convertElevation(100, 'ft')).toBeCloseTo(328.08, 1);
    });
  });

  describe('convertTemperature', () => {
    it('returns celsius unchanged', () => {
      expect(convertTemperature(20, 'celsius')).toBe(20);
    });

    it('converts celsius to fahrenheit', () => {
      expect(convertTemperature(0, 'fahrenheit')).toBe(32);
      expect(convertTemperature(100, 'fahrenheit')).toBe(212);
      expect(convertTemperature(20, 'fahrenheit')).toBe(68);
    });
  });
});

describe('Formatters', () => {
  describe('formatDuration', () => {
    it('formats seconds under an hour', () => {
      expect(formatDuration(65)).toBe('1:05');
      expect(formatDuration(600)).toBe('10:00');
      expect(formatDuration(3599)).toBe('59:59');
    });

    it('formats hours correctly', () => {
      expect(formatDuration(3600)).toBe('1:00:00');
      expect(formatDuration(3665)).toBe('1:01:05');
      expect(formatDuration(7325)).toBe('2:02:05');
    });
  });

  describe('formatPace', () => {
    it('returns --:-- for zero speed', () => {
      expect(formatPace(0, 'km')).toBe('--:--');
    });

    it('formats pace in min/km', () => {
      // 1000m in 300s = 3.33 m/s = 5:00/km
      const speedMs = 1000 / 300; // 3.33 m/s
      expect(formatPace(speedMs, 'km')).toBe('5:00/km');
    });

    it('formats pace in min/mi', () => {
      // 1609.344m in 480s = 3.35 m/s = 8:00/mi
      const speedMs = 1609.344 / 480;
      expect(formatPace(speedMs, 'mi')).toBe('8:00/mi');
    });
  });
});
