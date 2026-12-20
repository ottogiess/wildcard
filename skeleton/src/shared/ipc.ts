/**
 * Single source of truth for the IPC contract between main, preload and renderer.
 * Every channel name and payload type lives here, so all three sides stay in sync
 * and the compiler catches mismatches.
 */

export const IpcChannel = {
  GetAppInfo: 'app:get-info',
  Greet: 'app:greet',
} as const

export type IpcChannel = (typeof IpcChannel)[keyof typeof IpcChannel]

export interface AppInfo {
  name: string
  version: string
  platform: string
  arch: string
  versions: { electron: string; chrome: string; node: string }
}

/** The API exposed to the renderer as `window.api` by the preload script. */
export interface RendererApi {
  getAppInfo(): Promise<AppInfo>
  greet(name: string): Promise<string>
}
