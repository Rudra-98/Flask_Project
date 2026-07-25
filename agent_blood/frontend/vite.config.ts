import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// In Docker: set BACKEND_URL=http://backend:8000 via environment.
// Locally: defaults to http://localhost:8000.
const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:8000';
const BACKEND_WS  = BACKEND_URL.replace(/^http/, 'ws');

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,   // bind 0.0.0.0 so Docker port mapping works
    proxy: {
      '/api': {
        target: BACKEND_URL,
        changeOrigin: true,
      },
      '/ws': {
        target: BACKEND_WS,
        changeOrigin: true,
        ws: true,
      },
    },
  },
})
