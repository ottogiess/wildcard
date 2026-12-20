import { resolve } from 'node:path'
import { defineConfig } from 'electron-vite'

// electron-vite builds the three Electron targets in one go:
//   main     -> out/main      (Node.js, privileged)
//   preload  -> out/preload   (bridge, runs sandboxed)
//   renderer -> out/renderer  (web page, no Node.js access)
export default defineConfig({
  main: {
    build: { sourcemap: true },
  },
  preload: {
    build: { sourcemap: true },
  },
  renderer: {
    root: resolve(__dirname, 'src/renderer'),
    build: {
      sourcemap: true,
      rollupOptions: { input: resolve(__dirname, 'src/renderer/index.html') },
    },
  },
})
