import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'IQQA_')
  const target = env.IQQA_API_PROXY_TARGET || 'https://iqqabackend-production.up.railway.app'
  return {
    plugins: [react(), tailwindcss()],
    define: {
      __IQQA_SOCKET_URL__: JSON.stringify(target),
    },
    server: {
      proxy: {
        '/api/v1': {
          target,
          changeOrigin: true,
        },
        '/socket.io': {
          target,
          changeOrigin: true,
          ws: true,
        },
      },
    },
  }
})
