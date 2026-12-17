import assert from 'node:assert/strict';
import test from 'node:test';
import { Room } from '../server/room.mjs';
import { CityDelivery } from '../public/game/dispatch.js';
import { cityGrounds, cityPlan, citySettings } from '../public/game/city.js';
import { visible } from '../public/game/stealth.js';
const game = () => new CityDelivery(cityGrounds(cityPlan(citySettings(new URLSearchParams()))));
const at = (g, [x, z]) => Object.assign(g.player, { x, z, vx: 0, vz: 0 });
function tick(g, n = 160, input = {}) {
  for (let i = 0; i < n; i++) g.tick(1 / 60, { x: 0, z: 0, ...input });
}
const chimney = (h) => h.routes.find((r) => r.kind === 'chimney').point;
test('Santa wedges visibly, teammate must climb to the right roof, pulling releases both', () => {
  const r = new Room();
  const santa = r.players.get(r.join(0)),
    help = r.players.get(r.join(2)),
    h = santa.stops[0];
  at(santa, chimney(h));
  santa.action('KeyE');
  tick(r);
  assert.equal(santa.roof.kind, 'stuck');
  assert.ok(santa.player.y > 6.7);
  help.action('KeyH');
  assert.equal(help.flight, null);
  at(help, h.door);
  help.action('KeyH');
  tick(r);
  assert.equal(help.roof.kind, 'helper');
  assert.equal(r.rescue.pull, 0);
  for (let i = 0; i < 3; i++) {
    r.input(2, { t: 'move', x: 0, z: 0, push: true });
    tick(r, 35);
  }
  tick(r);
  assert.ok(!help.roof && !santa.roof && !santa.inside);
  assert.equal(r.rescue.id, null);
  assert.ok(santa.events.includes('pop'));
});
test('wide chimney admits Santa, narrow chimney admits the others, solo has an elf rescue', () => {
  for (const id of [0, 1, 2, 3]) {
    const g = game();
    g.actorId = id;
    at(g, chimney(g.stops[id === 0 ? 2 : 0]));
    g.action('KeyE');
    tick(g);
    assert.ok(g.inside);
  }
  const g = game();
  at(g, chimney(g.stops[0]));
  g.action('KeyE');
  tick(g);
  g.action('KeyH');
  tick(g, 380);
  assert.ok(!g.roof && !g.inside && g.events.includes('pop'));
});
test('door pauses when released, slow push is quieter, forcing it wakes but does not instantly lose', () => {
  for (const mode of ['run', 'crouch']) {
    const g = game(),
      h = g.stops[0];
    at(g, h.door);
    g.opened.add(h.id);
    g.action('KeyE');
    tick(g, 12, { push: true, [mode]: true });
    const n = g.push.amount;
    tick(g, 20);
    assert.equal(g.push.amount, n);
    assert.ok(!g.inside);
    tick(g, 120, { push: true, [mode]: true });
    assert.ok(g.inside && !g.failed);
    assert.equal(g.signal.awake > 0, mode === 'run');
  }
});
test('children catch visible players, sleeping children do not; walls block sight', () => {
  const g = game();
  g.teleport(g.stops[0], 0, false, 'bedroom');
  at(g, [-1.54, -2.37]);
  tick(g, 240);
  assert.ok(!g.failed);
  g.sound(1);
  tick(g, 60);
  assert.ok(!g.failed);
  tick(g, 380);
  assert.ok(g.failed);
  assert.equal(g.notice, 'child');
  const w = { x: 0, z: 0, yaw: 0, range: 6, seeing: true },
    p = { x: 0, z: 4 };
  assert.ok(visible(w, p, [], false));
  assert.ok(!visible(w, p, [[0, 2, 1, 1]], false));
});
test('each character has an exclusive move', () => {
  const g = game(),
    h = g.stops[0];
  g.teleport(h);
  g.action('KeyH');
  g.sound(1);
  assert.ok(g.noise < 0.2);
  g.reset();
  g.actorId = 1;
  at(g, h.door);
  g.action('KeyH');
  assert.ok(g.opened.has(h.id) && g.charges);
  g.reset();
  g.actorId = 2;
  g.action('KeyH');
  tick(g, 24, { x: 1, run: true });
  assert.ok(g.player.speed > 7);
  g.reset();
  g.actorId = 3;
  g.teleport(h);
  g.action('KeyH');
  assert.ok(g.disguised);
  tick(g, 1, { x: 1 });
  assert.ok(!g.disguised);
});
