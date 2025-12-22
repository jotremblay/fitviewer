/**
 * Keyboard Shortcuts Hook
 * Provides keyboard navigation and actions for the dashboard
 */

import { useEffect, useCallback } from 'react';
import { useFitStore } from '../stores/fitStore';

interface KeyboardShortcutsOptions {
  onShowHelp?: () => void;
  onToggleExport?: () => void;
}

/**
 * Keyboard shortcut definitions
 */
export const KEYBOARD_SHORTCUTS = [
  { key: '?', description: 'Show keyboard shortcuts' },
  { key: 'e', description: 'Open export panel' },
  { key: '←/→', description: 'Navigate through data points' },
  { key: 'Shift + ←/→', description: 'Jump 10% through activity' },
  { key: 'Home/End', description: 'Jump to start/end' },
  { key: 'Escape', description: 'Clear selection' },
];

export default function useKeyboardShortcuts(options: KeyboardShortcutsOptions = {}) {
  const { records, hoveredRecordIndex, setHoveredRecord, setBrushSelection } = useFitStore();

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Skip if user is typing in an input
    if (
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement
    ) {
      return;
    }

    const totalRecords = records.length;
    if (totalRecords === 0) return;

    const currentIndex = hoveredRecordIndex ?? 0;
    const step = event.shiftKey ? Math.floor(totalRecords * 0.1) : 1;

    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        setHoveredRecord(Math.max(0, currentIndex - step));
        break;

      case 'ArrowRight':
        event.preventDefault();
        setHoveredRecord(Math.min(totalRecords - 1, currentIndex + step));
        break;

      case 'Home':
        event.preventDefault();
        setHoveredRecord(0);
        break;

      case 'End':
        event.preventDefault();
        setHoveredRecord(totalRecords - 1);
        break;

      case 'Escape':
        event.preventDefault();
        setHoveredRecord(null);
        setBrushSelection(null);
        break;

      case '?':
        event.preventDefault();
        options.onShowHelp?.();
        break;

      case 'e':
      case 'E':
        if (!event.ctrlKey && !event.metaKey) {
          event.preventDefault();
          options.onToggleExport?.();
        }
        break;

      default:
        // No action for other keys
        break;
    }
  }, [records.length, hoveredRecordIndex, setHoveredRecord, setBrushSelection, options]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
