import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const API_ROUTES: Record<string, string> = {
  '/api/health': '/api/health.ts',
  '/api/movies': '/api/movies.ts',
  '/api/movie-detail': '/api/movie-detail.ts',
  '/api/ai-recommend': '/api/ai-recommend.ts',
};

const SECRET_KEYS = [
  'TMDB_READ_ACCESS_TOKEN',
  'TMDB_API_KEY',
  'GEMINI_API_KEY',
  'GEMINI_MODEL',
] as const;

/**
 * Reads `.env` and `.env.local` directly from disk in Node without relying on
 * Vite's `loadEnv` (which refuses to overwrite keys once `process.env[k] = ""` is set).
 * Never exposes any secret to `define` or the browser bundle.
 */
function syncServerSecretsFromEnvFiles(rootDir: string) {
  const parsedFromFiles: Record<string, string> = {};

  for (const fileName of ['.env', '.env.local']) {
    const fullPath = path.join(rootDir, fileName);
    if (!fs.existsSync(fullPath)) continue;
    const content = fs.readFileSync(fullPath, 'utf8');
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIdx = line.indexOf('=');
      if (eqIdx <= 0) continue;
      const key = line.slice(0, eqIdx).trim();
      let val = line.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1).trim();
      }
      parsedFromFiles[key] = val;
    }
  }

  for (const key of SECRET_KEYS) {
    if (key in parsedFromFiles) {
      process.env[key] = parsedFromFiles[key];
    }
  }
}

function feelframeLocalApiPlugin(): Plugin {
  return {
    name: 'feelframe-local-api',
    configureServer(server) {
      syncServerSecretsFromEnvFiles(server.config.root);

      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url ?? '';
        if (!rawUrl.startsWith('/api/')) {
          next();
          return;
        }

        const parsed = new URL(rawUrl, 'http://localhost');
        const modulePath = API_ROUTES[parsed.pathname];
        if (!modulePath) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(
            JSON.stringify({
              errorCode: 'api_route_unreachable',
              error: `ไม่พบเส้นทาง API: ${parsed.pathname}`,
            })
          );
          return;
        }

        try {
          // Always re-sync from `.env.local` on disk so live edits apply immediately
          syncServerSecretsFromEnvFiles(server.config.root);

          const query: Record<string, string> = {};
          parsed.searchParams.forEach((value, key) => {
            query[key] = value;
          });

          let rawBody = '';
          if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
            rawBody = await new Promise<string>((resolve, reject) => {
              const chunks: Uint8Array[] = [];
              req.on('data', (chunk: Uint8Array) => chunks.push(chunk));
              req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
              req.on('error', reject);
            });
          }

          const mod = (await server.ssrLoadModule(modulePath)) as {
            default: (apiReq: unknown, apiRes: unknown) => Promise<void>;
          };

          const apiReq = {
            method: req.method,
            query,
            headers: req.headers,
            body: rawBody || undefined,
          };

          const apiRes = {
            status(code: number) {
              res.statusCode = code;
              return this;
            },
            setHeader(name: string, value: string) {
              res.setHeader(name, value);
            },
            json(payload: unknown) {
              if (!res.getHeader('Content-Type')) {
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
              }
              res.end(JSON.stringify(payload));
            },
            end() {
              res.end();
            },
          };

          await mod.default(apiReq, apiRes);
        } catch {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(
            JSON.stringify({
              errorCode: 'network_error',
              error: 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์ API ขณะประมวลผลคำขอ',
            })
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), feelframeLocalApiPlugin()],
});
