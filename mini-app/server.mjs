import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';

const files = new Map([
  ['/', ['./index.html', 'text/html']],
  ['/style.css', ['./style.css', 'text/css']],
  ['/app.mjs', ['./app.mjs', 'text/javascript']],
  ['/view.mjs', ['./view.mjs', 'text/javascript']],
  ['/examples/prices.mjs', ['../examples/prices.mjs', 'text/javascript']],
  ['/history.json', ['../fixtures/history.json', 'application/json']],
]);

export function createPreview() {
  return createServer(async (request, response) => {
    response.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'");
    response.setHeader('X-Content-Type-Options', 'nosniff');
    const file = files.get(request.url);
    if (!file || request.method !== 'GET') return response.writeHead(404).end();
    try {
      const body = await readFile(new URL(file[0], import.meta.url));
      response.writeHead(200, { 'Content-Type': file[1] + '; charset=utf-8' }).end(body);
    } catch {
      response.writeHead(500).end();
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createPreview().listen(4173, '127.0.0.1', () => {
    console.log('Synthetic Mini App preview at http://127.0.0.1:4173/');
  });
}
