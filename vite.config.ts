// vite.config.ts
import path from 'path'
import { defineConfig } from 'vite'

import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Essential for shadcn/ui to resolve imports like '@/components/ui/button'
      '@': path.resolve(__dirname, './src')
    }
  }
})
