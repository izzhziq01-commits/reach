import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';

const production = process.argv.includes('--production');
const portIndex = process.argv.indexOf('--port');
const port = portIndex > -1 ? Number(process.argv[portIndex + 1]) : production ? 4173 : 5173;
const root = resolve(production ? 'dist' : '.');
const types = { '.html': 'text/html', '.mjs': 'text/javascript', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    const route = pathname === '/' ? '/index.html' : pathname;
    const vendor = !production && route.startsWith('/vendor/three/');
    const base = vendor ? resolve('node_modules/three') : !production && route.startsWith('/media/') ? resolve(root, 'public') : root;
    const file = resolve(base, '.' + (vendor ? route.slice('/vendor/three'.length) : route));
    const type = types[extname(file)];
    if (!file.startsWith(base + sep) || !type || !(await stat(file)).isFile()) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
    if (request.method === 'HEAD') response.end();
    else createReadStream(file).pipe(response);
  } catch {
    response.writeHead(404).end();
  }
}).listen(port, '127.0.0.1', () => process.stdout.write(`Local preview http://127.0.0.1:${port}/\n`));
