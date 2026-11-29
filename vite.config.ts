import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  build: {
    // El manifest le dice a scripts/prerender.mjs qué archivos de CSS y
    // JavaScript corresponden a cada página, para enlazarlos en su HTML.
    manifest: !isSsrBuild,
    rollupOptions: {
      output: {
        // En el build de prerenderizado (--ssr) las dependencias quedan
        // externas, así que ahí no hay nada que separar en chunks.
        manualChunks: isSsrBuild ? undefined : {
          // El cliente de Supabase pesa ~150-200 KB; se usa en la sección
          // pública de Eventos (Home) y en todo /admin. Separarlo en su
          // propio chunk evita que infle el bundle principal que descarga
          // cualquier visitante que solo entra a ver horarios o el rosario.
          supabase: ['@supabase/supabase-js'],
        },
      },
    },
  },
}))
