// Development-only static server; Node 22.18+ runs this directly.
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const gameDirectory = fileURLToPath(new URL('./game/', import.meta.url));
const allowedPrefix = resolve(gameDirectory) + sep;
const contentTypes: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
};

createServer((request, response) => {
  try {
    const url = new URL(request.url ?? '/', 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    const resource = pathname.endsWith('/') ? pathname + 'index.html' : pathname;
    const filename = resolve(gameDirectory, '.' + resource);
    if (!filename.startsWith(allowedPrefix)) {
      response.writeHead(403).end();
      return;
    }
    if (!statSync(filename).isFile()) throw new Error('Not a file');
    response.writeHead(200, {
      'Content-Type': contentTypes[extname(filename)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    createReadStream(filename).pipe(response);
  } catch {
    response.writeHead(404).end('Not found');
  }
}).listen(8080, '127.0.0.1', () => console.log('BACKWORDS: http://localhost:8080'));
