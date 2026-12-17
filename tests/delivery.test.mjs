import assert from 'node:assert/strict';
import test from 'node:test';
import { Delivery } from '../public/game/simulation.js';
import { mission, village, collide, grounds, livingRoom, readMap } from '../public/game/map.js';

const winter = grounds(village(2412));
const home = livingRoom();

test('the seed reproduces a district and leaves delivery points accessible', () => {
  assert.deepEqual(village(2412), village(2412));
  assert.notDeepEqual(village(2412).homes, village(19).homes);
  for (let seed = 0; seed < 150; seed++) {
    const { trees } = village(seed);
    for (const [x, z] of [...mission.gifts, mission.entrance]) {
      for (const [tx, tz, height] of trees) assert.ok(Math.hypot(x - tx, z - tz) > 0.24 * height + 0.5);
    }
  }
});

test('a route with three deliveries finishes only after returning to the sleigh', () => {
  for (const seed of [2412, 0, 4294967295, ...Array.from({ length: 150 }, (_, i) => (i + 1) * 7919)]) {
    const layout = village(seed, seed % 2 ? 0.55 : 1.5, 4 + (seed % 7));
    const game = new Delivery(grounds(layout), home, 3);
    function walk(x, z) {
      for (let i = 0; i < 1200; i++) {
        const dx = x - game.player.x,
          dz = z - game.player.z;
        const distance = Math.hypot(dx, dz);
        if (distance < 0.18) return;
        const speed = Math.max(distance, 1);
        game.tick(1 / 60, { x: dx / speed, z: dz / speed, crouch: game.inside });
      }
      assert.fail(
        'unreachable destination ' +
          [x, z] +
          ' from ' +
          [game.player.x, game.player.z] +
          ' seed ' +
          seed,
      );
    }
    function use(kind) {
      assert.equal(game.task.kind, kind);
      assert.ok(game.task.ready);
      game.action('KeyE');
    }
    game.action('KeyE');
    assert.equal(game.held, null);
    for (const [x, z] of [mission.gifts[0], mission.gifts[2], mission.gifts[1]]) {
      if (game.delivered) walk(0, -2.6);
      if (x < -2) walk(x, -2.6);
      walk(x, z);
      use('pick');
      const { door, side, number } = layout.destinations[game.held.id];
      assert.equal(game.task.number, number);
      if (side) {
        walk(14.35 * side, -2.6);
        walk(14.35 * side, door[1]);
        walk(...door);
      } else {
        walk(0, -2.6);
        walk(0, -6.14);
      }
      use('enter');
      walk(-0.1, -2.4);
      use('deliver');
      walk(2.51, -2.65);
      use('leave');
      assert.equal(game.done, false);
      if (side) {
        walk(14.35 * side, door[1]);
        walk(14.35 * side, -2.6);
        walk(0, -2.6);
      }
    }
    walk(0, 7.4);
    walk(-1.12, 8);
    use('finish');
    assert.equal(game.done, true);
    assert.equal(game.delivered, 3);
    assert.equal(game.awakened, 0);
  }
});

test('map configuration keeps mission size, weather and bounded district size', () => {
  const settings = readMap(new URLSearchParams('seed=0&count=1&buildings=4&density=1.5&weather=storm'));
  assert.deepEqual(settings, { seed: 0, count: 1, buildings: 4, density: 1.5, weather: 'storm' });
  assert.equal(village(settings.seed, settings.density, settings.buildings).homes.length, 4);
  assert.equal(readMap(new URLSearchParams('buildings=9999')).buildings, 10);
});

test('thrown gifts can be recovered and sleep reacts to noise', () => {
  const game = new Delivery(winter, home, 1);
  const p = game.player;
  p.z = 6.6;
  game.action('KeyE');
  game.action('KeyQ');
  for (let i = 0; i < 120; i++) game.tick(1 / 60, { x: 0, z: 0 });
  assert.equal(game.gifts[0].y, 0);
  assert.ok(game.gifts[0].z < 5);
  game.action('KeyR');
  assert.equal(game.gifts[0].z, 6.5);
  game.moveDoor(true);
  game.sound(0.6);
  game.sound(0.7);
  assert.equal(game.awakened, 1);
  assert.ok(game.alert > 0);
  game.action('Space');
  for (let i = 0; i < 60; i++) game.tick(1 / 60, { x: 0, z: 0 });
  assert.equal(game.player.grounded, true);
  assert.equal(game.player.y, 0);
});

test('collisions keep the courier outside a solid wall and within map bounds', () => {
  const p = { x: 50, z: -50 };
  collide(p, winter, 0.42);
  assert.ok(p.x < 18.25 && p.z > -14);
  const pos = { x: 0, z: -7.9 };
  collide(pos, winter, 0.42);
  assert.ok(pos.z > -7.1);
});
