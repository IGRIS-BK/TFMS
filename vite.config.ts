import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
<<<<<<< HEAD
import path from 'path'
=======
import tailwindcss from '@tailwindcss/vite'
>>>>>>> 74a1761c8e5dedf3bd6edcdb854bafbd4f45f697

export default defineConfig({
<<<<<<< HEAD
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'), // optional @ alias
    },
  },
=======
  plugins: [react(), tailwindcss()],
>>>>>>> 74a1761c8e5dedf3bd6edcdb854bafbd4f45f697
})
