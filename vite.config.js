import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

function privateCrmAppsPlugin() {
  const mounts = [
    { prefix: '/crm-admin', root: path.resolve(process.cwd(), 'public/crm-admin'), entry: 'admin.html' },
    { prefix: '/crm', root: path.resolve(process.cwd(), 'public/crm'), entry: 'index.html' },
  ];
  return {
    name: 'private-crm-apps',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlPath = (req.url || '').split('?')[0];
        for (const m of mounts) {
          if (urlPath === m.prefix || urlPath.startsWith(`${m.prefix}/`)) {
            const relPath = urlPath.slice(m.prefix.length).replace(/^\/+/, '');
            const candidate = path.join(m.root, relPath);
            if (relPath && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
              return next();
            }
            const indexFile = path.join(m.root, m.entry);
            if (fs.existsSync(indexFile)) {
              res.statusCode = 200;
              res.setHeader('Content-Type', 'text/html');
              res.end(fs.readFileSync(indexFile));
              return;
            }
          }
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), privateCrmAppsPlugin()],
  server: {
    port: 2026,
    strictPort: true,
    host: '0.0.0.0',
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  }
});
