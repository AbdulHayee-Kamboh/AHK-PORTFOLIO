const { test } = require('node:test');
const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
const { join } = require('node:path');
const { homepage } = require('../package.json');

const root = join(__dirname, '..');
const readme = readFileSync(join(root, 'README.md'), 'utf8');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const links = [...readme.matchAll(/\]\(([^)\s]+)\)/g)].map(match => match[1]);

test('README file links and the portfolio preview point to existing files', () => {
  const local = links.filter(link => !/^(?:[a-z]+:|#)/i.test(link));
  assert.ok(local.some(link => link.startsWith('docs/')), 'missing preview image');
  for (const link of local) {
    assert.ok(existsSync(join(root, link.split('#')[0])), link);
  }
});

test('README demo and résumé links match the published site structure', () => {
  const urls = links.filter(link => link.startsWith(homepage + '/')).map(link => new URL(link));
  for (const id of ['project', 'achievement']) {
    assert.ok(urls.some(url => url.hash === '#' + id), 'missing demo link for ' + id);
    assert.ok(html.includes('id="' + id + '"'), 'missing section ' + id);
  }
  const pdf = urls.find(url => url.pathname.endsWith('.pdf'));
  assert.ok(pdf, 'missing résumé link');
  assert.ok(html.includes('href="' + pdf.pathname.slice(1) + '"'), pdf.href);
});
