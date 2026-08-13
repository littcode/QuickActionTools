import * as vscode from 'vscode';

export const MAXIMIZE_EDITOR_COMMAND = 'quickActionTools.maximizeEditor';
export const RESTORE_SIDE_BARS_COMMAND = 'quickActionTools.restoreSideBars';

const MAXIMIZE_EDITOR_WORKBENCH_COMMAND =
  'workbench.action.maximizeEditorHideSidebar';
const TOGGLE_SIDE_BAR_WORKBENCH_COMMAND =
  'workbench.action.toggleSidebarVisibility';
const TOGGLE_AUXILIARY_BAR_WORKBENCH_COMMAND =
  'workbench.action.toggleAuxiliaryBar';
const MAXIMIZE_EDITOR_ERROR_MESSAGE =
  'Quick Action Tools could not maximize the editor.';
const RESTORE_SIDE_BARS_ERROR_MESSAGE =
  'Quick Action Tools could not restore the side bars.';

export interface EditorLayoutDependencies {
  readonly executeCommand: (command: string) => Thenable<unknown>;
  readonly showErrorMessage: (message: string) => Thenable<unknown>;
}

const defaultEditorLayoutDependencies: EditorLayoutDependencies = {
  executeCommand: (command) => vscode.commands.executeCommand(command),
  showErrorMessage: (message) => vscode.window.showErrorMessage(message),
};

export async function maximizeEditor(
  dependencies: EditorLayoutDependencies = defaultEditorLayoutDependencies,
): Promise<void> {
  try {
    await dependencies.executeCommand(MAXIMIZE_EDITOR_WORKBENCH_COMMAND);
  } catch {
    await dependencies.showErrorMessage(MAXIMIZE_EDITOR_ERROR_MESSAGE);
  }
}

export async function restoreSideBars(
  dependencies: EditorLayoutDependencies = defaultEditorLayoutDependencies,
): Promise<void> {
  try {
    await dependencies.executeCommand(TOGGLE_SIDE_BAR_WORKBENCH_COMMAND);
    await dependencies.executeCommand(TOGGLE_AUXILIARY_BAR_WORKBENCH_COMMAND);
  } catch {
    await dependencies.showErrorMessage(RESTORE_SIDE_BARS_ERROR_MESSAGE);
  }
}

export function registerEditorLayout(
  context: vscode.ExtensionContext,
): void {
  const maximizeEditorCommand = vscode.commands.registerCommand(
    MAXIMIZE_EDITOR_COMMAND,
    () => maximizeEditor(),
  );
  const restoreSideBarsCommand = vscode.commands.registerCommand(
    RESTORE_SIDE_BARS_COMMAND,
    () => restoreSideBars(),
  );

  context.subscriptions.push(
    maximizeEditorCommand,
    restoreSideBarsCommand,
  );
}
