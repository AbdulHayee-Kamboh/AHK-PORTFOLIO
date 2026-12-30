// Local preview server. Serve only portfolio assets, even from a Git checkout.
const { createServer } = require('node:http');
const { readFile } = require('node:fs/promises');
const { join, extname } = require('node:path');

const root = join(__dirname, '..');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
};

function preview() {
  return createServer(async (req, res) => {
    if (!['GET', 'HEAD'].includes(req.method)) {
      return res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    }
    const path = req.url.split('?')[0];
    const file = path === '/' ? 'index.html' : path.slice(1);
    const publicPath = /^(?:index\.html|style\.css|Abdul-Hayee-Resume\.pdf|(?:assets|media|js)\/(?:[\w-]+\/)*[\w-]+\.\w+)$/;
    const type = types[extname(file)];
    if (!type || !publicPath.test(file)) return res.writeHead(404).end();
    try {
      const body = await readFile(join(root, file));
      res.writeHead(200, {
        'Content-Type': type,
        'Content-Length': body.length,
        'Cache-Control': 'no-store',
      });
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch {
      res.writeHead(404).end();
    }
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 8080);
  const server = preview();
  server.listen(port, '127.0.0.1', () => {
    console.log('Portfolio running at http://127.0.0.1:' + server.address().port);
  });
}

module.exports = { preview };
