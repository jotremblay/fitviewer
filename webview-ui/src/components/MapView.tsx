/**
 * Map View Component
 * Displays GPS track using MapLibre GL JS with multiple style options
 */

import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useFitStore } from '../stores/fitStore';
import type { MapStyle } from '../../../src/types/messages';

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
  const { trackPoints, config } = useFitStore();
  const [currentStyle, setCurrentStyle] = useState<MapStyle>(config?.map?.style || 'streets');
  const [showStylePicker, setShowStylePicker] = useState(false);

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
    });

    // Cleanup
    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, [trackPoints, currentStyle, config?.map?.mapboxToken]);

  const handleStyleChange = (style: MapStyle) => {
    setCurrentStyle(style);
    setShowStylePicker(false);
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
          onClick={() => setShowStylePicker(!showStylePicker)}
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
    </div>
  );
}
