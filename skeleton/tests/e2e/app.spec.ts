import { expect, test, type ElectronApplication } from '@playwright/test'
import { launchApp } from './launch'

let app: ElectronApplication

test.beforeEach(async () => {
  app = await launchApp()
})

test.afterEach(async () => {
  await app.close()
})

test('shows the main window with app info', async () => {
  const page = await app.firstWindow()
  await expect(page).toHaveTitle('Electron Skeleton')
  await expect(page.getByTestId('app-info')).toContainText('Electron')
})

test('round-trips through IPC', async () => {
  const page = await app.firstWindow()
  await page.getByTestId('name').fill('Ada')
  await page.getByTestId('greet').click()
  await expect(page.getByTestId('greeting')).toContainText('Ada!')
})

test('renderer has no Node.js access', async () => {
  const page = await app.firstWindow()
  expect(await page.evaluate(() => typeof (globalThis as { require?: unknown }).require)).toBe(
    'undefined',
  )
})
