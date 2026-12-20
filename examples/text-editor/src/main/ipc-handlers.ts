import { app, BrowserWindow, dialog, ipcMain, type WebContents } from 'electron'
import { windowTitle } from '../shared/document'
import { IpcChannel, type DocumentState, type OpenedFile } from '../shared/ipc'
import { readTextFile, writeTextFile } from './file-service'

const TEXT_FILTERS = [
  { name: 'Text files', extensions: ['txt', 'md', 'markdown', 'log', 'json', 'csv'] },
  { name: 'All files', extensions: ['*'] },
]

/** Per-window document state; the main process needs it to guard window closing. */
const documentStates = new WeakMap<BrowserWindow, DocumentState>()

/**
 * Paths the user picked through a native dialog during this session.
 * `saveFile` only writes to those, so a compromised renderer cannot write arbitrary files.
 */
const approvedPaths = new Set<string>()

export function getDocumentState(win: BrowserWindow): DocumentState {
  return documentStates.get(win) ?? { filePath: null, dirty: false }
}

function windowOf(event: { sender: WebContents }): BrowserWindow {
  const win = BrowserWindow.fromWebContents(event.sender)
  if (!win) throw new Error('IPC call from an unknown window')
  return win
}

function assertString(value: unknown, name: string): asserts value is string {
  if (typeof value !== 'string') throw new TypeError(`${name} must be a string`)
}

export function registerIpcHandlers(): void {
  ipcMain.handle(IpcChannel.OpenFile, async (event): Promise<OpenedFile | null> => {
    const win = windowOf(event)
    const result = await dialog.showOpenDialog(win, {
      properties: ['openFile'],
      filters: TEXT_FILTERS,
    })
    const filePath = result.filePaths[0]
    if (result.canceled || !filePath) return null
    try {
      const content = await readTextFile(filePath)
      approvedPaths.add(filePath)
      return { filePath, content }
    } catch (error) {
      await dialog.showMessageBox(win, {
        type: 'error',
        message: 'Could not open file',
        detail: (error as Error).message,
      })
      return null
    }
  })

  ipcMain.handle(IpcChannel.SaveFile, async (_event, filePath: unknown, content: unknown) => {
    assertString(filePath, 'filePath')
    assertString(content, 'content')
    if (!approvedPaths.has(filePath)) throw new Error('Path was not chosen by the user')
    await writeTextFile(filePath, content)
  })

  ipcMain.handle(IpcChannel.SaveFileAs, async (event, content: unknown, suggested: unknown) => {
    assertString(content, 'content')
    const result = await dialog.showSaveDialog(windowOf(event), {
      defaultPath: typeof suggested === 'string' ? suggested : 'Untitled.txt',
      filters: TEXT_FILTERS,
    })
    if (result.canceled || !result.filePath) return null
    await writeTextFile(result.filePath, content)
    approvedPaths.add(result.filePath)
    return result.filePath
  })

  ipcMain.handle(IpcChannel.ConfirmDiscard, async (event) => {
    const { response } = await dialog.showMessageBox(windowOf(event), {
      type: 'warning',
      buttons: ['Discard Changes', 'Cancel'],
      defaultId: 1,
      cancelId: 1,
      message: 'You have unsaved changes.',
      detail: 'Do you want to discard them?',
    })
    return response === 0
  })

  ipcMain.on(IpcChannel.SetDocumentState, (event, state: Partial<DocumentState> | undefined) => {
    const win = windowOf(event)
    const clean: DocumentState = {
      filePath: typeof state?.filePath === 'string' ? state.filePath : null,
      dirty: state?.dirty === true,
    }
    documentStates.set(win, clean)
    win.setTitle(windowTitle(app.getName(), clean.filePath, clean.dirty, process.platform))
    if (process.platform === 'darwin') {
      win.setDocumentEdited(clean.dirty)
      win.setRepresentedFilename(clean.filePath ?? '')
    }
  })

  ipcMain.on(IpcChannel.CloseWindow, (event) => {
    const win = windowOf(event)
    documentStates.set(win, { ...getDocumentState(win), dirty: false })
    win.close()
  })
}
