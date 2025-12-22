/**
 * Hook for VS Code webview communication
 */

import { useEffect } from 'react';
import { vscode } from '../lib/vscode';
import { useFitStore } from '../stores/fitStore';
import type { ExtensionToWebviewMessage } from '../../../src/types/messages';

/**
 * Hook to handle VS Code message passing
 */
export function useVSCode() {
  const {
    setData,
    setConfig,
    setError,
    setExporting,
    setExportSuccess,
    setExportError,
  } = useFitStore();

  useEffect(() => {
    console.log('[FIT Viewer] useVSCode hook mounting');

    // Handle messages from extension
    const handleMessage = (event: MessageEvent<ExtensionToWebviewMessage>) => {
      const message = event.data;
      console.log('[FIT Viewer] Received message:', message.type, message);

      switch (message.type) {
        case 'fitData':
          setData(message.payload);
          break;

        case 'config':
          setConfig(message.payload);
          break;

        case 'exportStarted':
          setExporting(message.format);
          break;

        case 'exportCompleted':
          setExportSuccess(message.format, message.path);
          break;

        case 'exportFailed':
          setExportError(message.format, message.error);
          break;

        case 'error':
          setError(message.message);
          break;
      }
    };

    window.addEventListener('message', handleMessage);
    console.log('[FIT Viewer] Message listener added');

    // Signal ready to receive data
    console.log('[FIT Viewer] Signaling ready to extension');
    vscode.signalReady();

    return () => {
      console.log('[FIT Viewer] useVSCode hook unmounting');
      window.removeEventListener('message', handleMessage);
    };
  }, [setData, setConfig, setError, setExporting, setExportSuccess, setExportError]);

  return { vscode };
}
