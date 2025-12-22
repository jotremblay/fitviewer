/**
 * Skeleton Loader Components
 * Provides animated placeholder UI while data is loading
 */

import { ReactNode } from 'react';

interface SkeletonProps {
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Base skeleton element with animated pulse
 */
function Skeleton({ className = '', style }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse bg-[color:var(--vscode-editor-inactiveSelectionBackground)] rounded ${className}`}
      style={style}
    />
  );
}

/**
 * Skeleton for summary stat cards
 */
export function SkeletonStatCard() {
  return (
    <div className="p-3 bg-[color:var(--vscode-editor-background)] border border-[color:var(--vscode-panel-border)] rounded-lg">
      <Skeleton className="h-3 w-16 mb-2" />
      <Skeleton className="h-6 w-24 mb-1" />
      <Skeleton className="h-2 w-12" />
    </div>
  );
}

/**
 * Skeleton for the summary stats grid
 */
export function SkeletonSummary() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <SkeletonStatCard key={i} />
      ))}
    </div>
  );
}

/**
 * Skeleton for chart containers
 */
export function SkeletonChart({ height = 'h-48' }: { height?: string }) {
  return (
    <div className={`${height} bg-[color:var(--vscode-editor-background)] border border-[color:var(--vscode-panel-border)] rounded-lg p-4`}>
      {/* Chart title */}
      <Skeleton className="h-4 w-24 mb-4" />
      {/* Chart area */}
      <div className="flex items-end gap-1 h-[calc(100%-2rem)]">
        {Array.from({ length: 20 }).map((_, i) => (
          <Skeleton
            key={i}
            className="flex-1"
            style={{ height: `${30 + Math.random() * 60}%` } as React.CSSProperties}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Skeleton for the map view
 */
export function SkeletonMap() {
  return (
    <div className="h-full min-h-[300px] bg-[color:var(--vscode-editor-background)] border border-[color:var(--vscode-panel-border)] rounded-lg p-4 flex flex-col">
      {/* Map controls placeholder */}
      <div className="flex gap-2 mb-4">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-8 w-20" />
      </div>
      {/* Map area */}
      <div className="flex-1 relative">
        <Skeleton className="absolute inset-0" />
        {/* Fake route line */}
        <svg className="absolute inset-0 w-full h-full opacity-30">
          <path
            d="M 20% 80% Q 30% 40%, 50% 50% T 80% 30%"
            fill="none"
            stroke="var(--vscode-textLink-foreground)"
            strokeWidth="3"
            strokeDasharray="10 5"
            className="animate-pulse"
          />
        </svg>
      </div>
    </div>
  );
}

/**
 * Skeleton for the charts grid
 */
export function SkeletonChartsGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <SkeletonChart />
      <SkeletonChart />
      <SkeletonChart />
      <SkeletonChart />
    </div>
  );
}

/**
 * Skeleton for laps table
 */
export function SkeletonLapsTable() {
  return (
    <div className="bg-[color:var(--vscode-editor-background)] border border-[color:var(--vscode-panel-border)] rounded-lg p-4">
      {/* Table header */}
      <div className="flex gap-4 mb-3 pb-2 border-b border-[color:var(--vscode-panel-border)]">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-4 flex-1" />
        ))}
      </div>
      {/* Table rows */}
      {Array.from({ length: 4 }).map((_, row) => (
        <div key={row} className="flex gap-4 py-2">
          {Array.from({ length: 5 }).map((_, col) => (
            <Skeleton key={col} className="h-4 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * Full page loading skeleton
 */
export function SkeletonDashboard() {
  return (
    <div className="p-4 space-y-6">
      {/* Summary stats */}
      <section>
        <Skeleton className="h-5 w-32 mb-3" />
        <SkeletonSummary />
      </section>

      {/* Map */}
      <section>
        <Skeleton className="h-5 w-24 mb-3" />
        <div className="h-[400px]">
          <SkeletonMap />
        </div>
      </section>

      {/* Charts */}
      <section>
        <Skeleton className="h-5 w-28 mb-3" />
        <SkeletonChartsGrid />
      </section>
    </div>
  );
}

/**
 * Loading wrapper - shows skeleton while loading, children when done
 */
interface LoadingWrapperProps {
  isLoading: boolean;
  skeleton: ReactNode;
  children: ReactNode;
}

export function LoadingWrapper({ isLoading, skeleton, children }: LoadingWrapperProps) {
  return isLoading ? <>{skeleton}</> : <>{children}</>;
}

export default Skeleton;
