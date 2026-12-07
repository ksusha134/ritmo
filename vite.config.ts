import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({
  // Keep the IndexedDB origin stable: :5174 would show a different local database.
  server: { port: 5173, strictPort: true },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/ritmo-192.png', 'icons/ritmo-512.png', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Ritmo — трекер привычек', short_name: 'Ritmo', description: 'Привычки в твоём ритме',
        theme_color: '#faf9f6', background_color: '#faf9f6', display: 'standalone', start_url: '/', scope: '/',
        lang: 'ru', icons: [
          {src:'/icons/ritmo-192.png', sizes:'192x192', type:'image/png', purpose:'any maskable'},
          {src:'/icons/ritmo-512.png', sizes:'512x512', type:'image/png', purpose:'any maskable'}
        ]
      },
      workbox: {navigateFallback: '/index.html', globPatterns:['**/*.{js,css,html,svg,png,woff2}'], cleanupOutdatedCaches:true}
    })
  ],
  test: { environment:'node', include:['tests/**/*.test.ts'] }
});
