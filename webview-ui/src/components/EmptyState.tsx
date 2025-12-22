/**
 * Empty State Components
 * Provides contextual messages when data is unavailable
 */

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  className?: string;
}

/**
 * Generic empty state component
 */
export default function EmptyState({ icon, title, description, className = '' }: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center p-6 text-center ${className}`}>
      {icon && <span className="text-3xl mb-2 opacity-60">{icon}</span>}
      <h3 className="text-sm font-medium text-[color:var(--vscode-foreground)] mb-1">
        {title}
      </h3>
      {description && (
        <p className="text-xs text-[color:var(--vscode-descriptionForeground)] max-w-xs">
          {description}
        </p>
      )}
    </div>
  );
}

/**
 * Empty state for missing GPS data
 */
export function NoGpsData() {
  return (
    <EmptyState
      icon="📍"
      title="No GPS Data"
      description="This activity doesn't have GPS track data. Indoor activities or device issues may cause this."
      className="h-full min-h-[200px]"
    />
  );
}

/**
 * Empty state for missing heart rate data
 */
export function NoHeartRateData() {
  return (
    <EmptyState
      icon="💓"
      title="No Heart Rate Data"
      description="No heart rate sensor was connected during this activity."
      className="h-full"
    />
  );
}

/**
 * Empty state for missing power data
 */
export function NoPowerData() {
  return (
    <EmptyState
      icon="⚡"
      title="No Power Data"
      description="No power meter was connected during this activity."
      className="h-full"
    />
  );
}

/**
 * Empty state for missing cadence data
 */
export function NoCadenceData() {
  return (
    <EmptyState
      icon="🔄"
      title="No Cadence Data"
      description="No cadence sensor was connected during this activity."
      className="h-full"
    />
  );
}

/**
 * Empty state for missing elevation data
 */
export function NoElevationData() {
  return (
    <EmptyState
      icon="⛰️"
      title="No Elevation Data"
      description="Elevation data is not available for this activity."
      className="h-full"
    />
  );
}

/**
 * Empty state for missing speed data
 */
export function NoSpeedData() {
  return (
    <EmptyState
      icon="🚀"
      title="No Speed Data"
      description="Speed data is not available for this activity."
      className="h-full"
    />
  );
}

/**
 * Empty state for no laps recorded
 */
export function NoLapsData() {
  return (
    <EmptyState
      icon="🏁"
      title="No Lap Data"
      description="No laps were recorded for this activity. Auto-lap may have been disabled."
      className="py-8"
    />
  );
}

/**
 * Error state for parse failures
 */
export function ParseError({ message }: { message?: string }) {
  return (
    <EmptyState
      icon="⚠️"
      title="Unable to Parse FIT File"
      description={message || "The file appears to be corrupted or in an unsupported format. Try re-exporting from your device."}
      className="h-full min-h-[300px]"
    />
  );
}

/**
 * Generic error state
 */
export function ErrorState({ title, message }: { title?: string; message?: string }) {
  return (
    <EmptyState
      icon="❌"
      title={title || "Something went wrong"}
      description={message || "An unexpected error occurred. Please try again."}
      className="h-full min-h-[200px]"
    />
  );
}
