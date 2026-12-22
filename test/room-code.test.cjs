const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync(require.resolve('../index.html'), 'utf8');
const code = html.slice(html.indexOf('function normTarget('), html.indexOf('var CUSTOM='));
const { codeFor } = vm.runInNewContext(code + '\n({ codeFor })');

test('all links on one host share the room even without a slash before a query or fragment', () => {
  const plain = codeFor('example.org');
  for (const link of ['https://example.org?ref=invite', 'example.org#home',
    'https://WWW.Example.org/path?view=1#top', 'http://example.org/']) {
    assert.equal(codeFor(link), plain, link);
  }
});

test('different subdomains stay distinct and an empty input falls back to a rolled room', () => {
  assert.notEqual(codeFor('store.example.org'), codeFor('blog.example.org'));
  assert.equal(codeFor('  '), '');
});
