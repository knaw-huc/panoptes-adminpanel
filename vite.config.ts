import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tanstackRouter from "@tanstack/router-plugin/vite";

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [
      tanstackRouter({
          target: 'react',
          autoCodeSplitting: command === 'build',
      }),
      react(),
  ],
}));
