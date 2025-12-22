# FIT Viewer Extension - Design Document

## Overview

FIT Viewer is a Positron/VS Code extension for viewing, analyzing, and exporting .FIT (Flexible and Interoperable Data Transfer) fitness files. FIT is a binary format developed by Garmin and used by fitness devices from Garmin, Polar, Suunto, Wahoo, and others.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      VS Code / Positron                          │
├─────────────────────────────────────────────────────────────────┤
│  Extension Host (Node.js)           │  Webview (Browser)        │
│                                      │                           │
│  ┌─────────────────────────────┐    │  ┌─────────────────────┐  │
│  │  FitEditorProvider          │◄───┼──►  React App          │  │
│  │  (CustomReadonlyEditor)     │    │  │  - Dashboard        │  │
│  └─────────────────────────────┘    │  │  - Recharts         │  │
│           │                          │  │  - MapLibre GL      │  │
│           ▼                          │  │  - Zustand Store    │  │
│  ┌─────────────────────────────┐    │  └─────────────────────┘  │
│  │  FIT Parser                 │    │                           │
│  │  (fit-file-parser)          │    │                           │
│  └─────────────────────────────┘    │                           │
│           │                          │                           │
│           ▼                          │                           │
│  ┌─────────────────────────────┐    │                           │
│  │  Exporters                  │    │                           │
│  │  (GPX, TCX, CSV, JSON)      │    │                           │
│  └─────────────────────────────┘    │                           │
└─────────────────────────────────────────────────────────────────┘
```

### Technology Stack

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| **Runtime** | Node.js | 20+ | Extension host |
| **Framework** | VS Code Extension API | 1.96+ | Editor integration |
| **UI Framework** | React | 19 | Component-based webview |
| **Build Tool** | Vite | 6 | Fast HMR, optimized builds |
| **Bundler** | esbuild | 0.24+ | Extension bundling |
| **Styling** | Tailwind CSS | 4 | Utility-first CSS |
| **Charts** | Recharts | 2.15+ | D3-based React charts |
| **Maps** | MapLibre GL JS | 5 | WebGL vector maps |
| **State** | Zustand | 5 | Lightweight state management |
| **FIT Parsing** | fit-file-parser | 1.21+ | Binary FIT decoding |
| **Testing** | Vitest | 2.1+ | Unit/integration tests |
| **Package Manager** | pnpm | 9+ | Fast, efficient |

## Key Design Decisions

### 1. CustomReadonlyEditorProvider

FIT files are binary and cannot be meaningfully edited as text. We use `CustomReadonlyEditorProvider` which:
- Opens FIT files in a custom webview
- Parses binary data into structured objects
- Does not support undo/redo (not applicable for binary viewing)
- Handles document lifecycle automatically

### 2. MapLibre GL over Leaflet

| Aspect | MapLibre GL | Leaflet |
|--------|-------------|---------|
| Rendering | WebGL (GPU) | Canvas/SVG (CPU) |
| Performance | 60fps panning | Variable |
| 3D Support | Yes | No |
| Bundle Size | Larger | Smaller |
| Complexity | Higher | Lower |

**Decision**: MapLibre GL for superior rendering performance on GPS tracks with thousands of points.

### 3. Recharts over Chart.js

| Aspect | Recharts | Chart.js |
|--------|----------|----------|
| React Integration | Native components | Wrapper needed |
| Customization | JSX composition | Config objects |
| TypeScript | Excellent | Good |
| Bundle Size | Larger | Smaller |

**Decision**: Recharts for native React integration and composable components.

### 4. Tailwind CSS with VS Code Variables

VS Code exposes 400+ CSS variables for theming. We use Tailwind's arbitrary value syntax:

```css
/* Example usage */
.panel {
  @apply bg-[color:var(--vscode-editor-background)]
         text-[color:var(--vscode-editor-foreground)]
         border-[color:var(--vscode-panel-border)];
}
```

This ensures the extension matches the user's VS Code theme automatically.

### 5. Zustand for State Management

Simple, lightweight state without Redux boilerplate:

```typescript
interface FitStore {
  data: ParsedFitFile | null;
  config: UserConfig;
  selectedRecord: number | null;
  setData: (data: ParsedFitFile) => void;
  selectRecord: (index: number) => void;
}
```

## Data Flow

### Opening a FIT File

```
1. User opens .fit file
       │
       ▼
2. VS Code activates extension (onCustomEditor:fitviewer.fitFile)
       │
       ▼
3. FitEditorProvider.openCustomDocument()
   - Read binary file with vscode.workspace.fs.readFile()
   - Parse with fit-file-parser
   - Compute summary statistics
   - Create FitDocument instance
       │
       ▼
4. FitEditorProvider.resolveCustomEditor()
   - Create webview panel
   - Set CSP headers
   - Load React app HTML
       │
       ▼
5. Webview sends { type: 'ready' }
       │
       ▼
6. Extension sends { type: 'fitData', payload: {...} }
       │
       ▼
7. React app renders Dashboard with charts and map
```

### Message Protocol

```typescript
// Extension → Webview
type ExtensionMessage =
  | { type: 'fitData'; payload: FitDataPayload }
  | { type: 'config'; payload: ConfigPayload }
  | { type: 'exportStarted'; format: ExportFormat }
  | { type: 'exportCompleted'; format: ExportFormat; path: string }
  | { type: 'exportFailed'; format: ExportFormat; error: string };

// Webview → Extension
type WebviewMessage =
  | { type: 'ready' }
  | { type: 'export'; format: ExportFormat }
  | { type: 'configChanged'; config: Partial<ConfigPayload> };
```

## FIT Data Model

### Core Types

```typescript
interface FitRecord {
  timestamp: Date;
  position_lat?: number;      // Degrees
  position_long?: number;     // Degrees
  altitude?: number;          // Meters
  heart_rate?: number;        // BPM
  speed?: number;             // m/s
  cadence?: number;           // RPM
  power?: number;             // Watts
  temperature?: number;       // Celsius
  distance?: number;          // Cumulative meters
}

interface FitLap {
  start_time: Date;
  total_elapsed_time: number;
  total_distance: number;
  avg_speed?: number;
  max_speed?: number;
  avg_heart_rate?: number;
  max_heart_rate?: number;
  total_ascent?: number;
  total_descent?: number;
}

interface FitSession {
  sport: Sport;               // 'running' | 'cycling' | etc.
  sub_sport?: SubSport;
  start_time: Date;
  total_elapsed_time: number;
  total_distance: number;
  // ... additional metrics
}

interface FitSummary {
  sport: Sport;
  duration: number;
  distance: number;
  elevationGain: number;
  avgHeartRate?: number;
  maxHeartRate?: number;
  avgSpeed?: number;
  maxSpeed?: number;
  avgPower?: number;
  maxPower?: number;
  avgCadence?: number;
  totalCalories?: number;
}
```

## Export Formats

### GPX (GPS Exchange Format)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="FIT Viewer">
  <trk>
    <trkseg>
      <trkpt lat="45.123" lon="-122.456">
        <ele>100.5</ele>
        <time>2024-01-15T10:30:00Z</time>
        <extensions>
          <gpxtpx:hr>142</gpxtpx:hr>
        </extensions>
      </trkpt>
    </trkseg>
  </trk>
</gpx>
```

### TCX (Training Center XML)

Garmin's format with lap structure and heart rate zones.

### CSV

Flat table with all record fields for spreadsheet analysis.

### JSON

Complete parsed data structure for programmatic processing.

## Security Considerations

### Content Security Policy

```typescript
const csp = `
  default-src 'none';
  style-src ${webview.cspSource} 'unsafe-inline';
  script-src 'nonce-${nonce}';
  img-src ${webview.cspSource} https://*.tile.openstreetmap.org data:;
  connect-src https://*.tile.openstreetmap.org;
`;
```

### File Access

- Extension only reads files via `vscode.workspace.fs`
- No network requests except map tiles
- No data leaves the local machine

## Performance Considerations

### Large FIT Files

FIT files can contain 10,000+ records (e.g., 5-hour ride at 1Hz). Optimizations:

1. **Downsampling for charts**: Show every Nth point for display
2. **Virtual scrolling**: For laps table
3. **Canvas rendering**: Recharts uses Canvas for performance
4. **WebGL maps**: MapLibre handles large tracks efficiently

### Bundle Size

| Package | Size (gzip) | Notes |
|---------|-------------|-------|
| React | ~45KB | Core runtime |
| Recharts | ~150KB | Chart library |
| MapLibre GL | ~200KB | WebGL maps |
| Zustand | ~1KB | State |
| fit-file-parser | ~50KB | FIT parsing |

Total webview bundle: ~450KB (acceptable for desktop extension)

## Future Enhancements

1. **Segments/Intervals**: Auto-detect and analyze workout segments
2. **Comparison View**: Compare two activities side-by-side
3. **Power Zones**: FTP-based power zone analysis
4. **Heart Rate Zones**: HR zone time distribution
5. **Cadence Analysis**: Running/cycling cadence patterns
6. **Weather Overlay**: Historical weather data integration
7. **Strava Integration**: Upload activities directly

## References

- [VS Code Custom Editor API](https://code.visualstudio.com/api/extension-guides/custom-editors)
- [FIT SDK Protocol](https://developer.garmin.com/fit/protocol/)
- [Recharts Documentation](https://recharts.org/en-US/api)
- [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)
