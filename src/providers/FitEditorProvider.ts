/**
 * Custom editor provider for FIT files
 * Implements CustomReadonlyEditorProvider to display FIT data in a webview
 */

import * as vscode from 'vscode';
import * as path from 'path';
import { parseFitFile } from '../parsers/fitParser';
import { calculateSummary, extractTrackPoints, extractLapMarkers } from '../utils/calculations';
import type { ParsedFitFile, FitSummary, TrackPoint, LapMarker } from '../types/fit';
import type {
  ExtensionToWebviewMessage,
  WebviewToExtensionMessage,
  ExportFormat,
  ConfigPayload,
  FitDataPayload,
} from '../types/messages';

/**
 * Document class representing an open FIT file
 */
class FitDocument implements vscode.CustomDocument {
  constructor(
    public readonly uri: vscode.Uri,
    public readonly data: ParsedFitFile,
    public readonly summary: FitSummary,
    public readonly trackPoints: TrackPoint[],
    public readonly lapMarkers: LapMarker[]
  ) {}

  dispose(): void {
    // Clean up resources if needed
  }
}

/**
 * Provider for FIT file custom editor
 */
export class FitEditorProvider implements vscode.CustomReadonlyEditorProvider<FitDocument> {
  public static readonly viewType = 'fitviewer.fitFile';

  private activeDocument: FitDocument | undefined;
  private activeWebviewPanel: vscode.WebviewPanel | undefined;

  constructor(
    private readonly context: vscode.ExtensionContext,
    private readonly outputChannel?: vscode.OutputChannel
  ) {}

  private log(message: string): void {
    this.outputChannel?.appendLine(`[FitEditorProvider] ${message}`);
  }

  /**
   * Open a FIT file and parse it into a document
   */
  async openCustomDocument(
    uri: vscode.Uri,
    _openContext: vscode.CustomDocumentOpenContext,
    _token: vscode.CancellationToken
  ): Promise<FitDocument> {
    // Debug console logging (appears in Debug Console, not Output)
    console.log('[FitEditorProvider] openCustomDocument called');
    console.log('[FitEditorProvider] URI:', uri.fsPath);
    this.log(`Opening file: ${uri.fsPath}`);

    try {
      // Read the file
      const fileData = await vscode.workspace.fs.readFile(uri);
      const buffer = Buffer.from(fileData);
      this.log(`File size: ${buffer.length} bytes`);

      // Parse the FIT file
      this.log('Parsing FIT file...');
      const parsed = await parseFitFile(buffer);
      this.log(`Parsed: ${parsed.records.length} records, ${parsed.laps.length} laps`);

      // Calculate derived data
      const summary = calculateSummary(parsed);
      const trackPoints = extractTrackPoints(parsed);
      const lapMarkers = extractLapMarkers(parsed);

      this.log(`Summary: ${summary.sport}, ${summary.distance}m, ${summary.duration}s`);

      return new FitDocument(uri, parsed, summary, trackPoints, lapMarkers);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      this.log(`Error opening file: ${errorMsg}`);
      vscode.window.showErrorMessage(`Failed to open FIT file: ${errorMsg}`);
      throw error;
    }
  }

  /**
   * Resolve the webview for displaying the document
   */
  async resolveCustomEditor(
    document: FitDocument,
    webviewPanel: vscode.WebviewPanel,
    _token: vscode.CancellationToken
  ): Promise<void> {
    console.log('[FitEditorProvider] resolveCustomEditor called');
    console.log('[FitEditorProvider] Document URI:', document.uri.fsPath);
    this.log('Resolving custom editor...');
    this.activeDocument = document;
    this.activeWebviewPanel = webviewPanel;

    // Configure webview
    webviewPanel.webview.options = {
      enableScripts: true,
      localResourceRoots: [
        vscode.Uri.joinPath(this.context.extensionUri, 'webview-ui', 'dist'),
        vscode.Uri.joinPath(this.context.extensionUri, 'webview-ui', 'dist', 'assets'),
      ],
    };

    // Set HTML content
    const html = this.getHtmlForWebview(webviewPanel.webview);
    this.log(`HTML length: ${html.length} characters`);
    webviewPanel.webview.html = html;

    // Handle messages from webview
    webviewPanel.webview.onDidReceiveMessage(
      (message: WebviewToExtensionMessage) => {
        this.log(`Received message: ${message.type}`);
        this.handleWebviewMessage(message, document, webviewPanel);
      },
      undefined,
      this.context.subscriptions
    );

    // Handle panel disposal
    webviewPanel.onDidDispose(() => {
      this.log('Webview panel disposed');
      if (this.activeDocument === document) {
        this.activeDocument = undefined;
        this.activeWebviewPanel = undefined;
      }
    });

    this.log('Custom editor resolved successfully');
  }

  /**
   * Handle messages from the webview
   */
  private handleWebviewMessage(
    message: WebviewToExtensionMessage,
    document: FitDocument,
    webviewPanel: vscode.WebviewPanel
  ): void {
    switch (message.type) {
      case 'ready':
        this.sendDataToWebview(document, webviewPanel);
        break;
      case 'export':
        this.exportDocument(document, message.format);
        break;
      case 'requestData':
        this.sendDataToWebview(document, webviewPanel);
        break;
      case 'openExternal':
        vscode.env.openExternal(vscode.Uri.parse(message.url));
        break;
    }
  }

  /**
   * Send parsed data to the webview
   */
  private sendDataToWebview(document: FitDocument, webviewPanel: vscode.WebviewPanel): void {
    const config = this.getConfig();
    const fileName = path.basename(document.uri.fsPath);

    // Send FIT data
    const dataMessage: ExtensionToWebviewMessage = {
      type: 'fitData',
      payload: {
        summary: document.summary,
        records: document.data.records,
        trackPoints: document.trackPoints,
        laps: document.lapMarkers,
        fileName,
      } as FitDataPayload,
    };
    webviewPanel.webview.postMessage(dataMessage);

    // Send config
    const configMessage: ExtensionToWebviewMessage = {
      type: 'config',
      payload: config,
    };
    webviewPanel.webview.postMessage(configMessage);
  }

  /**
   * Get user configuration
   */
  private getConfig(): ConfigPayload {
    const config = vscode.workspace.getConfiguration('fitviewer');
    return {
      units: {
        speed: config.get('units.speed', 'km/h'),
        distance: config.get('units.distance', 'km'),
        elevation: config.get('units.elevation', 'm'),
        temperature: config.get('units.temperature', 'celsius'),
      },
      map: {
        style: config.get('map.style', 'streets'),
        mapboxToken: config.get('map.mapboxToken', ''),
      },
    };
  }

  /**
   * Generate HTML for the webview
   */
  private getHtmlForWebview(webview: vscode.Webview): string {
    // Get URIs for webview assets
    const scriptUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this.context.extensionUri, 'webview-ui', 'dist', 'assets', 'index.js')
    );
    const styleUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this.context.extensionUri, 'webview-ui', 'dist', 'assets', 'index.css')
    );

    // Debug logging for asset URIs
    console.log('[FitEditorProvider] Extension URI:', this.context.extensionUri.toString());
    console.log('[FitEditorProvider] Script URI:', scriptUri.toString());
    console.log('[FitEditorProvider] Style URI:', styleUri.toString());
    this.log(`Script URI: ${scriptUri.toString()}`);
    this.log(`Style URI: ${styleUri.toString()}`);

    // Generate nonce for CSP
    const nonce = this.getNonce();

    // Content Security Policy
    const cspSource = webview.cspSource;

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="
    default-src 'none';
    style-src ${cspSource} 'unsafe-inline';
    script-src ${cspSource} 'nonce-${nonce}';
    img-src ${cspSource} https://*.tile.openstreetmap.org https://*.tile.opentopomap.org https://server.arcgisonline.com https://*.basemaps.cartocdn.com https://api.mapbox.com data: blob:;
    font-src ${cspSource};
    connect-src https://*.tile.openstreetmap.org https://*.tile.opentopomap.org https://server.arcgisonline.com https://*.basemaps.cartocdn.com https://api.mapbox.com;
    worker-src blob:;
  ">
  <link href="${styleUri}" rel="stylesheet">
  <title>FIT Viewer</title>
  <style>
    body {
      font-family: var(--vscode-font-family, system-ui, sans-serif);
      background: var(--vscode-editor-background, #1e1e1e);
      color: var(--vscode-editor-foreground, #cccccc);
      padding: 20px;
      margin: 0;
    }
    .loading-message {
      text-align: center;
      padding: 40px;
      font-size: 14px;
    }
    .error-message {
      color: #f48771;
    }
  </style>
</head>
<body>
  <div id="root">
    <div class="loading-message">Loading FIT Viewer...</div>
  </div>
  <div id="error-display" class="loading-message error-message" style="display:none;"></div>
  <script nonce="${nonce}">
    console.log('[FIT Viewer Webview] HTML loaded');
    console.log('[FIT Viewer Webview] Root element:', document.getElementById('root'));
    window.onerror = function(msg, url, line, col, error) {
      console.error('[FIT Viewer Webview] Error:', msg, 'at', url, line, col);
      var errDiv = document.getElementById('error-display');
      errDiv.textContent = 'Error loading app: ' + msg;
      errDiv.style.display = 'block';
      return false;
    };
  </script>
  <script nonce="${nonce}" type="module" src="${scriptUri}"></script>
</body>
</html>`;
  }

  /**
   * Generate a random nonce for CSP
   */
  private getNonce(): string {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
      text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
  }

  /**
   * Export the current document from command palette
   */
  public async exportCurrentDocument(format: ExportFormat): Promise<void> {
    if (!this.activeDocument) {
      vscode.window.showErrorMessage('No FIT file is currently open');
      return;
    }
    await this.exportDocument(this.activeDocument, format);
  }

  /**
   * Export document to specified format
   */
  private async exportDocument(document: FitDocument, format: ExportFormat): Promise<void> {
    // Determine default file name
    const baseName = path.basename(document.uri.fsPath, '.fit');
    const defaultUri = vscode.Uri.file(
      path.join(path.dirname(document.uri.fsPath), `${baseName}.${format}`)
    );

    // Show save dialog
    const saveUri = await vscode.window.showSaveDialog({
      defaultUri,
      filters: this.getExportFilters(format),
    });

    if (!saveUri) {
      return; // User cancelled
    }

    try {
      // Notify webview that export started
      this.activeWebviewPanel?.webview.postMessage({
        type: 'exportStarted',
        format,
      } as ExtensionToWebviewMessage);

      // Import exporter dynamically
      const { exportToFormat } = await import('../exporters');
      const exportedData = await exportToFormat(document.data, format);

      // Write file
      await vscode.workspace.fs.writeFile(saveUri, Buffer.from(exportedData));

      // Notify success
      this.activeWebviewPanel?.webview.postMessage({
        type: 'exportCompleted',
        format,
        path: saveUri.fsPath,
      } as ExtensionToWebviewMessage);

      vscode.window.showInformationMessage(`Exported to ${saveUri.fsPath}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      this.activeWebviewPanel?.webview.postMessage({
        type: 'exportFailed',
        format,
        error: errorMessage,
      } as ExtensionToWebviewMessage);

      vscode.window.showErrorMessage(`Export failed: ${errorMessage}`);
    }
  }

  /**
   * Get file filters for save dialog
   */
  private getExportFilters(format: ExportFormat): Record<string, string[]> {
    const filters: Record<ExportFormat, Record<string, string[]>> = {
      gpx: { 'GPX Files': ['gpx'] },
      tcx: { 'TCX Files': ['tcx'] },
      csv: { 'CSV Files': ['csv'] },
      json: { 'JSON Files': ['json'] },
    };
    return filters[format];
  }
}
