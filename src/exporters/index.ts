/**
 * Export functionality for FIT files
 * Supports GPX, TCX, CSV, and JSON formats
 */

import type { ParsedFitFile } from '../types/fit';
import type { ExportFormat } from '../types/messages';
import { exportToGpx } from './gpxExporter';
import { exportToTcx } from './tcxExporter';
import { exportToCsv } from './csvExporter';
import { exportToJson } from './jsonExporter';

/**
 * Export FIT data to specified format
 */
export async function exportToFormat(
  data: ParsedFitFile,
  format: ExportFormat
): Promise<string> {
  switch (format) {
    case 'gpx':
      return exportToGpx(data);
    case 'tcx':
      return exportToTcx(data);
    case 'csv':
      return exportToCsv(data);
    case 'json':
      return exportToJson(data);
    default:
      throw new Error(`Unsupported export format: ${format}`);
  }
}
