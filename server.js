const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/hello.txt', ['hello.txt', 'text/plain; charset=utf-8']],
]);

http.createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-cache');
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const entry = files.get((req.url || '').split('?')[0]);
  if (!entry) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Page not found.');
    return;
  }
  const [filename, type] = entry;
  const stream = fs.createReadStream(path.join(__dirname, filename));
  stream.once('error', () => {
    if (res.headersSent) return res.destroy();
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Could not open this file.');
  });
  stream.once('open', () => {
    res.writeHead(200, { 'Content-Type': type });
    if (req.method === 'HEAD') {
      stream.destroy();
      res.end();
    } else {
      stream.pipe(res);
    }
  });
  res.once('close', () => stream.destroy());
}).listen(process.env.PORT || 3000, '0.0.0.0');
