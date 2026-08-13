import * as vscode from 'vscode';

export const OPEN_GIT_CHANGES_COMMAND = 'quickActionTools.openGitChanges';

const GIT_VIEW_CHANGES_COMMAND = 'git.viewChanges';
const OPEN_GIT_CHANGES_ERROR_MESSAGE =
  'Quick Action Tools could not open Git changes.';
const STATUS_BAR_CONFIGURATION = 'showInStatusBar';
const CONFIGURATION_SECTION = 'quickActionTools.openGitChanges';
const STATUS_BAR_PRIORITY = 1000;

export interface OpenGitChangesDependencies {
  readonly executeCommand: (
    command: string,
    ...args: unknown[]
  ) => Thenable<unknown>;
  readonly showErrorMessage: (message: string) => Thenable<unknown>;
}

interface GitApi {
  readonly repositories: readonly unknown[];
  readonly onDidOpenRepository: vscode.Event<unknown>;
  readonly onDidCloseRepository: vscode.Event<unknown>;
}

interface GitExtensionApi {
  readonly enabled: boolean;
  readonly onDidChangeEnablement: vscode.Event<boolean>;
  readonly getAPI: (version: 1) => GitApi;
}

const defaultOpenGitChangesDependencies: OpenGitChangesDependencies = {
  executeCommand: (command, ...args) =>
    vscode.commands.executeCommand(command, ...args),
  showErrorMessage: (message) => vscode.window.showErrorMessage(message),
};

export async function openGitChanges(
  dependencies: OpenGitChangesDependencies = defaultOpenGitChangesDependencies,
  resourceUri?: vscode.Uri,
): Promise<void> {
  try {
    if (resourceUri) {
      await dependencies.executeCommand(
        GIT_VIEW_CHANGES_COMMAND,
        resourceUri,
      );
    } else {
      await dependencies.executeCommand(GIT_VIEW_CHANGES_COMMAND);
    }
  } catch {
    await dependencies.showErrorMessage(OPEN_GIT_CHANGES_ERROR_MESSAGE);
  }
}

function updateStatusBarVisibility(
  item: vscode.StatusBarItem,
  hasGitRepository: boolean,
): void {
  const configured = vscode.workspace
    .getConfiguration(CONFIGURATION_SECTION)
    .get<boolean>(STATUS_BAR_CONFIGURATION, true);

  if (configured && hasGitRepository) {
    item.show();
  } else {
    item.hide();
  }
}

export function registerOpenGitChanges(
  context: vscode.ExtensionContext,
): void {
  const command = vscode.commands.registerCommand(
    OPEN_GIT_CHANGES_COMMAND,
    () =>
      openGitChanges(
        defaultOpenGitChangesDependencies,
        vscode.window.activeTextEditor?.document.uri,
      ),
  );
  const statusBarItem = vscode.window.createStatusBarItem(
    OPEN_GIT_CHANGES_COMMAND,
    vscode.StatusBarAlignment.Left,
    STATUS_BAR_PRIORITY,
  );

  statusBarItem.name = 'Open Git Changes';
  statusBarItem.text = '$(diff-multiple) Changes';
  statusBarItem.tooltip = 'Open Git Changes';
  statusBarItem.command = OPEN_GIT_CHANGES_COMMAND;

  let gitApi: GitApi | undefined;
  let enablementListener: vscode.Disposable | undefined;
  let repositoryListeners: vscode.Disposable | undefined;
  let disposed = false;

  const updateVisibility = () => {
    updateStatusBarVisibility(
      statusBarItem,
      (gitApi?.repositories.length ?? 0) > 0,
    );
  };
  const bindGitApi = (extensionApi: GitExtensionApi) => {
    repositoryListeners?.dispose();
    repositoryListeners = undefined;
    gitApi = undefined;

    if (extensionApi.enabled) {
      try {
        gitApi = extensionApi.getAPI(1);
        repositoryListeners = vscode.Disposable.from(
          gitApi.onDidOpenRepository(updateVisibility),
          gitApi.onDidCloseRepository(updateVisibility),
        );
      } catch {
        gitApi = undefined;
      }
    }

    updateVisibility();
  };

  updateVisibility();

  const gitIntegration = new vscode.Disposable(() => {
    disposed = true;
    enablementListener?.dispose();
    repositoryListeners?.dispose();
  });

  const gitExtension = vscode.extensions.getExtension<GitExtensionApi>(
    'vscode.git',
  );

  if (gitExtension) {
    void gitExtension.activate().then(
      (extensionApi) => {
        if (disposed) {
          return;
        }

        enablementListener = extensionApi.onDidChangeEnablement(() => {
          bindGitApi(extensionApi);
        });
        bindGitApi(extensionApi);
      },
      () => {
        if (!disposed) {
          updateVisibility();
        }
      },
    );
  }

  const configurationListener = vscode.workspace.onDidChangeConfiguration(
    (event) => {
      if (
        event.affectsConfiguration(
          `${CONFIGURATION_SECTION}.${STATUS_BAR_CONFIGURATION}`,
        )
      ) {
        updateVisibility();
      }
    },
  );

  context.subscriptions.push(
    command,
    statusBarItem,
    configurationListener,
    gitIntegration,
  );
}
