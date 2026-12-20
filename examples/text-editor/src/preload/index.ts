import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron'
import { IpcChannel, type MenuCommand, type RendererApi } from '../shared/ipc'

// Expose a minimal, typed API. Never expose ipcRenderer itself to the page.
const api: RendererApi = {
  openFile: () => ipcRenderer.invoke(IpcChannel.OpenFile),
  saveFile: (filePath, content) => ipcRenderer.invoke(IpcChannel.SaveFile, filePath, content),
  saveFileAs: (content, suggestedPath) =>
    ipcRenderer.invoke(IpcChannel.SaveFileAs, content, suggestedPath),
  confirmDiscard: () => ipcRenderer.invoke(IpcChannel.ConfirmDiscard),
  setDocumentState: (state) => ipcRenderer.send(IpcChannel.SetDocumentState, state),
  closeWindow: () => ipcRenderer.send(IpcChannel.CloseWindow),
  onMenuCommand: (listener) => {
    const handler = (_event: IpcRendererEvent, command: MenuCommand) => listener(command)
    ipcRenderer.on(IpcChannel.MenuCommand, handler)
    return () => ipcRenderer.removeListener(IpcChannel.MenuCommand, handler)
  },
}

contextBridge.exposeInMainWorld('api', api)
