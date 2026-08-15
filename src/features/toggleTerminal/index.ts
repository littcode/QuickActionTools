import * as vscode from 'vscode';

export const TOGGLE_TERMINAL_COMMAND =
  'quickActionTools.toggleTerminal';
const TOGGLE_PANEL_COMMAND =
  'quickActionTools.togglePanel';
const TOGGLE_MAXIMIZED_AUXILIARY_BAR_COMMAND =
  'quickActionTools.toggleMaximizedAuxiliaryBar';
const TOGGLE_TERMINAL_WORKBENCH_COMMAND =
  'workbench.action.terminal.toggleTerminal';
const TOGGLE_PANEL_WORKBENCH_COMMAND =
  'workbench.action.togglePanel';
const TOGGLE_MAXIMIZED_AUXILIARY_BAR_WORKBENCH_COMMAND =
  'workbench.action.toggleMaximizedAuxiliaryBar';
const STATUS_BAR_CONFIGURATION = 'showInStatusBar';
const CONFIGURATION_SECTION = 'quickActionTools.toggleTerminal';
const STATUS_BAR_PRIORITY = 999;
const TOGGLE_PANEL_STATUS_BAR_PRIORITY = STATUS_BAR_PRIORITY - 0.1;
const TOGGLE_MAXIMIZED_AUXILIARY_BAR_STATUS_BAR_PRIORITY =
  TOGGLE_PANEL_STATUS_BAR_PRIORITY - 0.1;
const TOGGLE_TERMINAL_ERROR_MESSAGE =
  'Quick Action Tools could not toggle the Terminal.';
const TOGGLE_PANEL_ERROR_MESSAGE =
  'Quick Action Tools could not toggle the Panel.';
const TOGGLE_MAXIMIZED_AUXILIARY_BAR_ERROR_MESSAGE =
  'Quick Action Tools could not toggle the maximized Auxiliary Bar.';

export interface TerminalPanelDependencies {
  readonly executeCommand: (command: string) => Thenable<unknown>;
  readonly showErrorMessage: (message: string) => Thenable<unknown>;
}

const defaultTerminalPanelDependencies: TerminalPanelDependencies = {
  executeCommand: (command) => vscode.commands.executeCommand(command),
  showErrorMessage: (message) => vscode.window.showErrorMessage(message),
};

export async function toggleTerminal(
  dependencies: TerminalPanelDependencies =
    defaultTerminalPanelDependencies,
): Promise<void> {
  try {
    await dependencies.executeCommand(
      TOGGLE_TERMINAL_WORKBENCH_COMMAND,
    );
  } catch {
    await dependencies.showErrorMessage(
      TOGGLE_TERMINAL_ERROR_MESSAGE,
    );
  }
}

export async function togglePanel(
  dependencies: TerminalPanelDependencies =
    defaultTerminalPanelDependencies,
): Promise<void> {
  try {
    await dependencies.executeCommand(TOGGLE_PANEL_WORKBENCH_COMMAND);
  } catch {
    await dependencies.showErrorMessage(TOGGLE_PANEL_ERROR_MESSAGE);
  }
}

export async function toggleMaximizedAuxiliaryBar(
  dependencies: TerminalPanelDependencies =
    defaultTerminalPanelDependencies,
): Promise<void> {
  try {
    await dependencies.executeCommand(
      TOGGLE_MAXIMIZED_AUXILIARY_BAR_WORKBENCH_COMMAND,
    );
  } catch {
    await dependencies.showErrorMessage(
      TOGGLE_MAXIMIZED_AUXILIARY_BAR_ERROR_MESSAGE,
    );
  }
}

function updateStatusBarVisibility(
  items: readonly vscode.StatusBarItem[],
): void {
  const visible = vscode.workspace
    .getConfiguration(CONFIGURATION_SECTION)
    .get<boolean>(STATUS_BAR_CONFIGURATION, true);

  for (const item of items) {
    if (visible) {
      item.show();
    } else {
      item.hide();
    }
  }
}

export function registerToggleTerminal(
  context: vscode.ExtensionContext,
): void {
  let toggleOperation: Thenable<void> = Promise.resolve();
  const command = vscode.commands.registerCommand(
    TOGGLE_TERMINAL_COMMAND,
    () => {
      toggleOperation = toggleOperation.then(
        () => toggleTerminal(),
        () => toggleTerminal(),
      );
      return toggleOperation;
    },
  );
  const togglePanelCommand = vscode.commands.registerCommand(
    TOGGLE_PANEL_COMMAND,
    () => togglePanel(),
  );
  const toggleMaximizedAuxiliaryBarCommand =
    vscode.commands.registerCommand(
      TOGGLE_MAXIMIZED_AUXILIARY_BAR_COMMAND,
      () => toggleMaximizedAuxiliaryBar(),
    );
  const statusBarItem = vscode.window.createStatusBarItem(
    TOGGLE_TERMINAL_COMMAND,
    vscode.StatusBarAlignment.Left,
    STATUS_BAR_PRIORITY,
  );
  const togglePanelStatusBarItem = vscode.window.createStatusBarItem(
    TOGGLE_PANEL_COMMAND,
    vscode.StatusBarAlignment.Left,
    TOGGLE_PANEL_STATUS_BAR_PRIORITY,
  );
  const toggleMaximizedAuxiliaryBarStatusBarItem =
    vscode.window.createStatusBarItem(
      TOGGLE_MAXIMIZED_AUXILIARY_BAR_COMMAND,
      vscode.StatusBarAlignment.Left,
      TOGGLE_MAXIMIZED_AUXILIARY_BAR_STATUS_BAR_PRIORITY,
    );

  statusBarItem.name = 'Toggle Terminal';
  statusBarItem.text = '$(terminal) Terminal';
  statusBarItem.tooltip = 'Toggle Terminal';
  statusBarItem.command = TOGGLE_TERMINAL_COMMAND;

  togglePanelStatusBarItem.name = 'Toggle Panel';
  togglePanelStatusBarItem.text = '$(layout-panel-off)';
  togglePanelStatusBarItem.tooltip = 'Toggle Panel';
  togglePanelStatusBarItem.command = TOGGLE_PANEL_COMMAND;
  togglePanelStatusBarItem.accessibilityInformation = {
    label: 'Toggle Panel',
  };

  toggleMaximizedAuxiliaryBarStatusBarItem.name =
    'Toggle Maximized Auxiliary Bar';
  toggleMaximizedAuxiliaryBarStatusBarItem.text =
    '$(layout-sidebar-right-off)';
  toggleMaximizedAuxiliaryBarStatusBarItem.tooltip =
    'Toggle Maximized Auxiliary Bar';
  toggleMaximizedAuxiliaryBarStatusBarItem.command =
    TOGGLE_MAXIMIZED_AUXILIARY_BAR_COMMAND;
  toggleMaximizedAuxiliaryBarStatusBarItem.accessibilityInformation = {
    label: 'Toggle Maximized Auxiliary Bar',
  };

  const statusBarItems = [
    statusBarItem,
    togglePanelStatusBarItem,
    toggleMaximizedAuxiliaryBarStatusBarItem,
  ];
  updateStatusBarVisibility(statusBarItems);

  const configurationListener = vscode.workspace.onDidChangeConfiguration(
    (event) => {
      if (
        event.affectsConfiguration(
          `${CONFIGURATION_SECTION}.${STATUS_BAR_CONFIGURATION}`,
        )
      ) {
        updateStatusBarVisibility(statusBarItems);
      }
    },
  );

  context.subscriptions.push(
    command,
    togglePanelCommand,
    toggleMaximizedAuxiliaryBarCommand,
    statusBarItem,
    togglePanelStatusBarItem,
    toggleMaximizedAuxiliaryBarStatusBarItem,
    configurationListener,
  );
}
