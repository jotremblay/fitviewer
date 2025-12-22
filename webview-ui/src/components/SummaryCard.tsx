/**
 * Summary Card Component
 * Displays a single metric with icon, value, and optional sub-value
 */

interface SummaryCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: string;
  subValue?: string;
}

export default function SummaryCard({ label, value, unit, icon, subValue }: SummaryCardProps) {
  return (
    <div className="bg-vscode-input rounded-lg p-4 border border-vscode">
      <div className="flex items-center gap-2 mb-1">
        {icon && <span className="text-lg">{icon}</span>}
        <span className="text-xs text-vscode-muted uppercase tracking-wide">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-semibold">{value}</span>
        {unit && <span className="text-sm text-vscode-muted">{unit}</span>}
      </div>
      {subValue && (
        <div className="text-xs text-vscode-muted mt-1">{subValue}</div>
      )}
    </div>
  );
}
