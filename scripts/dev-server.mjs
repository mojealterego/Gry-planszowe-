import http from 'node:http';
import { createReadStream, realpathSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = realpathSync(path.resolve(projectRoot, process.argv[2] || '.'));
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || '127.0.0.1';
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon'
};

const server = http.createServer((request, response) => {
  if (!['GET', 'HEAD'].includes(request.method || '')) {
    response.writeHead(405, { 'Allow': 'GET, HEAD', 'Cache-Control': 'no-store' }).end();
    return;
  }
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url || '/', 'http://localhost').pathname); }
  catch { response.writeHead(400).end('Bad URL'); return; }
  const relative = path.normalize(pathname.replace(/^\/+/, ''));
  const file = path.resolve(root, !relative || relative === '.' ? 'index.html' : relative);
  const rel = path.relative(root, file);
  if (rel.startsWith('..') || path.isAbsolute(rel)) { response.writeHead(403).end('Forbidden'); return; }
  let info, resolvedFile;
  try {
    resolvedFile = realpathSync(file);
    const resolvedRelative = path.relative(root, resolvedFile);
    if (resolvedRelative.startsWith('..') || path.isAbsolute(resolvedRelative)) { response.writeHead(403, { 'Cache-Control': 'no-store' }).end('Forbidden'); return; }
    info = statSync(resolvedFile);
  } catch { response.writeHead(404, { 'Cache-Control': 'no-store' }).end('Not found'); return; }
  if (!info.isFile()) { response.writeHead(404, { 'Cache-Control': 'no-store' }).end('Not found'); return; }
  const ext = path.extname(resolvedFile).toLowerCase();
  response.writeHead(200, {
    'Content-Type': mime[ext] || 'application/octet-stream',
    'Content-Length': info.size,
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'",
    'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600'
  });
  if (request.method === 'HEAD') response.end();
  else createReadStream(resolvedFile).pipe(response);
});
server.listen(port, host, () => console.log(`BoardVerse running at http://${host}:${port}`));
