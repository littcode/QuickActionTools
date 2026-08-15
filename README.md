# Quick Action Tools

Quick Action Tools puts everyday VS Code actions within easy reach, helping you stay focused and move through common tasks with fewer clicks.

## Features

- **Workspace shortcuts** — Open Recent from the Status Bar or Explorer and see the current workspace at a glance.
- **Git changes** — Open changes for the active repository from the Status Bar.
- **Terminal controls** — Toggle the Terminal or the entire Panel without closing running sessions.
- **Editor layout** — Maximize the editor and restore the Primary and Secondary Side Bars.
- **Codex integration** — Add local files and folders to Codex threads from Explorer.

Editor group sizes are not restored when the side bars return. Folder attachments are supported only in local Codex conversations.

## Commands

The following command IDs can be used in custom keyboard shortcuts:

| Command | ID |
| --- | --- |
| Open Recent | `quickActionTools.openRecent` |
| Open Git Changes | `quickActionTools.openGitChanges` |
| Toggle Terminal | `quickActionTools.toggleTerminal` |
| Maximize Editor | `quickActionTools.maximizeEditor` |
| Restore Side Bars | `quickActionTools.restoreSideBars` |
| Add to Codex Thread | `quickActionTools.addToCodexThread` |

## Settings

| Setting | Default | Description |
| --- | --- | --- |
| `quickActionTools.openRecent.showInStatusBar` | `true` | Show the current folder or workspace in the Status Bar. |
| `quickActionTools.openRecent.showInExplorer` | `true` | Show Open Recent in Explorer. |
| `quickActionTools.openGitChanges.showInStatusBar` | `true` | Show Changes in the Status Bar when a Git repository is available. |
| `quickActionTools.toggleTerminal.showInStatusBar` | `true` | Show the Terminal, Panel, and Auxiliary Bar controls in the Status Bar. |
| `quickActionTools.editorLayout.showInEditorToolbar` | `true` | Show the editor layout control in the Editor Toolbar. |
| `quickActionTools.addToCodexThread.showInExplorer` | `true` | Show Add to Codex Thread in the Explorer context menu. |

## Requirements

- Visual Studio Code 1.102.0 or later.
- **Add to Codex Thread** requires the enabled OpenAI Codex extension (`openai.chatgpt`).

## License

[MIT](LICENSE)
