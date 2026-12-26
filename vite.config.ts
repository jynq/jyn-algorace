import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative paths work both under github.io/<repo>/ and at the root of a custom domain.
  base: './',
  plugins: [react()],
})
