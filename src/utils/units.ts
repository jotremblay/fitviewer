/**
 * Unit conversion utilities
 */

import type { SpeedUnit, DistanceUnit, ElevationUnit, TemperatureUnit } from '../types/messages';

/**
 * Convert speed from m/s to target unit
 */
export function convertSpeed(metersPerSecond: number, unit: SpeedUnit): number {
  switch (unit) {
    case 'm/s':
      return metersPerSecond;
    case 'km/h':
      return metersPerSecond * 3.6;
    case 'mph':
      return metersPerSecond * 2.23694;
    default:
      return metersPerSecond;
  }
}

/**
 * Convert distance from meters to target unit
 */
export function convertDistance(meters: number, unit: DistanceUnit): number {
  switch (unit) {
    case 'm':
      return meters;
    case 'km':
      return meters / 1000;
    case 'mi':
      return meters / 1609.344;
    default:
      return meters;
  }
}

/**
 * Convert elevation from meters to target unit
 */
export function convertElevation(meters: number, unit: ElevationUnit): number {
  switch (unit) {
    case 'm':
      return meters;
    case 'ft':
      return meters * 3.28084;
    default:
      return meters;
  }
}

/**
 * Convert temperature from Celsius to target unit
 */
export function convertTemperature(celsius: number, unit: TemperatureUnit): number {
  switch (unit) {
    case 'celsius':
      return celsius;
    case 'fahrenheit':
      return (celsius * 9 / 5) + 32;
    default:
      return celsius;
  }
}

/**
 * Format speed with appropriate precision
 */
export function formatSpeed(value: number, unit: SpeedUnit): string {
  return `${value.toFixed(1)} ${unit}`;
}

/**
 * Format distance with appropriate precision
 */
export function formatDistance(value: number, unit: DistanceUnit): string {
  if (unit === 'm') {
    return `${Math.round(value)} m`;
  }
  return `${value.toFixed(2)} ${unit}`;
}

/**
 * Format elevation with appropriate precision
 */
export function formatElevation(value: number, unit: ElevationUnit): string {
  return `${Math.round(value)} ${unit}`;
}

/**
 * Format temperature with appropriate precision
 */
export function formatTemperature(value: number, unit: TemperatureUnit): string {
  const symbol = unit === 'celsius' ? '°C' : '°F';
  return `${Math.round(value)}${symbol}`;
}

/**
 * Format duration in seconds to human-readable string
 */
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format pace (minutes per km/mi)
 */
export function formatPace(metersPerSecond: number, unit: DistanceUnit): string {
  if (metersPerSecond <= 0) {return '--:--';}

  // Convert to minutes per unit
  const distancePerSecond = unit === 'mi' ? metersPerSecond / 1609.344 : metersPerSecond / 1000;
  const secondsPerUnit = 1 / distancePerSecond;
  const minutes = Math.floor(secondsPerUnit / 60);
  const seconds = Math.round(secondsPerUnit % 60);

  const unitLabel = unit === 'mi' ? '/mi' : '/km';
  return `${minutes}:${seconds.toString().padStart(2, '0')}${unitLabel}`;
}

/**
 * Get unit label for display
 */
export function getSpeedLabel(unit: SpeedUnit): string {
  return unit;
}

export function getDistanceLabel(unit: DistanceUnit): string {
  return unit;
}

export function getElevationLabel(unit: ElevationUnit): string {
  return unit;
}

export function getTemperatureLabel(unit: TemperatureUnit): string {
  return unit === 'celsius' ? '°C' : '°F';
}
