import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = path.resolve('.');
try { process.loadEnvFile('.env.local'); } catch {}
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon' };

http.createServer(async (req, res) => {
  const u = new URL(req.url || '/', 'http://127.0.0.1');
  try {
    if (u.pathname.startsWith('/api/')) {
      const name = u.pathname.slice('/api/'.length);
      if (!['lux', 'youtube', 'leitura'].includes(name)) { res.writeHead(404).end(); return; }
      req.query = Object.fromEntries(u.searchParams);
      if (req.method === 'POST') {
        const chunks = []; let size = 0;
        for await (const chunk of req) { size += chunk.length; if (size > 16384) { res.writeHead(413).end(JSON.stringify({ erro: 'pergunta' })); return; } chunks.push(chunk); }
        try { req.body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { req.body = {}; }
      }
      res.status = code => (res.statusCode = code, res);
      res.json = body => { res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(body)); };
      return await require(path.join(root, 'api', name + '.js'))(req, res);
    }
    let pathname = decodeURIComponent(u.pathname);
    if (pathname.endsWith('/')) pathname += 'index.html';
    else if (!path.extname(pathname)) pathname += '.html';
    const file = path.resolve(root, '.' + pathname);
    if (!file.startsWith(root + path.sep) && file !== path.join(root, 'index.html')) throw new Error('path');
    const body = fs.readFileSync(file);
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    res.end(body);
  } catch {
    res.statusCode = 404; res.end('Não encontrado');
  }
}).listen(Number(process.env.PORT) || 3000, '127.0.0.1', () => console.log(`http://127.0.0.1:${Number(process.env.PORT) || 3000}`));
