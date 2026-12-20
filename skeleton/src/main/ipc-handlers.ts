import { app, ipcMain } from 'electron'
import { IpcChannel, type AppInfo } from '../shared/ipc'
import { buildGreeting } from '../shared/greeting'

export function registerIpcHandlers(): void {
  ipcMain.handle(IpcChannel.GetAppInfo, (): AppInfo => ({
    name: app.getName(),
    version: app.getVersion(),
    platform: process.platform,
    arch: process.arch,
    versions: {
      electron: process.versions.electron,
      chrome: process.versions.chrome,
      node: process.versions.node,
    },
  }))

  ipcMain.handle(IpcChannel.Greet, (_event, name: unknown): string => {
    // Never trust renderer input: validate everything that crosses the IPC boundary.
    if (typeof name !== 'string') throw new TypeError('name must be a string')
    return buildGreeting(name)
  })
}
