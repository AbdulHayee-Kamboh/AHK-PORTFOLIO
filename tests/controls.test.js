const { test } = require('node:test');
const assert = require('node:assert/strict');
const { fixture } = require('./animation-fixture');

function setup(options) {
  const page = fixture(options);
  page.run('cube.js');
  const { select } = page;
  return {
    ...page,
    cube: select('#play-cube'),
    command: key => select('[data-command=' + key + ']').emit('click'),
    expectStatus(state, count) {
      assert.equal(select('[data-state]').textContent, state);
      assert.equal(select('[data-count]').textContent, count);
    },
  };
}

test('scramble reports each turn and undo restores the previous counter', async () => {
  const { command, advance, commands, expectStatus, select } = setup();
  expectStatus('Mixed', '0 moves');
  assert.ok(commands[1].disabled);
  const log = select('[data-count]').log;
  const start = log.length;
  await command('mix');
  expectStatus('Scrambling', '0/12 moves');
  assert.ok(commands.every(button => button.disabled));
  await command('undo');
  advance(2000);
  const steps = Array.from({ length: 12 }, (_, n) => n + '/12 moves');
  assert.deepEqual(log.slice(start), [...steps, '12 moves']);
  expectStatus('Scrambled', '12 moves');
  await command('solve');
  advance(4000);
  expectStatus('Solved', '20 moves');
  assert.ok(commands[2].disabled);
  await command('undo');
  advance(2000);
  expectStatus('Scrambled', '12 moves');
  await command('undo');
  advance(1500);
  expectStatus('Mixed', '0 moves');
  assert.ok(commands[1].disabled);
});

test('only face turns count, even when the portrait cube is moving', async () => {
  const { cube, advance, expectStatus, command } = setup();
  advance(5000);
  expectStatus('Mixed', '0 moves');
  const point = { pointerId: 1, button: 0, clientX: 195, clientY: 195 };
  await cube.emit('pointerdown', point);
  await cube.emit('pointerup', point);
  advance(400);
  expectStatus('Mixed', '1 move');
  await cube.emit('pointerdown', point);
  await cube.emit('pointermove', { ...point, clientX: 240 });
  await cube.emit('pointerup', { ...point, clientX: 240 });
  await cube.emit('keydown', { key: 'ArrowLeft' });
  advance(400);
  expectStatus('Mixed', '1 move');
  await cube.emit('keydown', { key: 'R' });
  advance(400);
  expectStatus('Mixed', '2 moves');
  await command('undo');
  advance(400);
  expectStatus('Mixed', '1 move');
});

test('an offscreen scramble pauses and reduced motion finishes the remaining turns', async () => {
  const { advance, select, visibility, command, window, expectStatus } = setup();
  const show = visibility.get(select('.puzzle'));
  await command('mix');
  advance(500);
  const progress = select('[data-count]').textContent;
  show(false);
  advance(3000);
  expectStatus('Scrambling', progress);
  show(true);
  await window.emit('motion-change', { detail: true });
  advance(40);
  expectStatus('Scrambled', '12 moves');
  await command('solve');
  advance(40);
  expectStatus('Solved', '20 moves');
});

test('solving again only reverses turns since the last solved state', async () => {
  const { command, advance, cube, expectStatus } = setup({ reduced: true });
  await command('solve');
  advance(40);
  expectStatus('Solved', '8 moves');
  await cube.emit('keydown', { key: 'U' });
  advance(40);
  await command('solve');
  advance(40);
  expectStatus('Solved', '1 move');
  await command('undo');
  advance(40);
  expectStatus('Mixed', '1 move');
});
