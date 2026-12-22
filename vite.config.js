import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'IQQA_')
  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '/api/v1': {
          target: env.IQQA_API_PROXY_TARGET || 'https://iqqabackend-production.up.railway.app',
          changeOrigin: true,
        },
      },
    },
  }
})
