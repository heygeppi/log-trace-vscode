import * as vscode from 'vscode';
import { LogTrace } from './logTrace';

const FEEDBACK_INTERVAL = 15; // ask again every N uses after the first prompt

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

      // Stable copy affordance: append a copy command block so power users can pipe the result to files
      const copyHint = results.length > 0
        ? `\n\n---\nTip: Ctrl+Shift+C / Cmd+Shift+C copies the merged view. For large results, save it as a new file via File > Save As.`
        : '';
      const doc = await vscode.workspace.openTextDocument({
        content: content + copyHint,
        language: 'log'
      });
      await vscode.window.showTextDocument(doc, { preview: false });
      
      vscode.window.showInformationMessage(`Log Trace: Found ${results.length} matching lines`);

      // Gentle prompt for feedback (first time after 3 uses, then every FEEDBACK_INTERVAL uses)
      const feedbackState = context.globalState.get<{ count: number; askedAt: number; nextAskAt: number; asked: boolean }>('logTrace.feedback') || { count: 0, askedAt: 0, nextAskAt: 3, asked: false };
      feedbackState.count++;
      // Ask on the 3rd use, then again every FEEDBACK_INTERVAL uses; in between, stay quiet.
      const shouldAsk = feedbackState.count === 3 ||
        (feedbackState.count > 3 && (feedbackState.count - 3) % FEEDBACK_INTERVAL === 0);
      if (shouldAsk) {
        feedbackState.askedAt = feedbackState.count;
        const choice = await vscode.window.showInformationMessage(
          'Log Trace: thanks for merging your logs! If this saves you time, a ⭐ on GitHub or a quick Marketplace review would help others find it. What do you use it for?',
          'Open GitHub Issue', 'Marketplace Review', 'Not now'
        );
        if (choice === 'Open GitHub Issue') {
          vscode.env.openExternal(vscode.Uri.parse('https://github.com/heygeppi/log-trace-vscode/issues/new?template=feedback.yml'));
        } else if (choice === 'Marketplace Review') {
          vscode.env.openExternal(vscode.Uri.parse('https://marketplace.visualstudio.com/items?itemName=heygeppi.log-trace-vscode&ssr=false#review-details'));
        }
      }
      await context.globalState.update('logTrace.feedback', feedbackState);
    });
  }

  context.subscriptions.push(mergeFilesCmd, mergeWithPatternCmd, traceRequestCmd);
}

export function deactivate() {}
