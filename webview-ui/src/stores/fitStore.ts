/**
 * Zustand store for FIT data state management
 */

import { create } from 'zustand';
import type { FitRecord, FitSummary, TrackPoint, LapMarker } from '../../../src/types/fit';
import type { ConfigPayload, ExportFormat } from '../../../src/types/messages';

/**
 * Brush selection range (for chart range selection)
 */
export interface BrushSelection {
  startIndex: number;
  endIndex: number;
}

/**
 * Store state interface
 */
interface FitState {
  // Data
  summary: FitSummary | null;
  records: FitRecord[];
  trackPoints: TrackPoint[];
  laps: LapMarker[];
  fileName: string | null;

  // Config
  config: ConfigPayload | null;

  // UI State
  selectedRecordIndex: number | null;
  activeTab: 'overview' | 'charts' | 'map' | 'laps';
  isLoading: boolean;
  error: string | null;

  // Cross-component synchronization state
  hoveredRecordIndex: number | null;  // For hover sync between charts and map
  brushSelection: BrushSelection | null;  // For range selection across charts

  // Export state
  exportingFormat: ExportFormat | null;
  exportSuccess: { format: ExportFormat; path: string } | null;
  exportError: { format: ExportFormat; error: string } | null;

  // Actions
  setData: (data: {
    summary: FitSummary;
    records: FitRecord[];
    trackPoints: TrackPoint[];
    laps: LapMarker[];
    fileName: string;
  }) => void;
  setConfig: (config: ConfigPayload) => void;
  setSelectedRecord: (index: number | null) => void;
  setActiveTab: (tab: 'overview' | 'charts' | 'map' | 'laps') => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setExporting: (format: ExportFormat | null) => void;
  setExportSuccess: (format: ExportFormat, path: string) => void;
  setExportError: (format: ExportFormat, error: string) => void;
  clearExportStatus: () => void;

  // Cross-component sync actions
  setHoveredRecord: (index: number | null) => void;
  setBrushSelection: (selection: BrushSelection | null) => void;
}

/**
 * Create the Zustand store
 */
export const useFitStore = create<FitState>((set) => ({
  // Initial state
  summary: null,
  records: [],
  trackPoints: [],
  laps: [],
  fileName: null,
  config: null,
  selectedRecordIndex: null,
  activeTab: 'overview',
  isLoading: true,
  error: null,
  hoveredRecordIndex: null,
  brushSelection: null,
  exportingFormat: null,
  exportSuccess: null,
  exportError: null,

  // Actions
  setData: (data) => set({
    summary: data.summary,
    records: data.records,
    trackPoints: data.trackPoints,
    laps: data.laps,
    fileName: data.fileName,
    isLoading: false,
    error: null,
  }),

  setConfig: (config) => set({ config }),

  setSelectedRecord: (index) => set({ selectedRecordIndex: index }),

  setActiveTab: (tab) => set({ activeTab: tab }),

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error, isLoading: false }),

  setExporting: (format) => set({
    exportingFormat: format,
    exportSuccess: null,
    exportError: null,
  }),

  setExportSuccess: (format, path) => set({
    exportingFormat: null,
    exportSuccess: { format, path },
    exportError: null,
  }),

  setExportError: (format, error) => set({
    exportingFormat: null,
    exportSuccess: null,
    exportError: { format, error },
  }),

  clearExportStatus: () => set({
    exportSuccess: null,
    exportError: null,
  }),

  // Cross-component sync actions
  setHoveredRecord: (index) => set({ hoveredRecordIndex: index }),
  setBrushSelection: (selection) => set({ brushSelection: selection }),
}));
