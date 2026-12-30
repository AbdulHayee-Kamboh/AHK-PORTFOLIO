const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { Script } = require('node:vm');
const { preview } = require('../scripts/serve');

const root = join(__dirname, '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const links = [...html.matchAll(/\b(?:href|src)="([^"]+)"/g)].map(m => m[1]);
const server = preview();
let base;

before(async () => {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port + '/';
});
after(() => server.close());

test('the home page and every local asset load from the preview server', async () => {
  assert.equal(await (await fetch(base)).text(), html);
  const local = links.filter(url => !/^(?:#|[a-z]+:)/i.test(url));
  for (const path of new Set(local)) {
    const response = await fetch(base + path);
    assert.equal(response.status, 200, path);
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.ok(bytes.length > 0, path);
    assert.deepEqual(bytes, readFileSync(join(root, path)), path);
    if (path.endsWith('.js')) new Script(bytes.toString(), { filename: path });
  }
});

test('all internal links, SVG references and accessibility labels have a target', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  const targets = new Set(ids);
  assert.equal(targets.size, ids.length, 'duplicate ID');
  for (const link of links.filter(url => url.startsWith('#'))) {
    assert.ok(targets.has(link.slice(1)), link);
  }
  for (const [, refs] of html.matchAll(/aria-(?:controls|labelledby|describedby)="([^"]+)"/g)) {
    for (const id of refs.split(/\s+/)) assert.ok(targets.has(id), id);
  }
});

test('the résumé downloads in the header and footer both serve the PDF', async () => {
  const pdfLinks = links.filter(url => url.endsWith('.pdf'));
  assert.deepEqual(pdfLinks, ['Abdul-Hayee-Resume.pdf', 'Abdul-Hayee-Resume.pdf']);
  const response = await fetch(base + pdfLinks[0]);
  assert.equal(response.headers.get('content-type'), 'application/pdf');
  const pdf = Buffer.from(await response.arrayBuffer());
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  assert.ok(pdf.subarray(-128).includes('%%EOF'));
});

test('the project owns the only move counter', () => {
  assert.equal(html.match(/\bdata-count\b/g)?.length, 1);
  const project = html.split('id="project"')[1].split('</section>')[0];
  assert.match(project, /\bdata-count\b/);
  for (const command of ['mix', 'undo', 'solve']) {
    assert.ok(project.includes('data-command="' + command + '"'));
  }
});

test('trophy frames and both sets of sprite sheets are complete WebP files', () => {
  function check(file) {
    const data = readFileSync(join(root, 'media', 'trophy', file));
    assert.equal(data.toString('ascii', 0, 4), 'RIFF', file);
    assert.equal(data.toString('ascii', 8, 12), 'WEBP', file);
    assert.equal(data.readUInt32LE(4) + 8, data.length, file);
  }
  for (let i = 0; i < 72; i++) check(String(i).padStart(2, '0') + '.webp');
  for (const width of [416, 560]) {
    for (let i = 0; i < 8; i++) check('turn/' + width + '-' + i + '.webp');
  }
});

test('only site files are served by the preview', async () => {
  for (const path of ['.git/config', '.env', 'tests/site.test.js', 'missing.html']) {
    assert.equal((await fetch(base + path)).status, 404, path);
  }
  assert.equal((await fetch(base, { method: 'POST' })).status, 405);
});
