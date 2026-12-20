export const UNTITLED = 'Untitled'

/** Returns the file name of a path, accepting both POSIX and Windows separators. */
export function fileName(filePath: string | null): string {
  if (!filePath) return UNTITLED
  return filePath.split(/[\\/]/).filter(Boolean).pop() ?? UNTITLED
}

/**
 * Window title, following platform conventions:
 * on macOS the "edited" dot is drawn by the OS (setDocumentEdited), elsewhere we prefix "•".
 */
export function windowTitle(
  appName: string,
  filePath: string | null,
  dirty: boolean,
  platform: string,
): string {
  const marker = dirty && platform !== 'darwin' ? '• ' : ''
  return `${marker}${fileName(filePath)} — ${appName}`
}
