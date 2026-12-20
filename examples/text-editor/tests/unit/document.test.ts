import { describe, expect, it } from 'vitest'
import { fileName, UNTITLED, windowTitle } from '../../src/shared/document'

describe('fileName', () => {
  it('falls back to Untitled', () => {
    expect(fileName(null)).toBe(UNTITLED)
  })

  it('supports POSIX and Windows paths', () => {
    expect(fileName('/Users/ada/notes.txt')).toBe('notes.txt')
    expect(fileName('C:\\Users\\ada\\notes.txt')).toBe('notes.txt')
  })
})

describe('windowTitle', () => {
  it('marks dirty documents outside macOS', () => {
    expect(windowTitle('Editor', '/a/b.txt', true, 'win32')).toBe('• b.txt — Editor')
    expect(windowTitle('Editor', '/a/b.txt', false, 'linux')).toBe('b.txt — Editor')
  })

  it('leaves the dirty marker to the OS on macOS', () => {
    expect(windowTitle('Editor', null, true, 'darwin')).toBe('Untitled — Editor')
  })
})
