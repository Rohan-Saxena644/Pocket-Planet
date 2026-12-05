import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { devvit } from '@devvit/start/vite';
import { fileURLToPath } from 'node:url';

export default defineConfig(({ mode }) =>
  mode === 'local-game'
    ? {
        root: fileURLToPath(new URL('./src/client', import.meta.url)),
        plugins: [react()],
        server: { open: '/game.html' },
      }
    : { plugins: [react(), devvit()] },
);
