import { app, BrowserWindow } from 'electron'
import { registerIpcHandlers } from './ipc-handlers'
import { createMainWindow } from './window'

// Only one running instance: a second launch focuses the existing window.
if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => {
    const [win] = BrowserWindow.getAllWindows()
    if (win) {
      if (win.isMinimized()) win.restore()
      win.focus()
    }
  })

  app.whenReady().then(() => {
    registerIpcHandlers()
    createMainWindow()

    // macOS: re-create a window when the dock icon is clicked and none are open.
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createMainWindow()
    })
  })

  // Quit when all windows are closed, except on macOS (platform convention).
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
  })
}
