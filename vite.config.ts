import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// En desarrollo el panel llama a /api y /images en su mismo origen y Vite lo reenvía a la API .NET.
// Así la cookie de sesión es "same-site" sin configurar CORS.
const apiTarget = process.env.VITE_API_PROXY ?? 'http://localhost:5080'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    proxy: {
      '/api': apiTarget,
      '/images': apiTarget,
    },
  },
  preview: { port: 4174 },
})
