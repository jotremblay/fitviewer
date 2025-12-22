/**
 * Main Dashboard Component
 * Displays FIT file data with summary, charts, and map
 */

import { useState } from 'react';
import { useFitStore } from '../stores/fitStore';
import SummaryCard from './SummaryCard';
import ExportPanel from './ExportPanel';
import { SkeletonDashboard } from './SkeletonLoader';
import { ParseError, NoGpsData } from './EmptyState';
import KeyboardHelpModal from './KeyboardHelpModal';
import useKeyboardShortcuts from '../hooks/useKeyboardShortcuts';
// Direct imports - VS Code webviews don't support dynamic imports
import MapView from './MapView';
import HeartRateChart from './charts/HeartRateChart';
import SpeedChart from './charts/SpeedChart';
import ElevationChart from './charts/ElevationChart';
import PowerChart from './charts/PowerChart';
import CadenceChart from './charts/CadenceChart';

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
  const { summary, records, trackPoints, laps, fileName, isLoading, error, brushSelection, setBrushSelection } = useFitStore();
  const [showKeyboardHelp, setShowKeyboardHelp] = useState(false);

  // Reset brush selection
  const handleResetSelection = () => {
    setBrushSelection(null);
  };

  // Enable keyboard shortcuts
  useKeyboardShortcuts({
    onShowHelp: () => setShowKeyboardHelp(true),
  });

  // Show loading skeleton while parsing
  if (isLoading) {
    return <SkeletonDashboard />;
  }

  // Show error state if parsing failed
  if (error) {
    return <ParseError message={error} />;
  }

  // No data yet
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
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowKeyboardHelp(true)}
            className="p-2 hover:bg-[color:var(--vscode-list-hoverBackground)] rounded"
            title="Keyboard shortcuts (?)"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="M6 8h.001" />
              <path d="M10 8h.001" />
              <path d="M14 8h.001" />
              <path d="M18 8h.001" />
              <path d="M8 12h.001" />
              <path d="M12 12h.001" />
              <path d="M16 12h.001" />
              <path d="M7 16h10" />
            </svg>
          </button>
          <ExportPanel />
        </div>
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
      <section>
        <h2 className="text-lg font-medium mb-3">GPS Track</h2>
        <div className="rounded-lg overflow-hidden border border-vscode">
          <div className="h-80">
            {trackPoints.length > 0 ? <MapView /> : <NoGpsData />}
          </div>
        </div>
      </section>

      {/* Charts Section */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-medium">Activity Data</h2>
          {brushSelection && (
            <button
              onClick={handleResetSelection}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded
                bg-[color:var(--vscode-button-secondaryBackground)]
                hover:bg-[color:var(--vscode-button-secondaryHoverBackground)]
                text-[color:var(--vscode-button-secondaryForeground)]
                border border-[color:var(--vscode-button-border,transparent)]"
              title="Reset to full range (Escape)"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
              </svg>
              Reset Selection
            </button>
          )}
        </div>
        <div className="space-y-4">
          {/* Heart Rate Chart */}
          {records.some(r => r.heart_rate) && (
            <div className="bg-vscode-input rounded-lg p-4 border border-vscode">
              <h3 className="text-sm font-medium mb-2 text-vscode-muted">Heart Rate</h3>
              <div className="h-48">
                <HeartRateChart />
              </div>
            </div>
          )}

          {/* Speed Chart */}
          {records.some(r => r.speed || r.enhanced_speed) && (
            <div className="bg-vscode-input rounded-lg p-4 border border-vscode">
              <h3 className="text-sm font-medium mb-2 text-vscode-muted">Speed</h3>
              <div className="h-48">
                <SpeedChart />
              </div>
            </div>
          )}

          {/* Elevation Chart */}
          {records.some(r => r.altitude || r.enhanced_altitude) && (
            <div className="bg-vscode-input rounded-lg p-4 border border-vscode">
              <h3 className="text-sm font-medium mb-2 text-vscode-muted">Elevation</h3>
              <div className="h-48">
                <ElevationChart />
              </div>
            </div>
          )}

          {/* Power Chart */}
          {hasPowerData && (
            <div className="bg-vscode-input rounded-lg p-4 border border-vscode">
              <h3 className="text-sm font-medium mb-2 text-vscode-muted">Power</h3>
              <div className="h-48">
                <PowerChart />
              </div>
            </div>
          )}

          {/* Cadence Chart */}
          {records.some(r => r.cadence) && (
            <div className="bg-vscode-input rounded-lg p-4 border border-vscode">
              <h3 className="text-sm font-medium mb-2 text-vscode-muted">Cadence</h3>
              <div className="h-48">
                <CadenceChart />
              </div>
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
        <span className="mx-2">•</span>
        <button
          onClick={() => setShowKeyboardHelp(true)}
          className="text-[color:var(--vscode-textLink-foreground)] hover:underline"
        >
          Keyboard shortcuts
        </button>
      </footer>

      {/* Keyboard Help Modal */}
      <KeyboardHelpModal
        isOpen={showKeyboardHelp}
        onClose={() => setShowKeyboardHelp(false)}
      />
    </div>
  );
}
