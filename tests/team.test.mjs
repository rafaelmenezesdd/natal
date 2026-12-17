import assert from 'node:assert/strict';
import test from 'node:test';
import { Room } from '../server/room.mjs';
import { mission } from '../public/game/map.js';
const at = (g, [x, z]) => Object.assign(g.player, { x, z, vx: 0, vz: 0 });
const key = (room, id, key = 'KeyE') => {
  room.input(id, { t: 'key', key });
  for (let i = 0; i < 140 && room.players.get(id).push; i++) {
    room.input(id, { t: 'move', push: true, x: 0, z: 0, crouch: true });
    room.tick(1 / 60);
  }
};
function party(query = '') {
  const room = new Room(query);
  const a = room.players.get(room.join(0)),
    b = room.players.get(room.join(0));
  return { room, a, b, home: a.destinations[0] };
}
test('magic tool requires proximity, checks the full sequence, spends once and recharges at sleigh', () => {
  const { room, a, b, home } = party();
  key(room, 0, 'KeyL');
  assert.equal(a.puzzle, null);
  for (const g of [a, b]) {
    at(g, home.door);
    g.action('KeyE');
    assert.ok(!g.inside);
    g.action('KeyL');
    assert.ok(g.puzzle);
  }
  const pattern = a.puzzle.pattern;
  key(room, 0, 'Digit' + (1 + ((pattern[0] + 1) % 3)));
  assert.ok(a.puzzle.miss);
  assert.equal(a.charges, 1);
  for (const n of pattern) key(room, 0, 'Digit' + (n + 1));
  assert.equal(a.charges, 0);
  assert.equal(b.charges, 1);
  assert.equal(b.puzzle, null);
  assert.ok(b.opened.has(home.id));
  key(room, 1);
  assert.ok(b.inside);
  at(a, [-1, 9.7]);
  room.tick(0.01);
  assert.equal(a.charges, 1);
});
test('scout enters without a package and unbolts from inside, courier delivers, late join sees open door', () => {
  const { room, a, b, home } = party('count=1');
  at(b, mission.gifts[0]);
  key(room, 1);
  at(a, mission.gifts[0]);
  key(room, 0);
  assert.ok(!a.held && b.held);
  key(room, 0, 'KeyT');
  assert.equal(a.goalHome.id, home.id);
  at(a, home.routes.find((r) => r.kind === 'window').point);
  key(room, 0);
  for (let i = 0; i < 75; i++) room.tick(1 / 60);
  assert.ok(a.inside && !b.inside);
  at(b, home.door);
  key(room, 1);
  assert.ok(!b.inside);
  at(a, [-1, 0]);
  key(room, 0, 'KeyU');
  assert.equal(room.opened.size, 0);
  at(a, a.room.exit);
  key(room, 0, 'KeyU');
  assert.ok(a.inside && b.opened.has(home.id));
  assert.deepEqual(room.snapshot(room.join(2)).opened, [home.id]);
  assert.equal(party().room.opened.size, 0);
  key(room, 1);
  assert.ok(b.rightRoom && a.space === b.space);
  at(b, b.room.tree);
  key(room, 1);
  assert.equal(a.delivered, 0);
  at(b, [0.15, -3.85]);
  key(room, 1);
  at(b, [-2, 1]);
  key(room, 1);
  assert.equal(a.delivered, 1);
  at(a, a.room.exit);
  key(room, 0);
  at(a, [-1, 9.7]);
  key(room, 0);
  assert.ok(a.done && b.done && !b.failed);
  room.input(1, { t: 'retry', epoch: 1 });
  assert.equal(room.opened.size, 0);
  assert.equal(room.round, 1);
  assert.equal(room.players.get(0).delivered, 0);
});
test('a dropped parcel stays in its room and a teammate can pick it up, shared noise fails everyone', () => {
  const { room, a, b, home } = party();
  room.join(2);
  const c = room.players.get(2);
  at(a, mission.gifts[0]);
  key(room, 0);
  a.teleport(home);
  b.teleport(home);
  key(room, 0, 'KeyQ');
  c.teleport(a.destinations[2]);
  assert.notEqual(c.task.kind, 'pick');
  key(room, 1);
  assert.equal(b.held.id, 0);
  a.sound(0.64);
  room.tick(0.01);
  assert.ok(b.noise >= 0.62 && c.noise === 0);
  b.sound(0.5);
  room.tick(0.01);
  assert.ok(!a.failed && !b.failed && !c.failed);
  at(a, [0.65, -0.93]);
  for (let i = 0; i < 400; i++) room.tick(1 / 60);
  assert.ok(a.failed && b.failed && c.failed);
  assert.equal(room.snapshot(2).loss.id, home.id);
});
test('server bounds movement and caps team, recovers gift on disconnect', () => {
  const { room, a, b } = party();
  assert.equal(room.join(0), 2);
  assert.equal(room.join(3), 3);
  assert.equal(room.join(0), null);
  room.input(0, { t: 'move', x: 10, z: 50 });
  assert.ok(Math.hypot(a.controls.x, a.controls.z) <= 1.00001);
  at(a, mission.gifts[0]);
  key(room, 0);
  room.remove(0);
  at(b, mission.gifts[0]);
  key(room, 1);
  assert.equal(b.held.id, 0);
});
