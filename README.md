# Cursor Chat RTL

Adds Right-to-Left support to the Cursor chat / agent panel — for Hebrew, Arabic, and Persian users. Toggle RTL on/off from a `⇄` button in the chat toolbar, no restart required.

Inspired by [`yechielby/cursor-chat-rtl`](https://github.com/yechielby/cursor-chat-rtl-extension). Clean-room implementation.

## How it works

Cursor (like VS Code) doesn't expose an API to change the direction of the chat panel. This extension patches Cursor's `workbench.html` on disk to inject:

- `my-rtl.css` — RTL rules scoped under `body.my-rtl-active`. Code blocks, terminals, and UI chrome stay LTR.
- `my-rtl.js` — inserts a `⇄` button into the chat toolbar and toggles `body.my-rtl-active` + persists the state in `localStorage`.

Both assets are loaded with a cache-busting `?v=<timestamp>` query string so updates take effect on the next window reload.

## Install

1. Grab the latest `.vsix` from [Releases](https://github.com/hodaya-nurelyan/cursor-chat-rtl/releases) (or build locally — see below).
2. In your **local** Cursor (not a remote/WSL window): `Ctrl+Shift+P` → `Extensions: Install from VSIX...`
3. `Ctrl+Shift+P` → `My RTL: Activate`
   - On Windows, if you see `permission denied`, launch Cursor once as Administrator, run `Activate`, then relaunch normally.
4. `Reload Window` when prompted.

## Usage

- Click the `⇄` button in the chat toolbar (next to "New Chat") to toggle RTL instantly.
- The state is per-window and persists across reloads.

## Commands

| Command | Description |
|---|---|
| `My RTL: Activate` | Patch Cursor workbench to inject assets |
| `My RTL: Deactivate` | Restore original workbench from backup |
| `My RTL: Status` | Show whether the patch is installed |
| `My RTL: Toggle` | Flip between active/inactive |
| `My RTL: Diagnose` | Write diagnostic info to the "My RTL" Output channel |

## Development

```bash
npm install
npm run compile     # one-off esbuild
npm run watch       # rebuild on change
npm run typecheck   # tsc --noEmit
npm run package     # build .vsix
```

Press `F5` in VS Code / Cursor to launch an Extension Development Host with the extension loaded.

## Notes

- After activation Cursor's title bar shows `[Unsupported]`. This appears for any extension that modifies workbench files. It doesn't break anything.
- Cursor updates overwrite the workbench. Re-run `My RTL: Activate` after each Cursor update.
- Extension is marked `extensionKind: ["ui"]` so it runs on the local client even when you use WSL / SSH remotes.

## Roadmap

- [x] Toggle button `⇄` in chat toolbar
- [ ] Auto-reactivate after Cursor version change
- [ ] Status bar indicator
- [ ] `product.json` checksum patch to suppress the `[Unsupported]` banner

## License

MIT — see [`LICENSE.txt`](./LICENSE.txt).
