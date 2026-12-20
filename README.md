# Electron application starter kit

| Folder                                         | Contents                                                                  |
| ---------------------------------------------- | ------------------------------------------------------------------------- |
| [skeleton/](skeleton/)                         | The template: an Electron + TypeScript app with tests, linting and packaging. **Read [its README](skeleton/README.md).** |
| [examples/text-editor/](examples/text-editor/) | A simple text editor generated from the skeleton, to test the toolchain end to end |
| [scripts/create-app.mjs](scripts/create-app.mjs) | Creates a new app from the skeleton                                     |
| [.github/workflows/ci.yml](.github/workflows/ci.yml) | CI for this repository: both projects on macOS, Windows and Linux    |

## Stack

Electron · TypeScript · electron-vite (Vite) · Vitest · Playwright · ESLint · Prettier · electron-builder · GitHub Actions

## Try the example

```bash
cd examples/text-editor
npm ci
npm run verify   # lint, typecheck, unit + e2e tests
npm run dist     # installer for your OS → release/0.1.0/
```

## Start a new app

```bash
node scripts/create-app.mjs ../my-app --name "My App" --id com.acme.myapp
cd ../my-app
npm install
npm run dev
```

The script copies `skeleton/` and sets the package name, product name and app id.
The new folder is self-contained (its own lockfile and CI workflow), ready to become
its own Git repository.

## License

[MIT](LICENSE)
