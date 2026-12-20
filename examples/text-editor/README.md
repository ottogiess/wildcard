# Simple Text Editor (example)

A small plain-text editor built from [the skeleton](../../skeleton/) with
`node scripts/create-app.mjs examples/text-editor --name "Simple Text Editor"`.
It exists to exercise the whole toolchain: install → test → package → install the app.

Everything in the [skeleton README](../../skeleton/README.md) applies here (scripts,
packaging, signing, CI).

## Try it end to end

```bash
cd examples/text-editor
npm ci               # install exact dependency versions
npm run verify       # lint, format, typecheck, 16 unit tests, 6 e2e tests
npm run dev          # use the editor with hot reload
npm run dist         # macOS: .dmg + .zip, Windows: .exe installer, Linux: AppImage + .deb
```

Then open the installer from `release/0.1.0/` and install the app like any other.

## Features

- New / Open / Save / Save As from the native menu (`Cmd/Ctrl + N, O, S, Shift+S`)
- Status bar: file name, modified flag, caret line and column, line / word / character counts
- Window title follows platform conventions (the macOS "edited" dot in the close button, `•` prefix elsewhere)
- Asks before discarding unsaved changes (New, Open, closing the window or quitting)
- Atomic saves (temp file + rename), UTF-8 with BOM stripping, 10 MB size limit
- Tab key inserts a tab, light and dark mode follow the OS

## How it maps onto the skeleton

| File                       | Role                                                                   |
| -------------------------- | ---------------------------------------------------------------------- |
| `src/shared/ipc.ts`        | IPC contract: channels, payloads, `window.api` type                    |
| `src/shared/text-stats.ts` | Pure logic: counts and caret position (unit tested)                    |
| `src/shared/document.ts`   | Pure logic: file names and window titles (unit tested)                 |
| `src/main/file-service.ts` | File I/O: atomic write, size limit, BOM (unit tested on a temp folder) |
| `src/main/ipc-handlers.ts` | Native dialogs, input validation, window title                         |
| `src/main/menu.ts`         | Application menu, sends commands to the renderer                       |
| `src/main/window.ts`       | Secure window and the unsaved-changes guard on close                   |
| `src/renderer/src/main.ts` | Editor UI and document state                                           |
| `tests/e2e/editor.spec.ts` | Drives the app; native dialogs are stubbed in the main process         |

Security detail: the main process only writes to paths the user picked in a native
Open or Save dialog during the session, so a compromised page cannot overwrite
arbitrary files. One e2e test checks this.
