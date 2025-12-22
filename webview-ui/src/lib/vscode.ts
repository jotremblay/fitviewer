/**
 * VS Code API wrapper for webview
 * Provides typed interface for communication with extension
 */

import type { WebviewToExtensionMessage, WebviewState } from '../../../src/types/messages';

/**
 * VS Code API interface
 */
interface VsCodeApi {
  postMessage(message: WebviewToExtensionMessage): void;
  getState(): WebviewState | undefined;
  setState(state: WebviewState): void;
}

/**
 * Acquire the VS Code API (only available in webview context)
 */
declare function acquireVsCodeApi(): VsCodeApi;

/**
 * Singleton wrapper for VS Code API
 */
class VsCodeApiWrapper {
  private readonly api: VsCodeApi | undefined;

  constructor() {
    // Only acquire if running in VS Code webview
    if (typeof acquireVsCodeApi === 'function') {
      this.api = acquireVsCodeApi();
    }
  }

  /**
   * Check if we're running in a VS Code webview
   */
  get isVsCode(): boolean {
    return this.api !== undefined;
  }

  /**
   * Post a message to the extension
   */
  postMessage(message: WebviewToExtensionMessage): void {
    if (this.api) {
      this.api.postMessage(message);
    } else {
      console.log('[Dev] Would send message:', message);
    }
  }

  /**
   * Get persisted webview state
   */
  getState(): WebviewState | undefined {
    return this.api?.getState();
  }

  /**
   * Set persisted webview state
   */
  setState(state: WebviewState): void {
    this.api?.setState(state);
  }

  /**
   * Request an export in the specified format
   */
  requestExport(format: 'gpx' | 'tcx' | 'csv' | 'json'): void {
    this.postMessage({ type: 'export', format });
  }

  /**
   * Signal that the webview is ready
   */
  signalReady(): void {
    this.postMessage({ type: 'ready' });
  }

  /**
   * Request data from extension
   */
  requestData(): void {
    this.postMessage({ type: 'requestData' });
  }
}

/**
 * Singleton instance
 */
export const vscode = new VsCodeApiWrapper();
