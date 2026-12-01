import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ command, mode, isPreview }) => {
  const { PROXY_TARGET } = loadEnv(mode, process.cwd(), '')
  const target = PROXY_TARGET?.trim()

  if (command === 'serve' && !isPreview && !target) {
    throw new Error(`PROXY_TARGET is required for the Vite dev server (mode: ${mode})`)
  }

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target,
          changeOrigin: true,
        },
      },
    },
  }
})
