import { contextBridge, ipcRenderer } from 'electron'
import { IpcChannel, type RendererApi } from '../shared/ipc'

// Expose a minimal, typed API. Never expose ipcRenderer itself to the page.
const api: RendererApi = {
  getAppInfo: () => ipcRenderer.invoke(IpcChannel.GetAppInfo),
  greet: (name) => ipcRenderer.invoke(IpcChannel.Greet, name),
}

contextBridge.exposeInMainWorld('api', api)
