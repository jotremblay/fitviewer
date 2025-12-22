/**
 * Main Dashboard Component
 * Displays FIT file data with summary, charts, and map
 */

import { lazy, Suspense } from 'react';
import { useFitStore } from '../stores/fitStore';
import SummaryCard from './SummaryCard';
import ExportPanel from './ExportPanel';

// Lazy load heavy components for better code splitting
const MapView = lazy(() => import('./MapView'));
const HeartRateChart = lazy(() => import('./charts/HeartRateChart'));
const SpeedChart = lazy(() => import('./charts/SpeedChart'));
const ElevationChart = lazy(() => import('./charts/ElevationChart'));
const PowerChart = lazy(() => import('./charts/PowerChart'));
const CadenceChart = lazy(() => import('./charts/CadenceChart'));

// Loading placeholder for charts
function ChartLoader() {
  return (
    <div className="h-48 flex items-center justify-center text-vscode-muted">
      <div className="animate-pulse">Loading chart...</div>
    </div>
  );
}

// Loading placeholder for map
function MapLoader() {
  return (
    <div className="h-80 flex items-center justify-center bg-vscode-input rounded-lg text-vscode-muted">
      <div className="animate-pulse">Loading map...</div>
    </div>
  );
}

/**
 * Format duration in seconds to human-readable string
 */
function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format distance in meters to km
 */
function formatDistance(meters: number): string {
  return (meters / 1000).toFixed(2);
}

/**
 * Get sport icon
 */
function getSportIcon(sport: string): string {
  const icons: Record<string, string> = {
    running: '🏃',
    cycling: '🚴',
    swimming: '🏊',
    hiking: '🥾',
    walking: '🚶',
    rowing: '🚣',
    e_biking: '🚲',
  };
  return icons[sport.toLowerCase()] || '🏃';
}

export default function Dashboard() {
  const { summary, records, trackPoints, laps, fileName } = useFitStore();

  if (!summary) return null;

  // Check if we have power data
  const hasPowerData = records.some(r => r.power !== undefined);

  return (
    <div className="min-h-screen p-4 space-y-6">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{getSportIcon(summary.sport)}</span>
          <div>
            <h1 className="text-xl font-semibold">{fileName}</h1>
            <p className="text-vscode-muted text-sm">
              {summary.sport.charAt(0).toUpperCase() + summary.sport.slice(1)}
              {summary.subSport && ` • ${summary.subSport}`}
              {' • '}
              {new Date(summary.startTime).toLocaleDateString(undefined, {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
          </div>
        </div>
        <ExportPanel />
      </header>

      {/* Summary Cards Grid */}
      <section className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <SummaryCard
          label="Duration"
          value={formatDuration(summary.duration)}
          icon="⏱️"
        />
        <SummaryCard
          label="Distance"
          value={formatDistance(summary.distance)}
          unit="km"
          icon="📏"
        />
        <SummaryCard
          label="Elevation"
          value={`↑${Math.round(summary.elevationGain)}`}
          unit="m"
          icon="⛰️"
        />
        {summary.avgHeartRate && (
          <SummaryCard
            label="Avg HR"
            value={Math.round(summary.avgHeartRate)}
            unit="bpm"
            icon="❤️"
            subValue={summary.maxHeartRate ? `Max: ${Math.round(summary.maxHeartRate)}` : undefined}
          />
        )}
        {summary.avgSpeed && (
          <SummaryCard
            label="Avg Speed"
            value={(summary.avgSpeed * 3.6).toFixed(1)}
            unit="km/h"
            icon="🚀"
          />
        )}
        {summary.avgPower && (
          <SummaryCard
            label="Avg Power"
            value={Math.round(summary.avgPower)}
            unit="W"
            icon="⚡"
            subValue={summary.maxPower ? `Max: ${Math.round(summary.maxPower)}` : undefined}
          />
        )}
        {summary.avgCadence && (
          <SummaryCard
            label="Avg Cadence"
            value={Math.round(summary.avgCadence)}
            unit="rpm"
            icon="🔄"
          />
        )}
        {summary.totalCalories && (
          <SummaryCard
            label="Calories"
            value={Math.round(summary.totalCalories)}
            unit="kcal"
            icon="🔥"
          />
        )}
      </section>

      {/* Map Section */}
      {trackPoints.length > 0 && (
        <section>
          <h2 className="text-lg font-medium mb-3">GPS Track</h2>
          <div className="rounded-lg overflow-hidden border border-vscode">
            <Suspense fallback={<MapLoader />}>
              <div className="h-80">
                <MapView />
              </div>
            </Suspense>
          </div>
        </section>
      )}

      {/* Charts Section */}
      <section>
        <h2 className="text-lg font-medium mb-3">Activity Data</h2>
        <div className="space-y-4">
          {/* Heart Rate Chart */}
          {records.some(r => r.heart_rate) && (
            <div className="bg-vscode-input rounded-lg p-4 border border-vscode">
              <h3 className="text-sm font-medium mb-2 text-vscode-muted">Heart Rate</h3>
              <Suspense fallback={<ChartLoader />}>
                <div className="h-48">
                  <HeartRateChart />
                </div>
              </Suspense>
            </div>
          )}

          {/* Speed Chart */}
          {records.some(r => r.speed || r.enhanced_speed) && (
            <div className="bg-vscode-input rounded-lg p-4 border border-vscode">
              <h3 className="text-sm font-medium mb-2 text-vscode-muted">Speed</h3>
              <Suspense fallback={<ChartLoader />}>
                <div className="h-48">
                  <SpeedChart />
                </div>
              </Suspense>
            </div>
          )}

          {/* Elevation Chart */}
          {records.some(r => r.altitude || r.enhanced_altitude) && (
            <div className="bg-vscode-input rounded-lg p-4 border border-vscode">
              <h3 className="text-sm font-medium mb-2 text-vscode-muted">Elevation</h3>
              <Suspense fallback={<ChartLoader />}>
                <div className="h-48">
                  <ElevationChart />
                </div>
              </Suspense>
            </div>
          )}

          {/* Power Chart */}
          {hasPowerData && (
            <div className="bg-vscode-input rounded-lg p-4 border border-vscode">
              <h3 className="text-sm font-medium mb-2 text-vscode-muted">Power</h3>
              <Suspense fallback={<ChartLoader />}>
                <div className="h-48">
                  <PowerChart />
                </div>
              </Suspense>
            </div>
          )}

          {/* Cadence Chart */}
          {records.some(r => r.cadence) && (
            <div className="bg-vscode-input rounded-lg p-4 border border-vscode">
              <h3 className="text-sm font-medium mb-2 text-vscode-muted">Cadence</h3>
              <Suspense fallback={<ChartLoader />}>
                <div className="h-48">
                  <CadenceChart />
                </div>
              </Suspense>
            </div>
          )}
        </div>
      </section>

      {/* Laps Table */}
      {laps.length > 1 && (
        <section>
          <h2 className="text-lg font-medium mb-3">Laps ({laps.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-vscode text-left text-vscode-muted">
                  <th className="py-2 px-3">Lap</th>
                  <th className="py-2 px-3">Distance</th>
                  <th className="py-2 px-3">Duration</th>
                </tr>
              </thead>
              <tbody>
                {laps.map((lap, i) => (
                  <tr key={i} className="border-b border-vscode hover-vscode">
                    <td className="py-2 px-3">{lap.index}</td>
                    <td className="py-2 px-3">{(lap.distance / 1000).toFixed(2)} km</td>
                    <td className="py-2 px-3">{formatDuration(lap.duration)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="text-center text-vscode-muted text-sm py-4">
        {summary.recordCount.toLocaleString()} data points • {summary.lapCount} laps
      </footer>
    </div>
  );
}
