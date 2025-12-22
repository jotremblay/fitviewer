/**
 * Map View Component
 * Displays GPS track using MapLibre GL JS with multiple style options
 * Supports hover synchronization with charts
 */

import { useEffect, useRef, useState, useMemo } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useFitStore } from '../stores/fitStore';
import type { MapStyle } from '../../../src/types/messages';

// Track coloring modes
type TrackColorMode = 'solid' | 'speed' | 'heartRate' | 'elevation' | 'power';

interface TrackColorOption {
  id: TrackColorMode;
  name: string;
  icon: string;
}

const TRACK_COLOR_OPTIONS: TrackColorOption[] = [
  { id: 'speed', name: 'Speed', icon: '🚀' },
  { id: 'heartRate', name: 'Heart Rate', icon: '❤️' },
  { id: 'elevation', name: 'Elevation', icon: '⛰️' },
  { id: 'power', name: 'Power', icon: '⚡' },
  { id: 'solid', name: 'Solid', icon: '🔵' },
];

/**
 * Interpolate between colors based on value 0-1
 * Returns HSL color from blue (240°) through green (120°) to red (0°)
 */
function valueToColor(value: number): string {
  // Clamp value to 0-1
  const v = Math.max(0, Math.min(1, value));
  // Map to hue: 240 (blue) → 120 (green) → 0 (red)
  const hue = (1 - v) * 240;
  return `hsl(${hue}, 80%, 50%)`;
}

// Mapbox style URLs (requires access token)
const MAPBOX_STYLES: Record<MapStyle, string> = {
  streets: 'mapbox://styles/mapbox/streets-v12',
  satellite: 'mapbox://styles/mapbox/satellite-v9',
  'satellite-streets': 'mapbox://styles/mapbox/satellite-streets-v12',
  outdoors: 'mapbox://styles/mapbox/outdoors-v12',
  light: 'mapbox://styles/mapbox/light-v11',
  dark: 'mapbox://styles/mapbox/dark-v11',
};

// Free tile providers (no API key needed)
const FREE_STYLES: Record<MapStyle, {
  name: string;
  style: maplibregl.StyleSpecification;
}> = {
  streets: {
    name: 'Streets',
    style: {
      version: 8,
      sources: {
        'osm': {
          type: 'raster',
          tiles: [
            'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png',
            'https://b.tile.openstreetmap.org/{z}/{x}/{y}.png',
            'https://c.tile.openstreetmap.org/{z}/{x}/{y}.png',
          ],
          tileSize: 256,
          attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        },
      },
      layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
    },
  },
  satellite: {
    name: 'Satellite',
    style: {
      version: 8,
      sources: {
        'esri-satellite': {
          type: 'raster',
          tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          ],
          tileSize: 256,
          attribution: '© <a href="https://www.esri.com/">Esri</a>',
        },
      },
      layers: [{ id: 'satellite', type: 'raster', source: 'esri-satellite' }],
    },
  },
  'satellite-streets': {
    name: 'Satellite + Roads',
    style: {
      version: 8,
      sources: {
        'esri-satellite': {
          type: 'raster',
          tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          ],
          tileSize: 256,
          attribution: '© <a href="https://www.esri.com/">Esri</a>',
        },
        'carto-labels': {
          type: 'raster',
          tiles: [
            'https://a.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}.png',
            'https://b.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}.png',
          ],
          tileSize: 256,
          attribution: '© <a href="https://carto.com/">CARTO</a>',
        },
      },
      layers: [
        { id: 'satellite', type: 'raster', source: 'esri-satellite' },
        { id: 'labels', type: 'raster', source: 'carto-labels' },
      ],
    },
  },
  outdoors: {
    name: 'Outdoors',
    style: {
      version: 8,
      sources: {
        'opentopomap': {
          type: 'raster',
          tiles: [
            'https://a.tile.opentopomap.org/{z}/{x}/{y}.png',
            'https://b.tile.opentopomap.org/{z}/{x}/{y}.png',
            'https://c.tile.opentopomap.org/{z}/{x}/{y}.png',
          ],
          tileSize: 256,
          attribution: '© <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)',
        },
      },
      layers: [{ id: 'topo', type: 'raster', source: 'opentopomap' }],
    },
  },
  light: {
    name: 'Light',
    style: {
      version: 8,
      sources: {
        'carto-light': {
          type: 'raster',
          tiles: [
            'https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',
            'https://b.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',
          ],
          tileSize: 256,
          attribution: '© <a href="https://carto.com/">CARTO</a>',
        },
      },
      layers: [{ id: 'light', type: 'raster', source: 'carto-light' }],
    },
  },
  dark: {
    name: 'Dark',
    style: {
      version: 8,
      sources: {
        'carto-dark': {
          type: 'raster',
          tiles: [
            'https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
            'https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
          ],
          tileSize: 256,
          attribution: '© <a href="https://carto.com/">CARTO</a>',
        },
      },
      layers: [{ id: 'dark', type: 'raster', source: 'carto-dark' }],
    },
  },
};

/**
 * Get the appropriate map style - uses Mapbox if token provided, otherwise free tiles
 */
function getMapStyle(styleName: MapStyle, mapboxToken?: string): string | maplibregl.StyleSpecification {
  if (mapboxToken) {
    // Use Mapbox vector tiles for better quality
    return MAPBOX_STYLES[styleName];
  }
  // Fall back to free raster tiles
  return FREE_STYLES[styleName].style;
}

export default function MapView() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const hoverMarker = useRef<maplibregl.Marker | null>(null);
  const { trackPoints, records, config, hoveredRecordIndex, setHoveredRecord, brushSelection } = useFitStore();
  const [currentStyle, setCurrentStyle] = useState<MapStyle>(config?.map?.style || 'streets');
  const [showStylePicker, setShowStylePicker] = useState(false);
  const [trackColorMode, setTrackColorMode] = useState<TrackColorMode>('speed');
  const [showColorPicker, setShowColorPicker] = useState(false);

  // Check which color modes are available based on data
  const availableColorModes = useMemo(() => {
    const hasSpeed = trackPoints.some(p => p.speed !== undefined);
    const hasHeartRate = trackPoints.some(p => p.heartRate !== undefined);
    const hasElevation = trackPoints.some(p => p.elevation !== undefined);
    const hasPower = trackPoints.some(p => p.power !== undefined);

    return TRACK_COLOR_OPTIONS.filter(opt => {
      if (opt.id === 'solid') return true;
      if (opt.id === 'speed') return hasSpeed;
      if (opt.id === 'heartRate') return hasHeartRate;
      if (opt.id === 'elevation') return hasElevation;
      if (opt.id === 'power') return hasPower;
      return true;
    });
  }, [trackPoints]);

  // Calculate min/max values for color scaling
  const colorScaleStats = useMemo(() => {
    const speeds = trackPoints.map(p => p.speed).filter((v): v is number => v !== undefined);
    const heartRates = trackPoints.map(p => p.heartRate).filter((v): v is number => v !== undefined);
    const elevations = trackPoints.map(p => p.elevation).filter((v): v is number => v !== undefined);
    const powers = trackPoints.map(p => p.power).filter((v): v is number => v !== undefined);

    return {
      speed: { min: Math.min(...speeds, 0), max: Math.max(...speeds, 1) },
      heartRate: { min: Math.min(...heartRates, 60), max: Math.max(...heartRates, 200) },
      elevation: { min: Math.min(...elevations, 0), max: Math.max(...elevations, 100) },
      power: { min: Math.min(...powers, 0), max: Math.max(...powers, 400) },
    };
  }, [trackPoints]);

  // Generate GeoJSON features for colored track segments
  const coloredTrackGeoJSON = useMemo(() => {
    if (trackColorMode === 'solid' || trackPoints.length < 2) {
      return null; // Use solid track layer instead
    }

    const features: GeoJSON.Feature<GeoJSON.LineString>[] = [];
    const stats = colorScaleStats[trackColorMode === 'heartRate' ? 'heartRate' : trackColorMode];

    for (let i = 0; i < trackPoints.length - 1; i++) {
      const p1 = trackPoints[i];
      const p2 = trackPoints[i + 1];

      let value: number | undefined;
      if (trackColorMode === 'speed') value = p1.speed;
      else if (trackColorMode === 'heartRate') value = p1.heartRate;
      else if (trackColorMode === 'elevation') value = p1.elevation;
      else if (trackColorMode === 'power') value = p1.power;

      // Normalize value to 0-1
      const normalized = value !== undefined
        ? (value - stats.min) / (stats.max - stats.min || 1)
        : 0.5;

      features.push({
        type: 'Feature',
        properties: {
          color: valueToColor(normalized),
        },
        geometry: {
          type: 'LineString',
          coordinates: [[p1.lng, p1.lat], [p2.lng, p2.lat]],
        },
      });
    }

    return {
      type: 'FeatureCollection' as const,
      features,
    };
  }, [trackPoints, trackColorMode, colorScaleStats]);

  // Generate GeoJSON for brush selection highlight
  const brushSelectionGeoJSON = useMemo(() => {
    if (!brushSelection || trackPoints.length < 2) return null;

    // Find track point indices for the selected record range
    let startTrackIdx = 0;
    let endTrackIdx = trackPoints.length - 1;
    let trackCount = 0;

    for (let i = 0; i < records.length && trackCount < trackPoints.length; i++) {
      if (records[i].position_lat !== undefined && records[i].position_long !== undefined) {
        if (i <= brushSelection.startIndex) startTrackIdx = trackCount;
        if (i <= brushSelection.endIndex) endTrackIdx = trackCount;
        trackCount++;
      }
    }

    // Extract coordinates for the selected segment
    const coordinates = trackPoints
      .slice(startTrackIdx, endTrackIdx + 1)
      .map(p => [p.lng, p.lat]);

    if (coordinates.length < 2) return null;

    return {
      type: 'Feature' as const,
      properties: {},
      geometry: {
        type: 'LineString' as const,
        coordinates,
      },
    };
  }, [brushSelection, trackPoints, records]);

  // Build a map from record index to track point index for hover sync
  const recordToTrackPointMap = useMemo(() => {
    const map = new Map<number, number>();
    let trackIdx = 0;
    for (let i = 0; i < records.length && trackIdx < trackPoints.length; i++) {
      const record = records[i];
      if (record.position_lat !== undefined && record.position_long !== undefined) {
        // This record has GPS data, match it to trackPoints
        map.set(i, trackIdx);
        trackIdx++;
      }
    }
    return map;
  }, [records, trackPoints]);

  // Get the track point for the currently hovered record
  const hoveredTrackPoint = useMemo(() => {
    if (hoveredRecordIndex === null) return null;
    const trackPointIdx = recordToTrackPointMap.get(hoveredRecordIndex);
    if (trackPointIdx !== undefined) {
      return trackPoints[trackPointIdx];
    }
    // If hovered record doesn't have GPS, find nearest track point
    const record = records[hoveredRecordIndex];
    if (!record) return null;
    const recordTime = new Date(record.timestamp).getTime();
    let nearestIdx = 0;
    let nearestDiff = Infinity;
    for (let i = 0; i < trackPoints.length; i++) {
      const diff = Math.abs(new Date(trackPoints[i].timestamp).getTime() - recordTime);
      if (diff < nearestDiff) {
        nearestDiff = diff;
        nearestIdx = i;
      }
    }
    return trackPoints[nearestIdx];
  }, [hoveredRecordIndex, recordToTrackPointMap, trackPoints, records]);

  // Update current style when config changes
  useEffect(() => {
    if (config?.map?.style && config.map.style !== currentStyle) {
      setCurrentStyle(config.map.style);
    }
  }, [config?.map?.style]);

  useEffect(() => {
    if (!mapContainer.current || trackPoints.length === 0) return;

    // Calculate bounds
    const lngs = trackPoints.map(p => p.lng);
    const lats = trackPoints.map(p => p.lat);
    const bounds = new maplibregl.LngLatBounds(
      [Math.min(...lngs), Math.min(...lats)],
      [Math.max(...lngs), Math.max(...lats)]
    );

    // Get style configuration - use Mapbox if token provided
    const mapboxToken = config?.map?.mapboxToken;
    const style = getMapStyle(currentStyle, mapboxToken);

    // Initialize map with optional Mapbox transform request for authentication
    const mapOptions: maplibregl.MapOptions = {
      container: mapContainer.current,
      style,
      bounds: bounds,
      fitBoundsOptions: { padding: 40 },
    };

    // Add Mapbox authentication if token provided
    if (mapboxToken) {
      mapOptions.transformRequest = (url: string) => {
        if (url.startsWith('mapbox://')) {
          // Transform mapbox:// URLs to actual API URLs
          const path = url.replace('mapbox://', '');
          return {
            url: `https://api.mapbox.com/${path}?access_token=${mapboxToken}`,
          };
        }
        if (url.includes('api.mapbox.com') && !url.includes('access_token')) {
          return {
            url: `${url}${url.includes('?') ? '&' : '?'}access_token=${mapboxToken}`,
          };
        }
        return { url };
      };
    }

    map.current = new maplibregl.Map(mapOptions);

    // Add navigation controls
    map.current.addControl(new maplibregl.NavigationControl(), 'top-right');

    // Add track when map loads
    map.current.on('load', () => {
      if (!map.current) return;

      // Convert track points to GeoJSON
      const coordinates = trackPoints.map(p => [p.lng, p.lat]);

      // Add track line source
      map.current.addSource('track', {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates,
          },
        },
      });

      // Track line style adapts to map style
      const isDark = currentStyle === 'dark' || currentStyle === 'satellite' || currentStyle === 'satellite-streets';
      const trackColor = isDark ? '#60a5fa' : '#2563eb';
      const trackOutline = isDark ? '#1e3a5f' : '#ffffff';

      // Add track outline for visibility
      map.current.addLayer({
        id: 'track-outline',
        type: 'line',
        source: 'track',
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': trackOutline,
          'line-width': 7,
          'line-opacity': 0.6,
        },
      });

      // Add track line layer
      map.current.addLayer({
        id: 'track-line',
        type: 'line',
        source: 'track',
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': trackColor,
          'line-width': 4,
          'line-opacity': 0.9,
        },
      });

      // Add start marker
      const startPoint = trackPoints[0];
      new maplibregl.Marker({ color: '#22c55e' })
        .setLngLat([startPoint.lng, startPoint.lat])
        .setPopup(new maplibregl.Popup().setText('Start'))
        .addTo(map.current);

      // Add end marker
      const endPoint = trackPoints[trackPoints.length - 1];
      new maplibregl.Marker({ color: '#ef4444' })
        .setLngLat([endPoint.lng, endPoint.lat])
        .setPopup(new maplibregl.Popup().setText('Finish'))
        .addTo(map.current);

      // Add invisible wider line for easier hover detection
      map.current.addLayer({
        id: 'track-hover-area',
        type: 'line',
        source: 'track',
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': 'transparent',
          'line-width': 20, // Wide invisible line for easier hovering
        },
      });

      // Handle mouse move over track for hover sync
      map.current.on('mousemove', 'track-hover-area', (e) => {
        if (!e.lngLat || trackPoints.length === 0) return;

        // Find nearest track point to cursor
        const cursorLng = e.lngLat.lng;
        const cursorLat = e.lngLat.lat;
        let nearestIdx = 0;
        let nearestDist = Infinity;

        for (let i = 0; i < trackPoints.length; i++) {
          const dx = trackPoints[i].lng - cursorLng;
          const dy = trackPoints[i].lat - cursorLat;
          const dist = dx * dx + dy * dy;
          if (dist < nearestDist) {
            nearestDist = dist;
            nearestIdx = i;
          }
        }

        // Find the record index for this track point
        // Track points are in order, so we can find the corresponding record
        let recordIdx = 0;
        let trackCount = 0;
        for (let i = 0; i < records.length; i++) {
          if (records[i].position_lat !== undefined && records[i].position_long !== undefined) {
            if (trackCount === nearestIdx) {
              recordIdx = i;
              break;
            }
            trackCount++;
          }
        }

        setHoveredRecord(recordIdx);

        // Change cursor to pointer on track
        if (map.current) {
          map.current.getCanvas().style.cursor = 'pointer';
        }
      });

      // Clear hover when leaving track
      map.current.on('mouseleave', 'track-hover-area', () => {
        setHoveredRecord(null);
        if (map.current) {
          map.current.getCanvas().style.cursor = '';
        }
      });

      // Add colored track segments source (empty initially, will be updated)
      map.current.addSource('colored-track', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: [],
        },
      });

      // Add colored track layer (renders individual colored segments)
      map.current.addLayer({
        id: 'colored-track-line',
        type: 'line',
        source: 'colored-track',
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 4,
          'line-opacity': 0.9,
        },
      }, 'track-hover-area'); // Insert below hover area

      // Add brush selection highlight source
      map.current.addSource('brush-selection', {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: [],
          },
        },
      });

      // Add brush selection highlight layer (thicker, bright line)
      map.current.addLayer({
        id: 'brush-selection-line',
        type: 'line',
        source: 'brush-selection',
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': '#fbbf24', // Amber/yellow for visibility
          'line-width': 6,
          'line-opacity': 0.9,
        },
      });
    });

    // Cleanup
    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, [trackPoints, currentStyle, config?.map?.mapboxToken]);

  // Update brush selection highlight on map
  useEffect(() => {
    if (!map.current) return;

    const source = map.current.getSource('brush-selection') as maplibregl.GeoJSONSource;
    if (!source) return;

    if (brushSelectionGeoJSON) {
      source.setData(brushSelectionGeoJSON);
      // Make the layer visible
      map.current.setLayoutProperty('brush-selection-line', 'visibility', 'visible');
    } else {
      // Hide the layer when no selection
      source.setData({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [] } });
      map.current.setLayoutProperty('brush-selection-line', 'visibility', 'none');
    }
  }, [brushSelectionGeoJSON]);

  // Update colored track when color mode or data changes
  useEffect(() => {
    if (!map.current) return;

    const source = map.current.getSource('colored-track') as maplibregl.GeoJSONSource;
    if (!source) return;

    // Update colored track data
    if (coloredTrackGeoJSON) {
      source.setData(coloredTrackGeoJSON);
    } else {
      source.setData({ type: 'FeatureCollection', features: [] });
    }

    // Toggle layer visibility based on mode
    const solidLayer = map.current.getLayer('track-line');
    const coloredLayer = map.current.getLayer('colored-track-line');

    if (solidLayer && coloredLayer) {
      if (trackColorMode === 'solid') {
        map.current.setLayoutProperty('track-line', 'visibility', 'visible');
        map.current.setLayoutProperty('colored-track-line', 'visibility', 'none');
      } else {
        map.current.setLayoutProperty('track-line', 'visibility', 'none');
        map.current.setLayoutProperty('colored-track-line', 'visibility', 'visible');
      }
    }
  }, [coloredTrackGeoJSON, trackColorMode]);

  // Update hover marker when hoveredTrackPoint changes (from chart hover)
  useEffect(() => {
    if (!map.current) return;

    if (hoveredTrackPoint) {
      // Create or update hover marker
      if (!hoverMarker.current) {
        // Create a pulsing marker element
        const el = document.createElement('div');
        el.className = 'hover-marker';
        el.style.cssText = `
          width: 16px;
          height: 16px;
          background: var(--vscode-textLink-foreground, #3794ff);
          border: 2px solid white;
          border-radius: 50%;
          box-shadow: 0 0 0 2px var(--vscode-textLink-foreground, #3794ff), 0 2px 4px rgba(0,0,0,0.3);
          cursor: pointer;
        `;
        hoverMarker.current = new maplibregl.Marker({ element: el, anchor: 'center' })
          .setLngLat([hoveredTrackPoint.lng, hoveredTrackPoint.lat])
          .addTo(map.current);
      } else {
        hoverMarker.current.setLngLat([hoveredTrackPoint.lng, hoveredTrackPoint.lat]);
      }
    } else {
      // Remove hover marker
      if (hoverMarker.current) {
        hoverMarker.current.remove();
        hoverMarker.current = null;
      }
    }
  }, [hoveredTrackPoint]);

  const handleStyleChange = (style: MapStyle) => {
    setCurrentStyle(style);
    setShowStylePicker(false);
  };

  const handleColorModeChange = (mode: TrackColorMode) => {
    setTrackColorMode(mode);
    setShowColorPicker(false);
  };

  // Get current color mode display info
  const currentColorOption = TRACK_COLOR_OPTIONS.find(o => o.id === trackColorMode) || TRACK_COLOR_OPTIONS[0];

  // Get scale info for legend
  const getLegendLabels = () => {
    const stats = colorScaleStats[trackColorMode === 'heartRate' ? 'heartRate' : trackColorMode as keyof typeof colorScaleStats];
    if (!stats) return { min: '0', max: '100', unit: '' };

    switch (trackColorMode) {
      case 'speed':
        return { min: `${(stats.min * 3.6).toFixed(0)}`, max: `${(stats.max * 3.6).toFixed(0)}`, unit: 'km/h' };
      case 'heartRate':
        return { min: `${Math.round(stats.min)}`, max: `${Math.round(stats.max)}`, unit: 'bpm' };
      case 'elevation':
        return { min: `${Math.round(stats.min)}`, max: `${Math.round(stats.max)}`, unit: 'm' };
      case 'power':
        return { min: `${Math.round(stats.min)}`, max: `${Math.round(stats.max)}`, unit: 'W' };
      default:
        return { min: '0', max: '100', unit: '' };
    }
  };

  if (trackPoints.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-vscode-muted">
        No GPS data available
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="w-full h-full" />

      {/* Style Picker Button */}
      <div className="absolute top-2 left-2 z-10">
        <button
          onClick={() => { setShowStylePicker(!showStylePicker); setShowColorPicker(false); }}
          className="px-3 py-1.5 bg-[color:var(--vscode-editor-background)] border border-[color:var(--vscode-panel-border)] rounded text-sm hover:bg-[color:var(--vscode-list-hoverBackground)] flex items-center gap-2"
          title="Change map style"
        >
          <span>🗺️</span>
          <span>{FREE_STYLES[currentStyle].name}</span>
          {config?.map?.mapboxToken && <span className="text-xs opacity-60">(Mapbox)</span>}
        </button>

        {/* Style Picker Dropdown */}
        {showStylePicker && (
          <div className="absolute top-full left-0 mt-1 bg-[color:var(--vscode-editor-background)] border border-[color:var(--vscode-panel-border)] rounded shadow-lg min-w-[160px]">
            {(Object.keys(FREE_STYLES) as MapStyle[]).map((style) => (
              <button
                key={style}
                onClick={() => handleStyleChange(style)}
                className={`w-full px-3 py-2 text-left text-sm hover:bg-[color:var(--vscode-list-hoverBackground)] flex items-center gap-2 ${
                  style === currentStyle ? 'bg-[color:var(--vscode-list-activeSelectionBackground)]' : ''
                }`}
              >
                <span>{style === currentStyle ? '✓' : ' '}</span>
                <span>{FREE_STYLES[style].name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Track Color Mode Picker */}
      {availableColorModes.length > 1 && (
        <div className="absolute top-2 left-40 z-10">
          <button
            onClick={() => { setShowColorPicker(!showColorPicker); setShowStylePicker(false); }}
            className="px-3 py-1.5 bg-[color:var(--vscode-editor-background)] border border-[color:var(--vscode-panel-border)] rounded text-sm hover:bg-[color:var(--vscode-list-hoverBackground)] flex items-center gap-2"
            title="Track coloring mode"
          >
            <span>{currentColorOption.icon}</span>
            <span>{currentColorOption.name}</span>
          </button>

          {/* Color Mode Dropdown */}
          {showColorPicker && (
            <div className="absolute top-full left-0 mt-1 bg-[color:var(--vscode-editor-background)] border border-[color:var(--vscode-panel-border)] rounded shadow-lg min-w-[140px]">
              {availableColorModes.map((option) => (
                <button
                  key={option.id}
                  onClick={() => handleColorModeChange(option.id)}
                  className={`w-full px-3 py-2 text-left text-sm hover:bg-[color:var(--vscode-list-hoverBackground)] flex items-center gap-2 ${
                    option.id === trackColorMode ? 'bg-[color:var(--vscode-list-activeSelectionBackground)]' : ''
                  }`}
                >
                  <span>{option.icon}</span>
                  <span>{option.name}</span>
                  {option.id === trackColorMode && <span className="ml-auto">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Color Legend */}
      {trackColorMode !== 'solid' && (
        <div className="absolute bottom-6 left-2 z-10 bg-[color:var(--vscode-editor-background)] border border-[color:var(--vscode-panel-border)] rounded p-2">
          <div className="text-xs mb-1 text-center opacity-80">{currentColorOption.name}</div>
          <div className="flex items-center gap-1">
            <span className="text-xs">{getLegendLabels().min}</span>
            <div
              className="w-24 h-3 rounded"
              style={{
                background: 'linear-gradient(to right, hsl(240, 80%, 50%), hsl(120, 80%, 50%), hsl(0, 80%, 50%))',
              }}
            />
            <span className="text-xs">{getLegendLabels().max}</span>
            <span className="text-xs opacity-60 ml-1">{getLegendLabels().unit}</span>
          </div>
        </div>
      )}
    </div>
  );
}
