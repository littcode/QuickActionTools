import * as vscode from 'vscode';

import { getWorkspacePresentation } from './workspacePresentation';

export const OPEN_RECENT_COMMAND = 'quickActionTools.openRecent';

const OPEN_RECENT_WORKBENCH_COMMAND = 'workbench.action.openRecent';
const OPEN_RECENT_ERROR_MESSAGE =
  'Quick Action Tools could not open recent items.';
const STATUS_BAR_CONFIGURATION = 'showInStatusBar';
const CONFIGURATION_SECTION = 'quickActionTools.openRecent';

export interface OpenRecentDependencies {
  readonly executeCommand: (command: string) => Thenable<unknown>;
  readonly showErrorMessage: (message: string) => Thenable<unknown>;
}

const defaultOpenRecentDependencies: OpenRecentDependencies = {
  executeCommand: (command) => vscode.commands.executeCommand(command),
  showErrorMessage: (message) => vscode.window.showErrorMessage(message),
};

export async function openRecent(
  dependencies: OpenRecentDependencies = defaultOpenRecentDependencies,
): Promise<void> {
  try {
    await dependencies.executeCommand(OPEN_RECENT_WORKBENCH_COMMAND);
  } catch {
    await dependencies.showErrorMessage(OPEN_RECENT_ERROR_MESSAGE);
  }
}

function updateStatusBarPresentation(item: vscode.StatusBarItem): void {
  const presentation = getWorkspacePresentation({
    name: vscode.workspace.name,
    workspaceFile: vscode.workspace.workspaceFile,
    workspaceFolders: vscode.workspace.workspaceFolders,
  });

  item.text = presentation.hasWorkspace
    ? `$(folder) ${presentation.name}`
    : `$(folder-opened) ${presentation.name}`;
  item.tooltip = presentation.tooltip;
}

function updateStatusBarVisibility(item: vscode.StatusBarItem): void {
  const visible = vscode.workspace
    .getConfiguration(CONFIGURATION_SECTION)
    .get<boolean>(STATUS_BAR_CONFIGURATION, true);

  if (visible) {
    item.show();
  } else {
    item.hide();
  }
}

export function registerOpenRecent(context: vscode.ExtensionContext): void {
  const command = vscode.commands.registerCommand(OPEN_RECENT_COMMAND, () =>
    openRecent(),
  );
  const statusBarItem = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Left,
    Number.MAX_SAFE_INTEGER,
  );

  statusBarItem.name = 'Open Recent';
  statusBarItem.command = OPEN_RECENT_COMMAND;
  updateStatusBarPresentation(statusBarItem);
  updateStatusBarVisibility(statusBarItem);

  const configurationListener = vscode.workspace.onDidChangeConfiguration(
    (event) => {
      if (
        event.affectsConfiguration(
          `${CONFIGURATION_SECTION}.${STATUS_BAR_CONFIGURATION}`,
        )
      ) {
        updateStatusBarVisibility(statusBarItem);
      }
    },
  );
  const workspaceListener = vscode.workspace.onDidChangeWorkspaceFolders(() => {
    updateStatusBarPresentation(statusBarItem);
  });

  context.subscriptions.push(
    command,
    statusBarItem,
    configurationListener,
    workspaceListener,
  );
}
