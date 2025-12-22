/**
 * FIT Viewer Extension
 * Entry point for the VS Code extension
 */

import * as vscode from 'vscode';
import { FitEditorProvider } from './providers/FitEditorProvider';

// Output channel for debugging
let outputChannel: vscode.OutputChannel;

/**
 * Activate the extension
 * Called when VS Code opens a .fit file
 */
export function activate(context: vscode.ExtensionContext) {
  // Create output channel for logging
  outputChannel = vscode.window.createOutputChannel('FIT Viewer');
  outputChannel.appendLine('FIT Viewer extension activating...');

  // Create the editor provider
  const provider = new FitEditorProvider(context, outputChannel);

  // Register the custom editor provider
  const registration = vscode.window.registerCustomEditorProvider(
    FitEditorProvider.viewType,
    provider,
    {
      webviewOptions: {
        retainContextWhenHidden: true,
      },
      supportsMultipleEditorsPerDocument: false,
    }
  );
  context.subscriptions.push(registration);

  // Register command to open FIT files with our viewer
  context.subscriptions.push(
    vscode.commands.registerCommand('fitviewer.openFile', async (uri?: vscode.Uri) => {
      // If no URI provided, show file picker
      if (!uri) {
        const uris = await vscode.window.showOpenDialog({
          canSelectFiles: true,
          canSelectFolders: false,
          canSelectMany: false,
          filters: { 'FIT Files': ['fit', 'FIT'] },
          title: 'Open FIT File',
        });
        if (uris && uris.length > 0) {
          uri = uris[0];
        }
      }

      if (uri) {
        // Open with our custom editor
        await vscode.commands.executeCommand(
          'vscode.openWith',
          uri,
          FitEditorProvider.viewType
        );
      }
    })
  );

  // Register export commands
  context.subscriptions.push(
    vscode.commands.registerCommand('fitviewer.exportGpx', () => {
      provider.exportCurrentDocument('gpx');
    }),
    vscode.commands.registerCommand('fitviewer.exportTcx', () => {
      provider.exportCurrentDocument('tcx');
    }),
    vscode.commands.registerCommand('fitviewer.exportCsv', () => {
      provider.exportCurrentDocument('csv');
    }),
    vscode.commands.registerCommand('fitviewer.exportJson', () => {
      provider.exportCurrentDocument('json');
    })
  );

  outputChannel.appendLine('FIT Viewer extension activated');
}

/**
 * Deactivate the extension
 */
export function deactivate() {
  console.log('FIT Viewer extension deactivated');
}
