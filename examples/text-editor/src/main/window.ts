import { app, BrowserWindow, dialog, shell } from 'electron'
import { join } from 'node:path'
import { windowTitle } from '../shared/document'
import { IpcChannel } from '../shared/ipc'
import { getDocumentState } from './ipc-handlers'

export function createMainWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 900,
    height: 650,
    minWidth: 400,
    minHeight: 300,
    show: false,
    title: windowTitle(app.getName(), null, false, process.platform),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      // Secure defaults — see https://www.electronjs.org/docs/latest/tutorial/security
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      spellcheck: true,
    },
  })

  win.once('ready-to-show', () => win.show())

  // The title is managed by the main process, ignore the HTML <title>.
  win.on('page-title-updated', (event) => event.preventDefault())

  // Guard unsaved changes when the window closes (also triggered by Quit).
  win.on('close', (event) => {
    if (!getDocumentState(win).dirty) return
    event.preventDefault()
    const response = dialog.showMessageBoxSync(win, {
      type: 'warning',
      buttons: ['Save', "Don't Save", 'Cancel'],
      defaultId: 0,
      cancelId: 2,
      message: 'Do you want to save the changes you made?',
      detail: "Your changes will be lost if you don't save them.",
    })
    if (response === 0) win.webContents.send(IpcChannel.MenuCommand, 'save-and-close')
    if (response === 1) win.destroy()
  })

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) void shell.openExternal(url)
    return { action: 'deny' }
  })
  win.webContents.on('will-navigate', (event, url) => {
    if (url !== win.webContents.getURL()) event.preventDefault()
  })

  const devServerUrl = process.env['ELECTRON_RENDERER_URL']
  if (devServerUrl) void win.loadURL(devServerUrl)
  else void win.loadFile(join(__dirname, '../renderer/index.html'))

  return win
}
