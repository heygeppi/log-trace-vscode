import * as vscode from 'vscode';
import { LogTrace } from './logTrace';

export function activate(context: vscode.ExtensionContext) {
  console.log('Log Trace extension activated');

  // Command: Merge Selected Files
  const mergeFilesCmd = vscode.commands.registerCommand('logTrace.mergeFiles', async (uri: vscode.Uri, uris: vscode.Uri[]) => {
    const files = uris && uris.length > 0 ? uris : (uri ? [uri] : []);
    if (files.length === 0) {
      const picked = await vscode.window.showOpenDialog({
        canSelectMany: true,
        filters: { 'Log files': ['log', 'gz', 'txt', 'out'] },
        title: 'Select log files to merge'
      });
      if (!picked || picked.length === 0) { return; }
      await mergeAndShow(picked);
    } else {
      await mergeAndShow(files);
    }
  });

  // Command: Merge Files with Pattern
  const mergeWithPatternCmd = vscode.commands.registerCommand('logTrace.mergeWithPattern', async (uri: vscode.Uri, uris: vscode.Uri[]) => {
    const files = uris && uris.length > 0 ? uris : (uri ? [uri] : []);
    const pattern = await vscode.window.showInputBox({
      prompt: 'Enter request ID or pattern to filter',
      placeHolder: 'e.g., req-123, user-456, error',
      validateInput: value => value && value.length > 0 ? null : 'Pattern is required'
    });
    if (!pattern) { return; }
    if (files.length === 0) {
      const picked = await vscode.window.showOpenDialog({
        canSelectMany: true,
        filters: { 'Log files': ['log', 'gz', 'txt', 'out'] },
        title: 'Select log files to merge'
      });
      if (!picked || picked.length === 0) { return; }
      await mergeAndShow(picked, pattern);
    } else {
      await mergeAndShow(files, pattern);
    }
  });

  // Command: Trace Request ID (full wizard)
  const traceRequestCmd = vscode.commands.registerCommand('logTrace.traceRequest', async () => {
    const pattern = await vscode.window.showInputBox({
      prompt: 'Enter request ID or pattern to trace',
      placeHolder: 'e.g., req-123, user-456, error',
      validateInput: value => value && value.length > 0 ? null : 'Pattern is required'
    });
    if (!pattern) { return; }

    const picked = await vscode.window.showOpenDialog({
      canSelectMany: true,
      filters: { 'Log files': ['log', 'gz', 'txt', 'out'] },
      title: 'Select log files to search'
    });
    if (!picked || picked.length === 0) { return; }

    await mergeAndShow(picked, pattern);
  });

  async function mergeAndShow(files: vscode.Uri[], pattern?: string) {
    await vscode.window.withProgress({
      location: vscode.ProgressLocation.Notification,
      title: 'Log Trace: Merging logs...',
      cancellable: false
    }, async () => {
      const config = vscode.workspace.getConfiguration('logTrace');
      const defaultTimezone = config.get<string>('defaultTimezone') || 'UTC';

      const tracer = new LogTrace({ timezone: defaultTimezone });
      const results = await tracer.mergeFiles(
        files.map(f => f.fsPath),
        pattern
      );

      if (results.length === 0) {
        vscode.window.showInformationMessage(`Log Trace: No matching lines found${pattern ? ` for "${pattern}"` : ''}`);
        return;
      }

      // Create virtual document
      const content = results.map(r => 
        `[${r.timestamp}] [${r.source}] ${r.line}`
      ).join('\n');

      const doc = await vscode.workspace.openTextDocument({
        content,
        language: 'log'
      });
      await vscode.window.showTextDocument(doc, { preview: false });
      
      vscode.window.showInformationMessage(`Log Trace: Found ${results.length} matching lines`);
    });
  }

  context.subscriptions.push(mergeFilesCmd, mergeWithPatternCmd, traceRequestCmd);
}

export function deactivate() {}
