import { expect, test, type ElectronApplication, type Page } from '@playwright/test'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { RendererApi } from '../../src/shared/ipc'
import { launchApp } from './launch'

let app: ElectronApplication
let page: Page
let dir: string

/**
 * Native dialogs cannot be driven by Playwright, so we replace them in the main process
 * with stubs returning predefined answers.
 */
async function stubDialogs(answers: { open?: string; save?: string; messageBox?: number }) {
  await app.evaluate(({ dialog }, a) => {
    dialog.showOpenDialog = (async () => ({
      canceled: !a.open,
      filePaths: a.open ? [a.open] : [],
    })) as typeof dialog.showOpenDialog
    dialog.showSaveDialog = (async () => ({
      canceled: !a.save,
      filePath: a.save ?? '',
    })) as typeof dialog.showSaveDialog
    dialog.showMessageBox = (async () => ({
      response: a.messageBox ?? 0,
      checkboxChecked: false,
    })) as typeof dialog.showMessageBox
    dialog.showMessageBoxSync = (() => a.messageBox ?? 0) as typeof dialog.showMessageBoxSync
  }, answers)
}

/** Clicks an item of the native application menu by its id. */
async function clickMenu(id: string) {
  await app.evaluate(({ Menu }, menuId) => {
    const item = Menu.getApplicationMenu()?.getMenuItemById(menuId)
    if (!item) throw new Error(`No menu item ${menuId}`)
    item.click()
  }, id)
}

const windowTitle = () =>
  app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]!.getTitle())

test.beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'text-editor-e2e-'))
  app = await launchApp()
  page = await app.firstWindow()
  await page.getByTestId('editor').waitFor()
})

test.afterEach(async () => {
  // Discard unsaved changes so the close guard does not block shutdown.
  await stubDialogs({ messageBox: 1 }).catch(() => undefined)
  await app.close()
  await rm(dir, { recursive: true, force: true })
})

test('starts with an empty untitled document', async () => {
  await expect(page.getByTestId('editor')).toHaveValue('')
  await expect(page.getByTestId('status-file')).toHaveText('Untitled')
  await expect(page.getByTestId('status-stats')).toHaveText('1 lines · 0 words · 0 characters')
  expect(await windowTitle()).toContain('Untitled')
})

test('updates statistics and dirty state while typing', async () => {
  await page.getByTestId('editor').fill('Hello brave\nnew world')
  await expect(page.getByTestId('status-stats')).toHaveText('2 lines · 4 words · 21 characters')
  await expect(page.getByTestId('status-file')).toHaveText('Untitled (modified)')
})

test('saves a new document with Save As, then saves in place', async () => {
  const file = join(dir, 'note.txt')
  await stubDialogs({ save: file })

  await page.getByTestId('editor').fill('first version')
  await clickMenu('save')
  await expect(page.getByTestId('status-file')).toHaveText('note.txt')
  expect(await readFile(file, 'utf8')).toBe('first version')
  expect(await windowTitle()).toContain('note.txt')

  await page.getByTestId('editor').fill('second version')
  await expect(page.getByTestId('status-file')).toHaveText('note.txt (modified)')
  await clickMenu('save')
  await expect(page.getByTestId('status-file')).toHaveText('note.txt')
  expect(await readFile(file, 'utf8')).toBe('second version')
})

test('opens an existing file', async () => {
  const file = join(dir, 'existing.md')
  await writeFile(file, '# Title\n\nSome text', 'utf8')
  await stubDialogs({ open: file })

  await clickMenu('open')
  await expect(page.getByTestId('editor')).toHaveValue('# Title\n\nSome text')
  await expect(page.getByTestId('status-file')).toHaveText('existing.md')
})

test('asks before discarding unsaved changes', async () => {
  await page.getByTestId('editor').fill('precious work')

  await stubDialogs({ messageBox: 1 }) // "Cancel"
  await clickMenu('new')
  await expect(page.getByTestId('editor')).toHaveValue('precious work')

  await stubDialogs({ messageBox: 0 }) // "Discard Changes"
  await clickMenu('new')
  await expect(page.getByTestId('editor')).toHaveValue('')
})

test('main process refuses to write to paths not chosen by the user', async () => {
  const error = await page.evaluate(() =>
    (globalThis as unknown as { api: RendererApi }).api.saveFile('/tmp/not-approved.txt', 'x').then(
      () => null,
      (e: Error) => e.message,
    ),
  )
  expect(error).toContain('not chosen by the user')
})
