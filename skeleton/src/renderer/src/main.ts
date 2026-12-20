function $<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector)
  if (!el) throw new Error(`Missing element ${selector}`)
  return el
}

async function init(): Promise<void> {
  const info = await window.api.getAppInfo()
  $('#app-info').textContent =
    `${info.name} v${info.version} — ${info.platform}/${info.arch} — ` +
    `Electron ${info.versions.electron}, Chrome ${info.versions.chrome}, Node ${info.versions.node}`

  $<HTMLFormElement>('#greet-form').addEventListener('submit', async (event) => {
    event.preventDefault()
    const name = $<HTMLInputElement>('#name').value
    $('#greeting').textContent = await window.api.greet(name)
  })
}

void init()
