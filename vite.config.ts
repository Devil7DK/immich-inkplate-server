import react from '@vitejs/plugin-react';
import { configDotenv } from 'dotenv';
import { defineConfig } from 'vite';

configDotenv();

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist/public',
  },
  clearScreen: false,
  server: {
    middlewareMode: true,
  },
});
