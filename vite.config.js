import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const API_PROXY = {
  '/api': { target: 'http://127.0.0.1:8000', changeOrigin: true },
  '/media': { target: 'http://127.0.0.1:8000', changeOrigin: true },
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react()],
    server: {
      host: env.VITE_DEV_SERVER_HOST || 'localhost',
      port: Number(env.VITE_DEV_SERVER_PORT) || 5173,
      strictPort: true,
      proxy: API_PROXY,
    },
    preview: {
      host: env.VITE_DEV_SERVER_HOST || 'localhost',
      port: Number(env.VITE_DEV_SERVER_PORT) || 5173,
      strictPort: true,
      proxy: API_PROXY,
    },
  }
})
