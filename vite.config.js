import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

function localApiPlugin() {
  return {
    name: 'local-api',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '');
      if (env.DATABASE_URL && !process.env.DATABASE_URL) {
        process.env.DATABASE_URL = env.DATABASE_URL;
      }

      server.middlewares.use('/api/letters', async (req, res) => {
        const url = new URL(req.url || '/', 'http://localhost');
        req.query = Object.fromEntries(url.searchParams.entries());

        if (req.method === 'POST') {
          const chunks = [];
          for await (const chunk of req) chunks.push(chunk);
          const raw = Buffer.concat(chunks).toString('utf8');
          try {
            req.body = raw ? JSON.parse(raw) : {};
          } catch {
            req.body = {};
          }
        }

        res.status = (code) => {
          res.statusCode = code;
          return res;
        };
        res.json = (data) => {
          if (!res.headersSent) {
            res.setHeader('Content-Type', 'application/json');
          }
          res.end(JSON.stringify(data));
          return res;
        };

        const { default: handler } = await import('./api/letters.js');
        await handler(req, res);
      });
    },
  };
}

export default defineConfig({ plugins: [react(), localApiPlugin()] });
