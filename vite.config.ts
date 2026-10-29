import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import { previewApiPlugin } from './src/dev/previewApiPlugin.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In AI Studio cloud container, port 8080 is Nginx reverse proxy.
// Proxying to 8080 in the cloud container causes an infinite loop and 502 Bad Gateway.
// On the user's local machine, 8080 is the Spring Boot server.
const isCloudPreview = Boolean(process.env.APPLET_ID || process.env.NGINX_PORT);

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), previewApiPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      proxy: isCloudPreview
        ? undefined
        : {
            '/api': {
              target: process.env.VITE_API_PROXY_URL || 'http://127.0.0.1:8080',
              changeOrigin: true,
              secure: false,
              ws: true,
            },
          },
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
