import * as vscode from 'vscode';

export const ADD_TO_CODEX_THREAD_COMMAND =
  'quickActionTools.addToCodexThread';
const ADD_FOLDER_TO_CODEX_THREAD_COMMAND =
  'quickActionTools.addFolderToCodexThread';

const CODEX_EXTENSION_ID = 'openai.chatgpt';
const CODEX_ADD_FILE_COMMAND = 'chatgpt.addFileToThread';
const CODEX_AVAILABLE_CONTEXT =
  'quickActionTools.codexAddToThreadAvailable';
const ADD_TO_CODEX_THREAD_ERROR_MESSAGE =
  'Quick Action Tools could not add the file or folder to the Codex thread.';

interface AddToCodexThreadDependencies {
  readonly extensionExists: (extensionId: string) => boolean;
  readonly getCommands: () => Thenable<string[]>;
  readonly executeCommand: (
    command: string,
    ...args: unknown[]
  ) => Thenable<unknown>;
  readonly stat: (uri: vscode.Uri) => Thenable<vscode.FileStat>;
  readonly showErrorMessage: (message: string) => Thenable<unknown>;
}

const defaultDependencies: AddToCodexThreadDependencies = {
  extensionExists: (extensionId) =>
    vscode.extensions.getExtension(extensionId) !== undefined,
  getCommands: () => vscode.commands.getCommands(),
  executeCommand: (command, ...args) =>
    vscode.commands.executeCommand(command, ...args),
  stat: (uri) => vscode.workspace.fs.stat(uri),
  showErrorMessage: (message) => vscode.window.showErrorMessage(message),
};

async function getCodexResourceUri(
  resourceUri: vscode.Uri,
  dependencies: AddToCodexThreadDependencies,
): Promise<vscode.Uri> {
  const stat = await dependencies.stat(resourceUri);

  if (
    (stat.type & vscode.FileType.Directory) !== 0 &&
    !resourceUri.path.endsWith('/')
  ) {
    return resourceUri.with({ path: `${resourceUri.path}/` });
  }

  return resourceUri;
}

async function isCodexAddToThreadAvailable(
  dependencies: AddToCodexThreadDependencies,
): Promise<boolean> {
  if (!dependencies.extensionExists(CODEX_EXTENSION_ID)) {
    return false;
  }

  const commands = await dependencies.getCommands();
  return commands.includes(CODEX_ADD_FILE_COMMAND);
}

async function updateCodexAvailability(
  dependencies: AddToCodexThreadDependencies,
): Promise<void> {
  let available = false;

  try {
    available = await isCodexAddToThreadAvailable(dependencies);
  } catch {
    available = false;
  }

  await dependencies.executeCommand(
    'setContext',
    CODEX_AVAILABLE_CONTEXT,
    available,
  );
}

async function addToCodexThread(
  resourceUri: vscode.Uri | undefined,
  dependencies: AddToCodexThreadDependencies,
): Promise<void> {
  try {
    if (
      resourceUri?.scheme !== 'file' ||
      !(await isCodexAddToThreadAvailable(dependencies))
    ) {
      await dependencies.showErrorMessage(
        ADD_TO_CODEX_THREAD_ERROR_MESSAGE,
      );
      return;
    }

    const codexResourceUri = await getCodexResourceUri(
      resourceUri,
      dependencies,
    );
    await dependencies.executeCommand(
      CODEX_ADD_FILE_COMMAND,
      codexResourceUri,
    );
  } catch {
    await dependencies.showErrorMessage(
      ADD_TO_CODEX_THREAD_ERROR_MESSAGE,
    );
  }
}

export function registerAddToCodexThread(
  context: vscode.ExtensionContext,
): void {
  const command = vscode.commands.registerCommand(
    ADD_TO_CODEX_THREAD_COMMAND,
    (resourceUri?: vscode.Uri) =>
      addToCodexThread(resourceUri, defaultDependencies),
  );
  const folderCommand = vscode.commands.registerCommand(
    ADD_FOLDER_TO_CODEX_THREAD_COMMAND,
    (resourceUri?: vscode.Uri) =>
      addToCodexThread(resourceUri, defaultDependencies),
  );
  const extensionListener = vscode.extensions.onDidChange(() => {
    void updateCodexAvailability(defaultDependencies);
  });

  context.subscriptions.push(command, folderCommand, extensionListener);
  void updateCodexAvailability(defaultDependencies);
}
