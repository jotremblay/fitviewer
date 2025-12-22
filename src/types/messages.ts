/**
 * Message types for communication between extension and webview
 */

import type { FitRecord, FitSummary, TrackPoint, LapMarker } from './fit';

/**
 * Messages from extension to webview
 */
export type ExtensionToWebviewMessage =
  | { type: 'fitData'; payload: FitDataPayload }
  | { type: 'config'; payload: ConfigPayload }
  | { type: 'exportStarted'; format: ExportFormat }
  | { type: 'exportCompleted'; format: ExportFormat; path: string }
  | { type: 'exportFailed'; format: ExportFormat; error: string }
  | { type: 'error'; message: string };

/**
 * Messages from webview to extension
 */
export type WebviewToExtensionMessage =
  | { type: 'ready' }
  | { type: 'export'; format: ExportFormat }
  | { type: 'requestData' }
  | { type: 'configChanged'; config: Partial<ConfigPayload> }
  | { type: 'selectRecord'; index: number }
  | { type: 'openExternal'; url: string };

/**
 * Payload containing parsed FIT data for the webview
 */
export interface FitDataPayload {
  summary: FitSummary;
  records: FitRecord[];
  trackPoints: TrackPoint[];
  laps: LapMarker[];
  fileName: string;
}

/**
 * User configuration settings
 */
export interface ConfigPayload {
  units: {
    speed: SpeedUnit;
    distance: DistanceUnit;
    elevation: ElevationUnit;
    temperature: TemperatureUnit;
  };
  map: {
    style: MapStyle;
    mapboxToken?: string;
  };
}

/**
 * Export format options
 */
export type ExportFormat = 'gpx' | 'tcx' | 'csv' | 'json';

/**
 * Unit types for configuration
 */
export type SpeedUnit = 'km/h' | 'mph' | 'm/s';
export type DistanceUnit = 'km' | 'mi' | 'm';
export type ElevationUnit = 'm' | 'ft';
export type TemperatureUnit = 'celsius' | 'fahrenheit';
export type MapStyle = 'streets' | 'satellite' | 'satellite-streets' | 'outdoors' | 'light' | 'dark';

/**
 * Chart data structures for time-series visualization
 */
export interface ChartDataPoint {
  x: number;        // Timestamp (ms) or distance (m)
  y: number | null; // Value (null for gaps)
}

export interface ChartDataset {
  label: string;
  data: ChartDataPoint[];
  color: string;
  unit: string;
}

/**
 * Webview state for persistence across hide/show
 */
export interface WebviewState {
  activeTab: 'overview' | 'charts' | 'map' | 'laps' | 'export';
  selectedRecordIndex?: number;
  chartZoom?: {
    start: number;
    end: number;
  };
  mapZoom?: number;
  mapCenter?: [number, number];
}
