/**
 * Keyboard Help Modal
 * Displays available keyboard shortcuts
 */

import { KEYBOARD_SHORTCUTS } from '../hooks/useKeyboardShortcuts';

interface KeyboardHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function KeyboardHelpModal({ isOpen, onClose }: KeyboardHelpModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={onClose}
    >
      <div
        className="bg-[color:var(--vscode-editor-background)] border border-[color:var(--vscode-panel-border)] rounded-lg shadow-xl max-w-md w-full mx-4 p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Keyboard Shortcuts</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-[color:var(--vscode-list-hoverBackground)] rounded"
            title="Close (Escape)"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="space-y-3">
          {KEYBOARD_SHORTCUTS.map(({ key, description }) => (
            <div key={key} className="flex items-center justify-between">
              <span className="text-[color:var(--vscode-descriptionForeground)]">
                {description}
              </span>
              <kbd className="px-2 py-1 bg-[color:var(--vscode-input-background)] border border-[color:var(--vscode-input-border)] rounded text-sm font-mono">
                {key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-[color:var(--vscode-panel-border)]">
          <h3 className="text-sm font-medium mb-2">Mouse Interactions</h3>
          <div className="space-y-2 text-sm text-[color:var(--vscode-descriptionForeground)]">
            <div className="flex items-center justify-between">
              <span>Select time range</span>
              <span className="text-[color:var(--vscode-foreground)]">Click + Drag on chart</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Reset selection</span>
              <span className="text-[color:var(--vscode-foreground)]">Double-click on chart</span>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-[color:var(--vscode-panel-border)] text-center">
          <span className="text-sm text-[color:var(--vscode-descriptionForeground)]">
            Press <kbd className="px-1.5 py-0.5 bg-[color:var(--vscode-input-background)] border border-[color:var(--vscode-input-border)] rounded text-xs font-mono">?</kbd> anytime to show this help
          </span>
        </div>
      </div>
    </div>
  );
}
