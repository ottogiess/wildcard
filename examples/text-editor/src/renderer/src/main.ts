import { fileName } from '../../shared/document'
import type { MenuCommand } from '../../shared/ipc'
import { caretPosition, computeStats } from '../../shared/text-stats'

function $<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector)
  if (!el) throw new Error(`Missing element ${selector}`)
  return el
}

const editor = $<HTMLTextAreaElement>('#editor')
const statusFile = $('#status-file')
const statusPosition = $('#status-position')
const statusStats = $('#status-stats')

/** The renderer owns the text; the main process owns file access and native UI. */
const doc = {
  filePath: null as string | null,
  savedContent: '',
  get dirty(): boolean {
    return editor.value !== this.savedContent
  },
}

let reported: { filePath: string | null; dirty: boolean } | null = null

function render(): void {
  const { lines, words, characters } = computeStats(editor.value)
  const { line, column } = caretPosition(editor.value, editor.selectionStart)
  statusFile.textContent = fileName(doc.filePath) + (doc.dirty ? ' (modified)' : '')
  statusPosition.textContent = `Ln ${line}, Col ${column}`
  statusStats.textContent = `${lines} lines · ${words} words · ${characters} characters`

  // Only notify the main process when something it cares about changed.
  if (reported?.dirty !== doc.dirty || reported.filePath !== doc.filePath) {
    reported = { filePath: doc.filePath, dirty: doc.dirty }
    window.api.setDocumentState(reported)
  }
}

function load(filePath: string | null, content: string): void {
  doc.filePath = filePath
  doc.savedContent = content
  editor.value = content
  editor.setSelectionRange(0, 0)
  editor.scrollTop = 0
  editor.focus()
  render()
}

async function confirmIfDirty(): Promise<boolean> {
  return !doc.dirty || (await window.api.confirmDiscard())
}

async function save(forceDialog: boolean): Promise<boolean> {
  const content = editor.value
  if (doc.filePath && !forceDialog) {
    await window.api.saveFile(doc.filePath, content)
  } else {
    const chosen = await window.api.saveFileAs(content, doc.filePath)
    if (!chosen) return false
    doc.filePath = chosen
  }
  doc.savedContent = content
  render()
  return true
}

const commands: Record<MenuCommand, () => Promise<void>> = {
  new: async () => {
    if (await confirmIfDirty()) load(null, '')
  },
  open: async () => {
    if (!(await confirmIfDirty())) return
    const file = await window.api.openFile()
    if (file) load(file.filePath, file.content)
  },
  save: async () => {
    await save(false)
  },
  'save-as': async () => {
    await save(true)
  },
  'save-and-close': async () => {
    if (await save(false)) window.api.closeWindow()
  },
}

let busy = false
window.api.onMenuCommand(async (command) => {
  if (busy) return // ignore commands while a dialog is already open
  busy = true
  try {
    await commands[command]()
  } catch (error) {
    alert(`Operation failed: ${(error as Error).message}`)
  } finally {
    busy = false
  }
})

// Tab inserts a tab character instead of moving the focus.
editor.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab' || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey)
    return
  event.preventDefault()
  editor.setRangeText('\t', editor.selectionStart, editor.selectionEnd, 'end')
  render()
})
editor.addEventListener('input', render)
document.addEventListener('selectionchange', render)

load(null, '')
