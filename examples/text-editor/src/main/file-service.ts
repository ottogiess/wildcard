import { randomBytes } from 'node:crypto'
import { readFile, rename, stat, unlink, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

/** Refuse to load files a plain textarea could not reasonably handle. */
export const MAX_FILE_SIZE = 10 * 1024 * 1024

export class FileTooLargeError extends Error {
  constructor(readonly size: number) {
    super(`File is too large (${(size / 1024 / 1024).toFixed(1)} MB, max 10 MB)`)
    this.name = 'FileTooLargeError'
  }
}

export async function readTextFile(filePath: string): Promise<string> {
  const { size } = await stat(filePath)
  if (size > MAX_FILE_SIZE) throw new FileTooLargeError(size)
  const content = await readFile(filePath, 'utf8')
  // Strip a UTF-8 BOM so it is neither shown nor counted.
  return content.charCodeAt(0) === 0xfeff ? content.slice(1) : content
}

/**
 * Atomic write: write a temp file in the same directory, then rename it over the target,
 * so a crash or a full disk never leaves a half-written document behind.
 */
export async function writeTextFile(filePath: string, content: string): Promise<void> {
  const tmp = join(dirname(filePath), `.${randomBytes(6).toString('hex')}.tmp`)
  try {
    await writeFile(tmp, content, 'utf8')
    await rename(tmp, filePath)
  } catch (error) {
    await unlink(tmp).catch(() => undefined)
    throw error
  }
}
