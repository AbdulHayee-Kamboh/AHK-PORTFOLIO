const { test } = require('node:test');
const assert = require('node:assert/strict');
const { fixture } = require('./animation-fixture');

function setup(options) {
  const page = fixture(options);
  page.run('main.js');
  const board = page.select('.turntable');
  const button = page.select('.spin-once');
  return {
    ...page, board, button,
    click: () => button.emit('click'),
    angle: () => Number(board.attrs['aria-valuenow']),
  };
}

for (const [width, tile] of [[320, 416], [480, 560]]) {
  test('a spin uses all 72 views in order at ' + width + 'px', async () => {
    const { button, click, draws, images, frame, angle, select } = setup({ width });
    assert.equal(images.length, 0);
    await click();
    assert.equal(button.textContent, 'Stop spin');
    for (let n = 0; n < 180; n++) frame();
    assert.deepEqual(images, Array.from({ length: 8 }, (_, i) =>
      'media/trophy/turn/' + tile + '-' + i + '.webp'));
    // The front image is view zero, then 71 views are drawn from 3 × 3 sheets.
    const views = draws.map(({ src, x, y, size }) => {
      assert.equal(size, tile);
      return images.indexOf(src) * 9 + x / tile + 3 * y / tile;
    });
    assert.deepEqual(views, Array.from({ length: 71 }, (_, i) => i + 1));
    assert.equal(angle(), 0);
    assert.equal(select('#cup-spin').hidden, true);
    assert.equal(button.textContent, 'Spin trophy');
  });
}

test('stop, keyboard and drag controls share a rotation angle', async () => {
  const { board, click, frame, angle, images } = setup({ width: 400 });
  await click();
  for (let i = 0; i < 20; i++) frame();
  await click();
  const stopped = angle();
  assert.ok(stopped > 0 && stopped < 180);
  frame(500);
  assert.equal(angle(), stopped);
  for (const [key, expected] of [['Home', 0], ['ArrowLeft', 350], ['ArrowRight', 0]]) {
    await board.emit('keydown', { key });
    frame();
    assert.equal(angle(), expected);
  }
  await board.emit('pointerdown', { pointerId: 1, button: 0, clientX: 20 });
  await board.emit('pointermove', { pointerId: 1, clientX: 120 });
  await board.emit('pointerup', { pointerId: 1 });
  frame();
  assert.equal(angle(), 90);
  assert.equal(images.length, 8, 'previously loaded sheets are reused');
});

test('a failed sheet can be retried without reloading the other seven', async () => {
  const { button, click, images, frame, angle } = setup({ failImage: true });
  await click();
  assert.equal(button.textContent, 'Retry spin');
  await click();
  assert.equal(images.length, 9);
  for (let n = 0; n < 180; n++) frame();
  assert.equal(angle(), 0);
  assert.equal(button.textContent, 'Spin trophy');
});
