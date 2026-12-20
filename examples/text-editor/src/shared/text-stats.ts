export interface TextStats {
  lines: number
  words: number
  characters: number
}

/** Counts lines, words and characters (Unicode code points, not UTF-16 units). */
export function computeStats(text: string): TextStats {
  const trimmed = text.trim()
  return {
    lines: text.split(/\r\n|\r|\n/).length,
    words: trimmed === '' ? 0 : trimmed.split(/\s+/u).length,
    characters: [...text].length,
  }
}

/** 1-based line / column of a caret offset in the text. */
export function caretPosition(text: string, offset: number): { line: number; column: number } {
  const before = text.slice(0, Math.max(0, Math.min(offset, text.length)))
  const lines = before.split('\n')
  const current = lines[lines.length - 1] ?? ''
  return { line: lines.length, column: [...current].length + 1 }
}
