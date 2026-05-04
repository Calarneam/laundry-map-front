import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    // enable LAN access: listen on all addresses (0.0.0.0)
    host: true,
    // default Vite port; change if needed
    port: 5173,
    // do not fail if the port is already in use
    strictPort: false,
  },
})
