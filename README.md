# FIT Viewer

A VS Code / Positron extension for viewing, analyzing, and exporting .FIT fitness files.

![FIT Viewer Screenshot](media/screenshot.png)

## Features

- **View FIT Files**: Open .FIT files directly in VS Code/Positron with a rich interactive viewer
- **Summary Statistics**: Duration, distance, elevation, heart rate, speed, power, cadence, and calories
- **Interactive Charts**: Visualize heart rate, speed, elevation, power, and cadence over time
- **GPS Map**: View your activity track with multiple map styles (streets, satellite, topographic, dark/light themes)
- **Lap Analysis**: View lap splits with distance and time
- **Export Formats**: Convert FIT files to GPX, TCX, CSV, or JSON

## Supported Devices

FIT Viewer works with .FIT files from:
- Garmin (watches, cycling computers, etc.)
- Wahoo (ELEMNT, TICKR, etc.)
- Polar (Vantage, Grit X, etc.)
- Suunto
- Coros
- And other devices that export FIT files

## Installation

### From VS Code Marketplace
1. Open VS Code
2. Go to Extensions (Ctrl+Shift+X / Cmd+Shift+X)
3. Search for "FIT Viewer"
4. Click Install

### From VSIX File
1. Download the `.vsix` file from releases
2. In VS Code, go to Extensions
3. Click "..." → "Install from VSIX..."
4. Select the downloaded file

## Usage

Simply open any `.fit` file in VS Code/Positron. The extension will automatically display the activity viewer.

### Export Commands

From the Command Palette (Ctrl+Shift+P / Cmd+Shift+P):
- `FIT Viewer: Export to GPX`
- `FIT Viewer: Export to TCX`
- `FIT Viewer: Export to CSV`
- `FIT Viewer: Export to JSON`

Or use the export buttons in the viewer toolbar.

## Configuration

Configure the extension in VS Code settings:

| Setting | Description | Options | Default |
|---------|-------------|---------|---------|
| `fitviewer.units.speed` | Speed unit | `km/h`, `mph`, `m/s` | `km/h` |
| `fitviewer.units.distance` | Distance unit | `km`, `mi`, `m` | `km` |
| `fitviewer.units.elevation` | Elevation unit | `m`, `ft` | `m` |
| `fitviewer.units.temperature` | Temperature unit | `celsius`, `fahrenheit` | `celsius` |
| `fitviewer.map.style` | Map style | `streets`, `satellite`, `satellite-streets`, `outdoors`, `light`, `dark` | `streets` |
| `fitviewer.map.mapboxToken` | Optional Mapbox access token for premium vector tiles | (string) | (empty) |

## Development

### Prerequisites
- Node.js 18+
- pnpm 8+

### Setup
```bash
# Clone the repository
git clone https://github.com/fitviewer/fitviewer.git
cd fitviewer

# Install dependencies
pnpm install

# Build the extension
pnpm run compile

# Watch for changes
pnpm run watch
```

### Debug
1. Open the project in VS Code
2. Press F5 to launch the Extension Development Host
3. Open a .FIT file in the new VS Code window

### Project Structure
```
fitviewer/
├── src/                    # Extension source (TypeScript)
│   ├── extension.ts        # Entry point
│   ├── providers/          # Custom editor provider
│   ├── parsers/            # FIT file parser
│   ├── exporters/          # Export to GPX/TCX/CSV/JSON
│   ├── types/              # TypeScript interfaces
│   └── utils/              # Utility functions
├── webview-ui/             # React webview app
│   └── src/
│       ├── components/     # React components
│       ├── stores/         # Zustand state
│       └── hooks/          # Custom hooks
├── DESIGN.md               # Architecture documentation
└── TASKS.md                # Task breakdown
```

## Technology Stack

- **Extension**: TypeScript, VS Code Extension API, esbuild
- **Webview**: React 18, Vite, Tailwind CSS
- **Charts**: Recharts (D3-based)
- **Maps**: MapLibre GL JS (WebGL)
- **State**: Zustand
- **FIT Parsing**: fit-file-parser

## License

MIT License - see [LICENSE](LICENSE) for details.

## Contributing

Contributions are welcome! Please read our contributing guidelines before submitting a PR.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for release history.
