import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const env =
  (globalThis as { process?: { env?: Record<string, string | undefined> } })
    .process?.env ?? {};

export default defineConfig({
  plugins: [react()],
  clearScreen: false,
  server: {
    port: 5173,
    strictPort: true,
    host: true,
  },
  envPrefix: ['VITE_', 'TAURI_ENV_'],
  build: {
    target: env.TAURI_ENV_PLATFORM === 'windows' ? 'chrome105' : 'modules',
    minify: !env.TAURI_ENV_DEBUG ? 'esbuild' : false,
    sourcemap: !!env.TAURI_ENV_DEBUG,
  },
});
