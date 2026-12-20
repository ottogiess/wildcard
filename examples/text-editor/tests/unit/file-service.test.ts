import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  FileTooLargeError,
  MAX_FILE_SIZE,
  readTextFile,
  writeTextFile,
} from '../../src/main/file-service'

let dir: string

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'text-editor-test-'))
})

afterEach(async () => {
  await rm(dir, { recursive: true, force: true })
})

describe('file-service', () => {
  it('round-trips UTF-8 content', async () => {
    const file = join(dir, 'note.txt')
    await writeTextFile(file, 'héllo 👋\nworld')
    expect(await readTextFile(file)).toBe('héllo 👋\nworld')
  })

  it('overwrites atomically without leaving temp files', async () => {
    const file = join(dir, 'note.txt')
    await writeTextFile(file, 'v1')
    await writeTextFile(file, 'v2')
    expect(await readFile(file, 'utf8')).toBe('v2')
    expect(await readdir(dir)).toEqual(['note.txt'])
  })

  it('strips a UTF-8 BOM', async () => {
    const file = join(dir, 'bom.txt')
    await writeFile(file, '\ufeffhello', 'utf8')
    expect(await readTextFile(file)).toBe('hello')
  })

  it('rejects files over the size limit', async () => {
    const file = join(dir, 'big.txt')
    await writeFile(file, Buffer.alloc(MAX_FILE_SIZE + 1, 'a'))
    await expect(readTextFile(file)).rejects.toBeInstanceOf(FileTooLargeError)
  })

  it('fails cleanly when the directory does not exist', async () => {
    await expect(writeTextFile(join(dir, 'missing', 'x.txt'), 'x')).rejects.toThrow()
  })
})
