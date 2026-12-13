import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/little-days/' : '/',
  plugins: [
    tailwindcss(),
    {
      name: 'animation-lab-directory',
      configureServer(server) {
        server.middlewares.use((request, response, next) => {
          if (!/^\/animation-lab(?:\?|$)/.test(request.url ?? '')) return next();
          response.writeHead(302, { Location: request.url.replace('/animation-lab', '/animation-lab/') });
          response.end();
        });
      },
    },
  ],
  build: {
    rolldownOptions: {
      input: [
        fileURLToPath(new URL('./index.html', import.meta.url)),
        fileURLToPath(new URL('./animation-lab/index.html', import.meta.url)),
      ],
    },
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-dom/client', 'radix-ui'],
  },
}));
