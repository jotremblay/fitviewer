/**
 * Export Panel Component
 * Provides export buttons for various formats
 */

import { useFitStore } from '../stores/fitStore';
import { vscode } from '../lib/vscode';
import type { ExportFormat } from '../../../src/types/messages';

const exportFormats: { format: ExportFormat; label: string; description: string }[] = [
  { format: 'gpx', label: 'GPX', description: 'GPS Exchange Format' },
  { format: 'tcx', label: 'TCX', description: 'Training Center XML' },
  { format: 'csv', label: 'CSV', description: 'Spreadsheet format' },
  { format: 'json', label: 'JSON', description: 'Raw data' },
];

export default function ExportPanel() {
  const { exportingFormat, exportSuccess, exportError, clearExportStatus } = useFitStore();

  const handleExport = (format: ExportFormat) => {
    clearExportStatus();
    vscode.requestExport(format);
  };

  return (
    <div className="flex items-center gap-2">
      {exportFormats.map(({ format, label }) => (
        <button
          key={format}
          onClick={() => handleExport(format)}
          disabled={exportingFormat !== null}
          className={`
            px-3 py-1.5 text-sm rounded
            bg-[color:var(--vscode-button-secondaryBackground)]
            text-[color:var(--vscode-button-secondaryForeground)]
            hover:bg-[color:var(--vscode-button-secondaryHoverBackground)]
            disabled:opacity-50 disabled:cursor-not-allowed
            transition-colors
          `}
          title={`Export to ${label}`}
        >
          {exportingFormat === format ? (
            <span className="flex items-center gap-1">
              <span className="animate-spin">⏳</span>
              {label}
            </span>
          ) : (
            label
          )}
        </button>
      ))}

      {/* Success/Error toast */}
      {exportSuccess && (
        <div className="fixed bottom-4 right-4 bg-[color:var(--vscode-testing-iconPassed)] text-white px-4 py-2 rounded shadow-lg">
          ✓ Exported to {exportSuccess.format.toUpperCase()}
        </div>
      )}
      {exportError && (
        <div className="fixed bottom-4 right-4 bg-[color:var(--vscode-errorForeground)] text-white px-4 py-2 rounded shadow-lg">
          ✗ Export failed: {exportError.error}
        </div>
      )}
    </div>
  );
}
