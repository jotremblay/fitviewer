# FIT Viewer - Development Guide

## Quick Start

### Install Dependencies
```bash
pnpm install
cd webview-ui && pnpm install
```

### Development Workflow

**Option 1: Local Install (recommended for testing)**
```bash
pnpm run local
```
Builds, packages, and installs the extension in VS Code.

**Option 2: F5 Debugging**
1. Open project in VS Code
2. Press **F5** to launch Extension Development Host
3. Open any `.fit` file in the new window

**Option 3: Watch Mode**
```bash
pnpm run watch
```
Auto-rebuilds on file changes (requires manual reload in VS Code).

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm run compile` | Build extension and webview |
| `pnpm run local` | Build, package, and install locally |
| `pnpm run watch` | Watch mode for development |
| `pnpm run lint` | Run ESLint |
| `pnpm test` | Run unit tests |
| `pnpm run test:watch` | Run tests in watch mode |

---

## Project Structure

```
fitviewer/
├── src/                    # Extension (Node.js/TypeScript)
│   ├── extension.ts        # Entry point
│   ├── providers/          # Custom editor provider
│   ├── parsers/            # FIT file parsing
│   ├── exporters/          # GPX/TCX/CSV/JSON export
│   ├── types/              # TypeScript interfaces
│   └── utils/              # Unit conversion, calculations
├── webview-ui/             # React dashboard (Vite)
│   └── src/
│       ├── components/     # React components
│       ├── stores/         # Zustand state
│       └── hooks/          # Custom hooks
├── test/                   # Unit tests (Vitest)
├── media/                  # Extension icon
└── dist/                   # Build output
```

---

## Version Bumping

```bash
# Patch release (bug fixes): 0.1.0 → 0.1.1
npm version patch

# Minor release (new features): 0.1.0 → 0.2.0
npm version minor

# Major release (breaking changes): 0.1.0 → 1.0.0
npm version major

# Then rebuild
pnpm run local
```

Remember to update CHANGELOG.md with release notes.

---

## Publishing to VS Code Marketplace

### One-Time Setup

1. **Create Publisher Account**
   - Visit: https://marketplace.visualstudio.com/manage
   - Create organization or personal publisher

2. **Update package.json**
   ```json
   "publisher": "your-publisher-id"
   ```

3. **Generate Personal Access Token**
   - Go to https://dev.azure.com
   - User Settings → Personal Access Tokens
   - Create token with **Marketplace (Publish)** scope

### Publish

```bash
# Login (first time)
npx @vscode/vsce login <publisher-id>

# Publish
npx @vscode/vsce publish --no-dependencies
```

### Update Existing Extension

```bash
npm version patch
pnpm run compile
npx @vscode/vsce publish --no-dependencies
```

---

## Testing

### Run Tests
```bash
pnpm test
```

### Test Coverage
- `test/extension/units.test.ts` - Unit conversion functions
- `test/extension/exporters.test.ts` - CSV/JSON export

### Manual Testing
1. Install extension: `pnpm run local`
2. Open a `.fit` file from your Garmin/Wahoo/etc.
3. Verify: summary cards, charts, map, export buttons

### Feature Testing Checklist (v1.0)

**Cross-Component Synchronization**
- [ ] Hover over any chart → map shows marker at that position
- [ ] Hover over map track → all charts show reference line at that time
- [ ] Drag brush on any chart → all charts sync to same range
- [ ] Brush selection → map highlights selected segment in yellow

**Gradient Track**
- [ ] Click track color picker (next to map style)
- [ ] Switch between Speed, Heart Rate, Elevation, Power, Solid
- [ ] Verify color legend appears at bottom of map
- [ ] Verify options only show for available data

**Keyboard Shortcuts**
- [ ] Press `?` → keyboard help modal appears
- [ ] Press `←/→` → hover position moves through data
- [ ] Press `Shift + ←/→` → jumps 10% through activity
- [ ] Press `Escape` → clears hover and brush selection

**Loading & Empty States**
- [ ] Large files show skeleton loader while parsing
- [ ] Indoor activity shows "No GPS Data" message
- [ ] Activity without HR shows appropriate empty state

---

## Configuration

Users can configure in VS Code Settings:

| Setting | Options | Default |
|---------|---------|---------|
| `fitviewer.units.speed` | km/h, mph, m/s | km/h |
| `fitviewer.units.distance` | km, mi, m | km |
| `fitviewer.units.elevation` | m, ft | m |
| `fitviewer.units.temperature` | celsius, fahrenheit | celsius |
| `fitviewer.map.style` | streets, satellite, satellite-streets, outdoors, light, dark | streets |
| `fitviewer.map.mapboxToken` | (optional API key) | - |

---

## Troubleshooting

### Extension not loading
- Check Output panel → "FIT Viewer" for errors
- Ensure `.fit` file is valid (try with known good file)

### Map not displaying
- Check browser console in webview (Help → Toggle Developer Tools)
- Verify CSP allows tile providers

### Build errors
```bash
# Clean and rebuild
rm -rf dist webview-ui/dist
pnpm run compile
```
