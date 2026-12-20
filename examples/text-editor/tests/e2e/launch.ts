import { _electron as electron, type ElectronApplication } from '@playwright/test'

/**
 * Launches the app under test.
 * - default: the freshly built sources in out/ (via `electron .`)
 * - E2E_EXECUTABLE=<path>: an already packaged binary, to smoke-test the real installer output, e.g.
 *   E2E_EXECUTABLE="release/0.1.0/mac-arm64/My App.app/Contents/MacOS/My App" npx playwright test
 */
export function launchApp(env: Record<string, string> = {}): Promise<ElectronApplication> {
  const executablePath = process.env['E2E_EXECUTABLE']
  return electron.launch({
    ...(executablePath ? { executablePath, args: [] } : { args: ['.'] }),
    env: { ...process.env, NODE_ENV: 'test', ...env } as Record<string, string>,
  })
}
