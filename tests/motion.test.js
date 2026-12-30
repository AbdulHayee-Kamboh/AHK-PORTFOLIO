const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const script = readFileSync(join(__dirname, '../js/motion.js'), 'utf8');

function motionPaused({ saved = null, reduced = false, storageBlocked = false }) {
  const classes = new Set();
  vm.runInNewContext(script, {
    document: { documentElement: { classList: classes } },
    matchMedia: query => ({ matches: reduced && query === '(prefers-reduced-motion: reduce)' }),
    localStorage: {
      getItem(key) {
        if (storageBlocked) throw new Error('Storage is unavailable');
        return key === 'ah-motion' ? saved : null;
      },
    },
  });
  return classes.has('still');
}

test('the system motion preference is applied before the first paint', () => {
  assert.equal(motionPaused({}), false);
  assert.equal(motionPaused({ reduced: true }), true);
});

test('an explicit preference overrides the system setting', () => {
  assert.equal(motionPaused({ saved: 'off' }), true);
  assert.equal(motionPaused({ saved: 'on', reduced: true }), false);
});

test('blocked local storage falls back to the system preference', () => {
  assert.equal(motionPaused({ storageBlocked: true, reduced: true }), true);
  assert.equal(motionPaused({ storageBlocked: true }), false);
});
