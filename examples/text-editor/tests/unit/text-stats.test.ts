import { describe, expect, it } from 'vitest'
import { caretPosition, computeStats } from '../../src/shared/text-stats'

describe('computeStats', () => {
  it('handles an empty document', () => {
    expect(computeStats('')).toEqual({ lines: 1, words: 0, characters: 0 })
  })

  it('counts lines with any line ending', () => {
    expect(computeStats('a\nb\r\nc\rd').lines).toBe(4)
    expect(computeStats('trailing\n').lines).toBe(2)
  })

  it('counts words separated by any whitespace', () => {
    expect(computeStats('  hello   world\n\tfoo  ').words).toBe(3)
  })

  it('counts characters as code points', () => {
    expect(computeStats('héllo 👋').characters).toBe(7)
  })
})

describe('caretPosition', () => {
  const text = 'first\nsecond line\nthird'

  it('is 1-based', () => {
    expect(caretPosition(text, 0)).toEqual({ line: 1, column: 1 })
  })

  it('locates a caret on a later line', () => {
    expect(caretPosition(text, 'first\nsec'.length)).toEqual({ line: 2, column: 4 })
  })

  it('clamps out-of-range offsets', () => {
    expect(caretPosition(text, 999)).toEqual({ line: 3, column: 6 })
    expect(caretPosition(text, -5)).toEqual({ line: 1, column: 1 })
  })
})
