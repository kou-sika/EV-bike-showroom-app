import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,                        // same port you forward
    allowedHosts: ['.devtunnels.ms'],  // allows the tunnel link
    proxy: {
      '/api': 'http://127.0.0.1:8000',     // data from Laravel
      '/storage': 'http://127.0.0.1:8000', // photos from Laravel
    },
  },
})
