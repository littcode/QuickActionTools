import type { Uri } from 'vscode';

export interface WorkspaceFolderSnapshot {
  readonly name: string;
  readonly uri: Uri;
}

export interface WorkspaceSnapshot {
  readonly name?: string;
  readonly workspaceFile?: Uri;
  readonly workspaceFolders?: readonly WorkspaceFolderSnapshot[];
}

export interface WorkspacePresentation {
  readonly hasWorkspace: boolean;
  readonly name: string;
  readonly tooltip: string;
}

const OPEN_RECENT_NAME = 'Open Recent';
const OPEN_RECENT_TOOLTIP = 'Open a recent folder or workspace';

function getOpenRecentTooltip(detail: string): string {
  return `${OPEN_RECENT_NAME}\n${detail}`;
}

export function formatUri(uri: Uri): string {
  return uri.scheme === 'file' ? uri.fsPath : uri.toString(true);
}

export function getWorkspacePresentation(
  snapshot: WorkspaceSnapshot,
): WorkspacePresentation {
  const folders = snapshot.workspaceFolders ?? [];
  const firstFolder = folders[0];
  const name = snapshot.name ?? firstFolder?.name ?? OPEN_RECENT_NAME;
  const hasWorkspace = snapshot.name !== undefined || firstFolder !== undefined;

  if (snapshot.workspaceFile?.scheme === 'untitled') {
    const folderLabel = folders.length === 1 ? 'folder' : 'folders';

    return {
      hasWorkspace,
      name,
      tooltip: getOpenRecentTooltip(
        `${name} · ${folders.length} ${folderLabel}`,
      ),
    };
  }

  if (snapshot.workspaceFile !== undefined) {
    return {
      hasWorkspace,
      name,
      tooltip: getOpenRecentTooltip(formatUri(snapshot.workspaceFile)),
    };
  }

  if (firstFolder !== undefined) {
    return {
      hasWorkspace,
      name,
      tooltip: getOpenRecentTooltip(formatUri(firstFolder.uri)),
    };
  }

  return {
    hasWorkspace: false,
    name: OPEN_RECENT_NAME,
    tooltip: OPEN_RECENT_TOOLTIP,
  };
}
