# Electron Skeleton

A starting point for building desktop apps with Electron in a professional setting:
TypeScript everywhere, secure defaults, unit and end-to-end tests, linting, and
installers for macOS, Windows and Linux from a single command.

## Requirements

| Tool    | Version                                                                     |
| ------- | --------------------------------------------------------------------------- |
| Node.js | ≥ 22.12 (24 LTS recommended, see `.nvmrc`)                                  |
| npm     | ≥ 10                                                                        |
| OS      | macOS, Windows 10+, or Linux (to build installers for your own OS natively) |

No global packages are needed. The Electron binary is downloaded on first launch.

## Quick start

```bash
npm install          # install dependencies (exact versions from package-lock.json: use `npm ci` in CI)
npm run dev          # start the app with hot reload
npm run verify       # lint + format check + typecheck + unit tests + e2e tests
npm run dist         # build an installer for this OS and CPU → release/<version>/
```

## Scripts

| Script                                 | What it does                                                         |
| -------------------------------------- | -------------------------------------------------------------------- |
| `dev`                                  | Runs the app with Vite hot reload (renderer) and auto-restart (main) |
| `start`                                | Runs the production build without packaging it                       |
| `lint` / `lint:fix`                    | ESLint                                                               |
| `format` / `format:check`              | Prettier                                                             |
| `typecheck`                            | `tsc` on the Node (main, preload, tests) and web (renderer) projects |
| `test` / `test:watch`                  | Unit tests (Vitest, plain Node.js, fast)                             |
| `test:coverage`                        | Unit tests with a coverage report in `coverage/`                     |
| `test:e2e`                             | Builds, then drives the real Electron app with Playwright            |
| `verify`                               | Everything CI checks, in one command                                 |
| `build`                                | Typecheck + compile to `out/`                                        |
| `package`                              | Unpacked app in `release/<version>/` (fast, for checking the bundle) |
| `dist`                                 | Installer(s) for the current OS and CPU                              |
| `dist:mac` / `dist:win` / `dist:linux` | Installers for a given OS                                            |
| `clean`                                | Removes all build and test output                                    |

## Building installers

`npm run dist` builds for **the OS you are on and its CPU architecture**:

| OS      | Output in `release/<version>/`                      |
| ------- | --------------------------------------------------- |
| macOS   | `<name>-<version>-mac-<arch>.dmg` and `.zip`        |
| Windows | `<name>-<version>-win-<arch>.exe` (NSIS installer)  |
| Linux   | `<name>-<version>-linux-<arch>.AppImage` and `.deb` |

Choose another architecture by passing flags after `--`:

```bash
npm run dist:mac -- --universal       # one app for Intel and Apple Silicon
npm run dist:mac -- --x64 --arm64     # two separate builds
npm run dist:win -- --x64             # Windows x64
npm run dist:win -- --arm64           # Windows on ARM
npm run dist:linux -- --x64 --arm64
```

Cross-building: a Windows installer can be built from macOS or Linux (unsigned).
macOS apps can only be built and signed on macOS. In practice, let CI build each
OS on its own runner (see below).

Packaging settings live in [electron-builder.yml](electron-builder.yml); icons and
platform resources live in [build/](build/) (see [build/README.md](build/README.md)).

### Smoke-testing a packaged app

The e2e suite can run against an installed or packaged binary instead of `out/`:

```bash
npm run package
E2E_EXECUTABLE="release/0.1.0/mac-arm64/Electron Skeleton.app/Contents/MacOS/Electron Skeleton" npx playwright test
# Windows: E2E_EXECUTABLE="release\0.1.0\win-unpacked\Electron Skeleton.exe"
```

### Code signing and notarization

Unsigned builds work for development but show security warnings to users
(Gatekeeper on macOS, SmartScreen on Windows). electron-builder signs automatically
when credentials are present:

| Platform           | Environment variables                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| macOS              | `CSC_LINK` (base64 or path to a Developer ID `.p12`), `CSC_KEY_PASSWORD`; or a Developer ID cert in your keychain       |
| macOS notarization | `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID` (or `APPLE_API_KEY`, `APPLE_API_KEY_ID`, `APPLE_API_ISSUER`) |
| Windows            | `WIN_CSC_LINK`, `WIN_CSC_KEY_PASSWORD` (or Azure Trusted Signing, see electron-builder docs)                            |

Never commit certificates; store them as CI secrets.

## Project structure

```
src/
  main/          Main process (Node.js): app lifecycle, windows, menus, file system, IPC handlers
  preload/       Bridge: exposes a typed, minimal API to the page as window.api
  renderer/      The UI: a regular web page with no Node.js access
  shared/        Code and types used by several processes (IPC contract, pure logic)
tests/
  unit/          Vitest: pure logic, runs in Node.js without Electron
  e2e/           Playwright: launches the built app and drives it
build/           Icons, macOS entitlements, installer resources (not shipped as code)
electron.vite.config.ts   Compiles main, preload and renderer into out/
electron-builder.yml      Installer configuration
```

### Architecture rules

1. **The renderer is untrusted.** It runs with `contextIsolation`, `sandbox` and no
   `nodeIntegration`, behind a strict Content-Security-Policy. Navigation and new
   windows are blocked; external `https` links open in the system browser.
2. **All privileged work happens in the main process** and is reached only through IPC.
3. **The IPC contract lives in one file**, [src/shared/ipc.ts](src/shared/ipc.ts): channel
   names and payload types are shared by main, preload and renderer, so the compiler
   catches any mismatch.
4. **Validate every IPC input in main**: payloads come from an untrusted page.
5. **Keep logic pure and in `src/shared`** (or small main-process modules) so it can be
   unit tested without Electron. Keep Electron-specific glue thin and cover it with e2e tests.

### Adding a feature that crosses processes

1. Declare the channel and types in `src/shared/ipc.ts` and add the method to `RendererApi`.
2. Implement the handler in `src/main/` with `ipcMain.handle` and validate its arguments.
3. Expose it in `src/preload/index.ts`.
4. Call `window.api.yourMethod()` from the renderer.
5. Add unit tests for the logic and an e2e test for the user-visible behaviour.

## Testing

- **Unit** (`npm test`): Vitest in Node.js; put tests in `tests/unit/*.test.ts`.
- **E2E** (`npm run test:e2e`): Playwright launches Electron, so tests can use the page
  (`page.getByTestId(...)`) and the main process (`app.evaluate(({ dialog }) => ...)`),
  which is how native dialogs and menus are stubbed or clicked. On failure, traces and
  screenshots are saved in `test-results/` (open with `npx playwright show-trace`).
- On headless Linux, run e2e tests under `xvfb-run`.

## Continuous integration

[.github/workflows/ci.yml](.github/workflows/ci.yml) (active once this folder is the root of a GitHub repository):

- **verify**: lint, format, typecheck, unit and e2e tests on Ubuntu, macOS and Windows.
- **package**: universal macOS DMG, Windows x64 + arm64 installer, Linux AppImage + deb,
  uploaded as workflow artifacts. Signing secrets are optional.
- **release**: on a `v*` tag, attaches the installers to a draft GitHub release.

Release flow: `npm version minor && git push --follow-tags`.

## Before you ship: checklist

- [ ] `name`, `productName`, `description`, `author`, `homepage` in `package.json`
- [ ] `appId`, `productName`, `copyright`, `linux.maintainer` in `electron-builder.yml`
- [ ] App icon in `build/icon.png` (1024×1024)
- [ ] `<title>` in `src/renderer/index.html`
- [ ] Code signing certificates as CI secrets
- [ ] Auto-update: set `publish` in `electron-builder.yml` and add `electron-updater`
- [ ] Crash and error reporting (e.g. Electron `crashReporter`, Sentry)
- [ ] Logging to a file (e.g. `electron-log`)

`node ../scripts/create-app.mjs <dir> --name "My App" --id com.acme.myapp` does the
renaming steps for you when creating a new app from this skeleton.

## Troubleshooting

- **"Electron failed to install correctly"**: delete `node_modules/electron` and run `npm install` again.
- **e2e fails on Linux with a sandbox error**: on Ubuntu 24.04+, run
  `sudo sysctl -w kernel.apparmor_restrict_unprivileged_userns=0` (CI does this).
- **macOS says the app is damaged or from an unidentified developer**: it is unsigned.
  Right-click → Open, or run `xattr -cr "/Applications/<App>.app"`; sign it for distribution.
- **Windows SmartScreen warning**: the installer is unsigned; sign it for distribution.
