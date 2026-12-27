import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

export const out = path.join(process.cwd(), 'out');
export const base = '/how-to-be-boring';

export const walk = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));

const isFile = (file: string) => fs.existsSync(file) && fs.statSync(file).isFile();

/** Find a file the way GitHub Pages does: exact name, then .html, then a folder's index. */
export function resolvePage(pathname: string) {
  if (pathname !== base && !pathname.startsWith(`${base}/`)) return null;
  const target = path.normalize(path.join(out, decodeURIComponent(pathname.slice(base.length))));
  if (!target.startsWith(out)) return null;
  return [target, `${target}.html`, path.join(target, 'index.html')].find(isFile) ?? null;
}

const types: Record<string, string> = {
  html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', txt: 'text/plain; charset=utf-8',
  xml: 'application/xml', woff2: 'font/woff2', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', ico: 'image/x-icon', pdf: 'application/pdf',
};

/** Serve out/ like GitHub Pages, including the base path, the 404 page and gzip. */
export async function serve(port = 0) {
  const { gzipSync } = await import('node:zlib');
  const server = http.createServer((req, res) => {
    let file: string | null = null;
    try {
      file = resolvePage(new URL(req.url ?? '/', 'http://localhost').pathname);
    } catch {
      // A malformed address gets the 404 page.
    }
    const name = file ?? path.join(out, '404.html');
    const type = types[path.extname(name).slice(1)] ?? 'application/octet-stream';
    let body: Buffer = fs.readFileSync(name);
    const headers: Record<string, string> = { 'Content-Type': type, 'Cache-Control': 'max-age=600' };
    if (/text|json|xml/.test(type) && /gzip/.test(String(req.headers['accept-encoding']))) {
      body = gzipSync(body);
      headers['Content-Encoding'] = 'gzip';
    }
    res.writeHead(file ? 200 : 404, headers).end(body);
  });
  await new Promise<void>((done) => server.listen(port, '127.0.0.1', done));
  const address = server.address();
  const actual = typeof address === 'object' && address ? address.port : port;
  return { url: `http://localhost:${actual}${base}`, close: () => server.close() };
}
