import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import electron from 'vite-plugin-electron/simple';
import path from 'path';

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  const useElectron = command === 'serve' || process.env.ELECTRON === 'true';

  return {
    plugins: [
      react(),
      tailwindcss(),
      ...(useElectron
        ? [
            electron({
              main: {
                entry: 'electron/main.ts',
              },
            }),
          ]
        : []),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 8000,
      open: true,
    },
  };
});
