# Changelog

All notable changes to the FIT Viewer extension will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2024-12-22

### Added

- Initial release of FIT Viewer extension
- View FIT files directly in VS Code/Positron with rich interactive UI
- Summary statistics: duration, distance, elevation gain/loss, heart rate, speed, power, cadence, calories
- Interactive charts using Recharts:
  - Heart rate over time
  - Speed over time
  - Elevation profile
  - Power output (when available)
  - Cadence (when available)
- GPS track visualization using MapLibre GL JS with multiple map styles:
  - Streets (OpenStreetMap)
  - Satellite (ESRI)
  - Satellite + Roads (ESRI + CARTO)
  - Outdoors/Topographic (OpenTopoMap)
  - Light theme (CARTO)
  - Dark theme (CARTO)
- Optional Mapbox support for premium vector tiles
- Lap splits table with distance and duration
- Export functionality:
  - GPX (GPS Exchange Format)
  - TCX (Training Center XML)
  - CSV (Comma-Separated Values)
  - JSON (full parsed data)
- Configurable units:
  - Speed: km/h, mph, m/s
  - Distance: km, mi, m
  - Elevation: m, ft
  - Temperature: Celsius, Fahrenheit
- Support for FIT files from Garmin, Wahoo, Polar, Suunto, Coros, and other devices
