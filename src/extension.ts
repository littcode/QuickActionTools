import type { ExtensionContext } from 'vscode';

import { registerAddToCodexThread } from './features/addToCodexThread';
import { registerEditorLayout } from './features/editorLayout';
import { registerOpenGitChanges } from './features/openGitChanges';
import { registerOpenRecent } from './features/openRecent';
import { registerToggleTerminal } from './features/toggleTerminal';

export function activate(context: ExtensionContext): void {
  registerAddToCodexThread(context);
  registerOpenRecent(context);
  registerOpenGitChanges(context);
  registerToggleTerminal(context);
  registerEditorLayout(context);
}

export function deactivate(): void {}
