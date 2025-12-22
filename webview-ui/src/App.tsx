/**
 * FIT Viewer App
 * Root component for the webview dashboard
 */

import { useVSCode } from './hooks/useVSCode';
import { useFitStore } from './stores/fitStore';
import Dashboard from './components/Dashboard';

function App() {
  // Initialize VS Code communication
  useVSCode();

  const { isLoading, error, summary } = useFitStore();

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[color:var(--vscode-textLink-foreground)] mx-auto mb-4"></div>
          <p className="text-vscode-muted">Loading FIT file...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center h-screen p-8">
        <div className="text-center max-w-md">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold mb-2 text-[color:var(--vscode-errorForeground)]">
            Error Loading File
          </h2>
          <p className="text-vscode-muted">{error}</p>
        </div>
      </div>
    );
  }

  // No data state
  if (!summary) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-vscode-muted">Waiting for data...</p>
      </div>
    );
  }

  // Main dashboard
  return <Dashboard />;
}

export default App;
