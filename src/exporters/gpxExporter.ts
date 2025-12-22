/**
 * GPX (GPS Exchange Format) Exporter
 * Exports FIT data to GPX 1.1 format with Garmin TrackPoint extensions
 */

import type { ParsedFitFile, FitRecord } from '../types/fit';

/**
 * Export FIT data to GPX format
 */
export function exportToGpx(data: ParsedFitFile): string {
  const session = data.sessions[0];
  const activityName = data.file_id.product_name || 'FIT Activity';
  const activityTime = data.activity?.timestamp?.toISOString() || new Date().toISOString();

  const header = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1"
     creator="FIT Viewer for VS Code"
     xmlns="http://www.topografix.com/GPX/1/1"
     xmlns:gpxtpx="http://www.garmin.com/xmlschemas/TrackPointExtension/v1"
     xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
     xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>${escapeXml(activityName)}</name>
    <time>${activityTime}</time>
  </metadata>`;

  const trackPoints = data.records
    .filter(r => r.position_lat !== undefined && r.position_long !== undefined)
    .map(formatTrackPoint)
    .join('\n');

  const track = `
  <trk>
    <name>${escapeXml(session?.sport || 'Activity')}</name>
    <type>${mapSportToGpxType(session?.sport)}</type>
    <trkseg>
${trackPoints}
    </trkseg>
  </trk>`;

  const footer = `
</gpx>`;

  return header + track + footer;
}

/**
 * Format a single track point as GPX XML
 */
function formatTrackPoint(record: FitRecord): string {
  const lat = record.position_lat!;
  const lon = record.position_long!;
  const ele = record.enhanced_altitude ?? record.altitude;
  const time = record.timestamp.toISOString();

  // Build extensions if we have sensor data
  const extensions: string[] = [];
  if (record.heart_rate !== undefined) {
    extensions.push(`          <gpxtpx:hr>${record.heart_rate}</gpxtpx:hr>`);
  }
  if (record.cadence !== undefined) {
    extensions.push(`          <gpxtpx:cad>${record.cadence}</gpxtpx:cad>`);
  }

  let extensionsXml = '';
  if (extensions.length > 0) {
    extensionsXml = `
        <extensions>
          <gpxtpx:TrackPointExtension>
${extensions.join('\n')}
          </gpxtpx:TrackPointExtension>
        </extensions>`;
  }

  return `      <trkpt lat="${lat}" lon="${lon}">
        <ele>${ele ?? 0}</ele>
        <time>${time}</time>${extensionsXml}
      </trkpt>`;
}

/**
 * Map FIT sport type to GPX type
 */
function mapSportToGpxType(sport?: string): string {
  if (!sport) {return 'Other';}

  const sportMap: Record<string, string> = {
    running: 'Running',
    cycling: 'Biking',
    hiking: 'Hiking',
    walking: 'Walking',
    swimming: 'Swimming',
  };

  return sportMap[sport.toLowerCase()] || 'Other';
}

/**
 * Escape XML special characters
 */
function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
