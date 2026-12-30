const { test } = require('node:test');
const assert = require('node:assert/strict');
const { newCube, turn, invert, complete, view, pick, names } = require('../js/cube');

// Rotation produces signed zeroes. They describe the same coordinates.
const snapshot = pieces => JSON.parse(JSON.stringify(pieces));

test('the solved cube has one piece at each of 27 positions', () => {
  const cube = newCube();
  assert.equal(cube.length, 27);
  assert.equal(new Set(cube.map(p => p.at.join(','))).size, 27);
  assert.ok(complete(cube));
  assert.deepEqual([...names].sort(), ['B', 'D', 'F', 'L', 'R', 'U']);
});

for (const face of names) {
  test(face + ' turns just one layer and its inverse restores every piece', () => {
    const cube = newCube();
    const original = snapshot(cube);
    turn(cube, face);
    assert.equal(complete(cube), false);
    // The center rotates in place. Eight other pieces change position.
    const moved = cube.filter(p => p.at.some((v, i) => v !== p.original[i]));
    assert.equal(moved.length, 8);
    assert.equal(new Set(cube.map(p => p.at.join(','))).size, 27);
    turn(cube, invert(face));
    assert.deepEqual(snapshot(cube), original);
    for (let i = 0; i < 4; i++) turn(cube, face);
    assert.deepEqual(snapshot(cube), original);
  });
}

test('reversing a sequence restores positions and orientations', () => {
  const cube = newCube();
  const sequence = ['R', 'U', "R'", 'F', 'D', "B'", "L'", 'R', 'D', 'F'];
  for (const move of sequence) turn(cube, move);
  assert.equal(complete(cube), false);
  for (const move of sequence.reverse()) turn(cube, invert(move));
  assert.deepEqual(snapshot(cube), newCube());
});

test('a center tap picks the facing side and an outside tap misses', () => {
  assert.equal(pick(0.5, 0.5, view(0, 0, 0)), 'F');
  assert.equal(pick(0.5, 0.5, view(Math.PI, 0, 0)), 'B');
  assert.equal(pick(0, 0, view(0, 0, 0)), null);
});
