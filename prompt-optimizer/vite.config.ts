import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import electron from 'vite-plugin-electron/simple'

// https://vite.dev/config/
export default defineConfig(async () => {
  const electronPlugins =
    process.env.ELECTRON_DISABLED === 'true'
      ? []
      : await electron({
          main: {
            entry: 'electron/main.ts',
          },
          preload: {
            input: 'electron/preload.ts',
          },
        })

  return {
    plugins: [react(), ...electronPlugins],
    server: {
      host: '127.0.0.1',
      port: 5173,
    },
    preview: {
      host: '127.0.0.1',
      port: 4173,
    },
    clearScreen: false,
  }
})
