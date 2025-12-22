# FIT Viewer Extension - Task Breakdown

## Phase 1: Project Scaffolding

### 1.1 Initialize Project Structure
- [ ] Create root package.json with extension metadata
- [ ] Initialize pnpm workspace configuration
- [ ] Create directory structure (src/, webview-ui/, scripts/, test/)
- [ ] Set up .gitignore

### 1.2 Extension Configuration
- [ ] Configure tsconfig.json for extension (Node.js target)
- [ ] Create esbuild.config.js for extension bundling
- [ ] Set up package.json extension manifest (contributes, activationEvents)
- [ ] Create .vscode/launch.json for debugging
- [ ] Create .vscode/tasks.json for build tasks

### 1.3 Webview UI Setup
- [ ] Create Vite React app in webview-ui/
- [ ] Configure vite.config.ts for library build
- [ ] Set up Tailwind CSS with VS Code variable integration
- [ ] Configure PostCSS
- [ ] Create tsconfig for webview (browser target)

### 1.4 Install Dependencies
- [ ] Extension: fit-file-parser, @types/vscode, esbuild, typescript
- [ ] Webview: react, react-dom, recharts, maplibre-gl, zustand
- [ ] Dev: tailwindcss, vite, vitest, postcss, autoprefixer

---

## Phase 2: Core Extension

### 2.1 TypeScript Types
- [ ] Create src/types/fit.ts with FIT data interfaces
  - [ ] FitRecord interface
  - [ ] FitLap interface
  - [ ] FitSession interface
  - [ ] FitActivity interface
  - [ ] FitSummary interface
  - [ ] TrackPoint interface
  - [ ] Sport/SubSport types
- [ ] Create src/types/messages.ts with message protocol types
  - [ ] ExtensionToWebviewMessage union type
  - [ ] WebviewToExtensionMessage union type
  - [ ] FitDataPayload interface
  - [ ] ConfigPayload interface

### 2.2 FIT Parser Wrapper
- [ ] Create src/parsers/fitParser.ts
  - [ ] parseFitFile() async function
  - [ ] Transform raw parser output to typed structures
  - [ ] Handle parsing errors gracefully
  - [ ] Support parser options (units, mode)

### 2.3 Utility Functions
- [ ] Create src/utils/calculations.ts
  - [ ] calculateSummary() from parsed data
  - [ ] extractTrackPoints() for map display
  - [ ] extractLapMarkers() for lap visualization
- [ ] Create src/utils/units.ts
  - [ ] Speed conversion (m/s, km/h, mph)
  - [ ] Distance conversion (m, km, mi)
  - [ ] Elevation conversion (m, ft)
  - [ ] Temperature conversion (C, F)

### 2.4 Custom Editor Provider
- [ ] Create src/providers/FitEditorProvider.ts
  - [ ] Implement CustomReadonlyEditorProvider<FitDocument>
  - [ ] FitDocument class with parsed data
  - [ ] openCustomDocument() - read and parse FIT file
  - [ ] resolveCustomEditor() - create webview with HTML
  - [ ] handleWebviewMessage() - process webview messages
  - [ ] sendDataToWebview() - send parsed data
  - [ ] getHtmlForWebview() - generate HTML with CSP

### 2.5 Extension Entry Point
- [ ] Create src/extension.ts
  - [ ] activate() function
  - [ ] Register FitEditorProvider
  - [ ] Register export commands
  - [ ] deactivate() function

---

## Phase 3: React Webview Dashboard

### 3.1 React App Setup
- [ ] Create webview-ui/src/main.tsx entry point
- [ ] Create webview-ui/src/App.tsx root component
- [ ] Create webview-ui/src/lib/vscode.ts (acquireVsCodeApi wrapper)
- [ ] Create webview-ui/src/index.css (Tailwind imports)

### 3.2 State Management
- [ ] Create webview-ui/src/stores/fitStore.ts (Zustand)
  - [ ] FitStore interface
  - [ ] Data state
  - [ ] Config state
  - [ ] Selected record state
  - [ ] Actions (setData, selectRecord, updateConfig)

### 3.3 Hooks
- [ ] Create webview-ui/src/hooks/useVSCode.ts
  - [ ] Message sending helper
  - [ ] Message receiving subscription
- [ ] Create webview-ui/src/hooks/useFitData.ts
  - [ ] Initialize data fetch on mount
  - [ ] Handle data updates

### 3.4 Dashboard Layout
- [ ] Create webview-ui/src/components/Dashboard.tsx
  - [ ] Header with file name and sport badge
  - [ ] Summary cards section
  - [ ] Charts grid section
  - [ ] Map section
  - [ ] Laps table section
  - [ ] Export panel

### 3.5 Summary Cards
- [ ] Create webview-ui/src/components/SummaryCard.tsx
  - [ ] Reusable stat card component
  - [ ] Icon, label, value, unit props
  - [ ] Responsive sizing

### 3.6 Chart Components
- [ ] Create webview-ui/src/components/charts/ChartContainer.tsx
  - [ ] Shared wrapper with title and loading state
- [ ] Create webview-ui/src/components/charts/HeartRateChart.tsx
  - [ ] Area chart with red gradient
  - [ ] Avg/max reference lines
- [ ] Create webview-ui/src/components/charts/SpeedChart.tsx
  - [ ] Line chart in blue
  - [ ] Pace conversion option
- [ ] Create webview-ui/src/components/charts/ElevationChart.tsx
  - [ ] Area chart with green fill
  - [ ] Gradient coloring by slope
- [ ] Create webview-ui/src/components/charts/PowerChart.tsx
  - [ ] Line chart in orange
  - [ ] Conditional render if power data exists
- [ ] Create webview-ui/src/components/charts/CadenceChart.tsx
  - [ ] Line chart in purple
- [ ] Implement synchronized brushing/zooming across charts

### 3.7 Map Component
- [ ] Create webview-ui/src/components/MapView.tsx
  - [ ] Initialize MapLibre GL map
  - [ ] Add GPS track as GeoJSON line layer
  - [ ] Add start marker (green)
  - [ ] Add end marker (red)
  - [ ] Fit bounds to track
  - [ ] Tile provider selection
  - [ ] Handle no GPS data gracefully

### 3.8 Laps Table
- [ ] Create webview-ui/src/components/LapsTable.tsx
  - [ ] Table with lap splits
  - [ ] Columns: Lap#, Time, Distance, Pace, HR, Elevation
  - [ ] Highlight selected lap
  - [ ] Click to zoom chart/map to lap

### 3.9 Export Panel
- [ ] Create webview-ui/src/components/ExportPanel.tsx
  - [ ] Export buttons (GPX, TCX, CSV, JSON)
  - [ ] Loading states during export
  - [ ] Success/error notifications

### 3.10 Styling
- [ ] Configure Tailwind for VS Code CSS variables
- [ ] Create consistent color palette
- [ ] Implement dark/light mode support
- [ ] Add responsive breakpoints
- [ ] Polish animations and transitions

---

## Phase 4: Export Functionality

### 4.1 Export Orchestrator
- [ ] Create src/exporters/index.ts
  - [ ] exportToFormat() dispatcher function
  - [ ] Export format type definitions

### 4.2 GPX Exporter
- [ ] Create src/exporters/gpxExporter.ts
  - [ ] GPX 1.1 XML structure
  - [ ] Garmin TrackPointExtension for HR/cadence
  - [ ] Metadata (name, time, creator)
  - [ ] Track segments

### 4.3 TCX Exporter
- [ ] Create src/exporters/tcxExporter.ts
  - [ ] TrainingCenterDatabase structure
  - [ ] Activity with sport type
  - [ ] Lap elements with summaries
  - [ ] Trackpoint elements

### 4.4 CSV Exporter
- [ ] Create src/exporters/csvExporter.ts
  - [ ] Header row with field names
  - [ ] Data rows with all records
  - [ ] Handle missing values

### 4.5 JSON Exporter
- [ ] Create src/exporters/jsonExporter.ts
  - [ ] Full parsed data structure
  - [ ] Pretty print option
  - [ ] Date serialization

### 4.6 Export Commands
- [ ] Register fitviewer.exportGpx command
- [ ] Register fitviewer.exportTcx command
- [ ] Register fitviewer.exportCsv command
- [ ] Register fitviewer.exportJson command
- [ ] Show save dialog for each
- [ ] Handle export errors

---

## Phase 5: Configuration & Polish

### 5.1 Extension Settings
- [ ] Add configuration schema to package.json
  - [ ] fitviewer.units.speed (km/h, mph, m/s)
  - [ ] fitviewer.units.distance (km, mi)
  - [ ] fitviewer.units.elevation (m, ft)
  - [ ] fitviewer.units.temperature (celsius, fahrenheit)
  - [ ] fitviewer.map.tileProvider (osm, opentopomap)
- [ ] Read settings in FitEditorProvider
- [ ] Send config to webview
- [ ] Apply unit conversions in display

### 5.2 Error Handling
- [ ] Parse error UI in webview
- [ ] Invalid FIT file detection
- [ ] Missing data graceful handling
- [ ] Export error notifications

### 5.3 Testing
- [ ] Create test/fixtures/ with sample FIT files
- [ ] Unit tests for fitParser.ts
- [ ] Unit tests for each exporter
- [ ] Unit tests for calculations
- [ ] Integration test for extension activation

### 5.4 Documentation
- [ ] Write README.md with usage instructions
- [ ] Add screenshots
- [ ] Document keyboard shortcuts
- [ ] Add CHANGELOG.md

### 5.5 Build & Package
- [ ] Create scripts/build.js for full build
- [ ] Verify vsce package works
- [ ] Test in clean VS Code instance
- [ ] Test in Positron

---

## Future Tasks (Backlog)

- [ ] Segments/intervals auto-detection
- [ ] Activity comparison view
- [ ] Power zone analysis
- [ ] Heart rate zone distribution
- [ ] Running dynamics (ground contact, vertical oscillation)
- [ ] Swim stroke analysis
- [ ] Weather data overlay
- [ ] Strava upload integration
- [ ] Localization (i18n)
