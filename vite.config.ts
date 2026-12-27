import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { cloudflare } from '@cloudflare/vite-plugin';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    cloudflare(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.svg', 'art/3d/*.jpg', 'audio/**/*.{mp3,wav}'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,woff2,mp3,wav}'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        navigateFallbackDenylist: [/^\/api\//],
      },
      manifest: {
        name: 'Sapa Pulau',
        short_name: 'Sapa Pulau',
        description: 'Main Tenang, Kenal Indonesia',
        theme_color: '#1E9FF2',
        background_color: '#E7F6FF',
        display: 'standalone',
        icons: [
          {
            src: '/icons/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
          },
          {
            src: '/icons/maskable-icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
});
