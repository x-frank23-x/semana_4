import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,  // Para coincidir con Docker Compose
    host: true,  // Permite acceso desde contenedores
  },
})