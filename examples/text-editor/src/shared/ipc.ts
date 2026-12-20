/**
 * IPC contract between main, preload and renderer.
 * All channel names and payloads are declared here so each side is type-checked.
 */

export const IpcChannel = {
  // renderer -> main (request / response)
  OpenFile: 'file:open',
  SaveFile: 'file:save',
  SaveFileAs: 'file:save-as',
  ConfirmDiscard: 'doc:confirm-discard',
  // renderer -> main (fire and forget)
  SetDocumentState: 'doc:set-state',
  CloseWindow: 'window:close',
  // main -> renderer
  MenuCommand: 'menu:command',
} as const

/** Commands triggered from the native menu (or the close dialog) and handled by the renderer. */
export type MenuCommand = 'new' | 'open' | 'save' | 'save-as' | 'save-and-close'

export interface OpenedFile {
  filePath: string
  content: string
}

export interface DocumentState {
  filePath: string | null
  dirty: boolean
}

/** API exposed to the renderer as `window.api` by the preload script. */
export interface RendererApi {
  /** Shows an open dialog. Resolves null if the user cancelled. */
  openFile(): Promise<OpenedFile | null>
  /** Writes to a path previously chosen by the user. */
  saveFile(filePath: string, content: string): Promise<void>
  /** Shows a save dialog, then writes. Resolves the chosen path, or null if cancelled. */
  saveFileAs(content: string, suggestedPath: string | null): Promise<string | null>
  /** Asks whether unsaved changes may be discarded. */
  confirmDiscard(): Promise<boolean>
  setDocumentState(state: DocumentState): void
  closeWindow(): void
  onMenuCommand(listener: (command: MenuCommand) => void): () => void
}
