import test from 'node:test';
import assert from 'node:assert/strict';
import { North } from '../public/night/route.js';
import { capacity, packed, winterPlan, atShop, offer } from '../public/night/manifest.js';
import { landing, canSee, motion, street } from '../public/night/traffic.js';
import { focus } from '../public/night/motion.js';
import { dist, H } from '../public/night/plan.js';
function run(seed = 2412) {
  const g = new North('seed=' + seed),
    id = g.join(),
    s = g.s,
    p = s.players[0];
  const send = (m, who = id) => g.input(who, m),
    key = (key, who) => send({ t: 'key', key }, who);
  const wait = (seconds, move = {}, who = id) => {
    for (let i = 0; i < Math.round(seconds * 60); i++) {
      if (i % 12 === 0) send({ t: 'move', x: 0, z: 0, yaw: g.players.get(who)?.yaw || 0, ...move }, who);
      g.tick(1 / 60);
    }
  };
  const set = (x, z, yaw = 0, y = 0) =>
    Object.assign(p, { x, z, yaw, y, floor: y, vx: 0, vz: 0, seat: -1 });
  const walk = (x, z) => {
    for (let i = 0; i < 2210 && dist(p, { x, z }) > 0.12; i++)
      wait(1 / 60, { yaw: Math.atan2(x - p.x, p.z - z), z: -1 });
    wait(0.3);
    assert.ok(dist(p, { x, z }) < 0.25, 'collision ' + p.x + ',' + p.z + ' walking to ' + x + ',' + z);
  };
  const start = (kind = 0, rank = 0) => {
    s.rank = rank;
    send({ t: 'route', kind });
    set(0, 11);
    key('KeyF');
    key('Space');
    wait(3);
    assert.equal(s.phase, 'play');
    assert.equal(p.seat, 0);
    return g.l;
  };
  const park = (x, z) => {
    Object.assign(s.sled, { x, z });
    key('KeyF');
    wait(3.6);
    assert.equal(s.sled.air, false);
    key('KeyF');
    assert.equal(p.seat, -1);
  };
  const give = (i) => {
    const b = s.gifts[i],
      { x, z, y } = b.point;
    set(x, z + (i ? 0.5 : 1.7), 0, y);
    assert.equal(focus(g.l, s, p)?.index, i);
    key('KeyE');
    assert.equal(p.toy, i);
    assert.ok(p.draw > 0.9);
    wait(1.2);
    key('KeyE');
    assert.ok(b.done);
  };
  return { g, s, p, send, key, wait, set, start, park, give, walk };
}
test('da lareira até o caixa e o trenó a pé. Compras exigem presença e moedas', () => {
  const { s, p, send, key, walk, wait } = run();
  const buy = (item) => send({ t: 'shop', item });
  buy('tarp');
  assert.equal(p.tarp, 0);
  walk(0, 11.5);
  walk(-3.79, 11.5);
  walk(-3.79, 18.4);
  walk(0, 19.5);
  walk(0, 28);
  assert.ok(atShop(p));
  buy('large');
  buy('tarp');
  buy('ball');
  assert.equal(p.tarp, 1);
  assert.equal(p.ball, 0);
  assert.equal(p.money, 5);
  assert.equal(capacity(p), 3);
  send({ t: 'shop', item: 'large', refund: true });
  buy('ball');
  assert.equal(p.money, 60);
  walk(0, 18.6);
  key('KeyF');
  assert.equal(p.seat, 0);
  key('Space');
  wait(1);
  assert.ok(s.sled.y > 1);
  wait(2);
  assert.equal(s.phase, 'play');
});
test('dois cavaleiros, dois assentos, troca de piloto e desconexão', () => {
  const { s, g, p, send, key, wait } = run();
  for (let i = 1; i < 4; i++) g.join();
  for (const a of s.players) a.z = 11;
  for (let i = 0; i < 3; i++) send({ t: 'seat', slot: i }, i);
  key('Space');
  assert.equal(s.launch, 0);
  send({ t: 'seat', slot: 'random' }, 3);
  assert.equal(s.players[3].seat, 3);
  send({ t: 'seat', slot: 1 });
  assert.equal(p.seat, 1);
  assert.equal(s.players[1].seat, 0);
  key('Space', 1);
  wait(3.2);
  assert.equal(s.phase, 'play');
  const v = s.sled,
    x = v.x;
  wait(1, { z: -1 });
  assert.equal(v.x, x);
  wait(1, { z: -1 }, 1);
  assert.ok(v.x < x - 7);
  g.remove(1);
  assert.equal(p.seat, 0);
  assert.equal(s.gifts[0].owner, 0);
});
test('piloto sobe, gira, acelera e escolhe o pouso. Não desembarca no ar', () => {
  const { s, p, key, start, wait, park } = run();
  const l = start();
  const v = s.sled;
  key('KeyF');
  assert.equal(p.seat, 0);
  assert.ok(v.descent);
  wait(3);
  assert.equal(v.air, false);
  key('Space');
  wait(2.3, { z: -1, x: 0.49, up: true, run: true });
  assert.ok(v.y > 18);
  assert.ok(v.speed > 20);
  assert.ok(Math.abs(v.yaw + 1.57) > 0.8);
  wait(1.2);
  assert.equal(landing(l, { x: 0, z: 0 }), null);
  park(0, -11);
  assert.equal(v.pad, 'Quintal');
  key('KeyF');
  key('Space');
  wait(0.77);
  assert.ok(v.air);
});
test('prazo máximo e retomada da missão', () => {
  const { s, start, wait, send } = run();
  start();
  s.time = s.limit - 0.15;
  wait(0.23);
  assert.equal(s.phase, 'lost');
  assert.match(s.caught, /prazo/);
  send({ t: 'retry' });
  assert.equal(s.phase, 'play');
  assert.ok(s.clock >= 300);
});
test('uma, duas e três crianças, presentes individuais, nova viagem para reabastecer', () => {
  const { s, g, p, send, start, park, key, set, give } = run();
  for (let rank = 0; rank < 3; rank++) {
    const l = start(0, rank);
    assert.equal(s.gifts.length, rank + 2);
    assert.equal(s.people.length, rank + 2);
    assert.equal(l.bunks.length, rank + 1);
    assert.equal(packed(s, p).length, 2);
    park(0, -13);
    give(0);
    give(1);
    set(s.sled.x, s.sled.z + 2);
    if (rank) {
      key('KeyR');
      assert.equal(packed(s, p).length, rank);
      give(2);
      if (rank === 2) give(3);
    }
    set(s.sled.x, s.sled.z + 2);
    key('KeyE');
    assert.equal(s.phase, 'won');
    send({ t: 'back' });
    assert.equal(s.rank, rank + 1);
  }
  assert.ok(p.money > 270);
});
test('janela abre progressivamente, faz ruído e exige outra interação para passar', () => {
  const { s, p, g, start, key, set, wait } = run();
  const l = start();
  set(-2.78, 8.5);
  assert.equal(focus(l, s, p).kind, 'sash');
  key('KeyE');
  wait(0.61, { crouch: true, push: true });
  assert.ok(s.open.salon0 > 0.26 && s.open.salon0 < 0.36);
  assert.ok(s.noise < 0.1);
  wait(0.4);
  wait(1.7, { crouch: true, push: true });
  assert.equal(s.open.salon0, 1);
  assert.equal(p.ride, null);
  assert.equal(focus(l, s, p).kind, 'window');
  key('KeyE');
  wait(0.79);
  assert.ok(p.y > 0.6);
  wait(1);
  assert.ok(p.z < 7.2);
});
test('cobertura e rapel até a janela certa, abertura manual e entrada', () => {
  const { s, p, start, set, key, park, wait } = run();
  p.rope = 1;
  const l = start(2);
  park(0, 0);
  assert.equal(p.floor, l.top);
  set(-3.04, -5.8, 0, l.top);
  key('KeyE');
  wait(3.3);
  assert.equal(p.hang, 'left' + l.level);
  assert.equal(p.floor, l.unit);
  assert.equal(focus(l, s, p).kind, 'sash');
  wait(1.3, { push: true });
  wait(0.21);
  key('KeyE');
  wait(2);
  assert.ok(p.z > -7);
  assert.equal(p.hang, null);
});
test('avistamento, aviso, retirada do veículo e fim da busca', () => {
  const { s, p, start, park, wait, key, set } = run();
  const l = start(),
    v = s.sled;
  park(0, street(l, 0) - 4.2);
  v.grace = 0;
  v.patrol.x = -10;
  v.patrol.dir = 1;
  v.heat = 0.975;
  wait(0.14);
  assert.equal(v.mode, 'report');
  set(v.x, v.z + 1);
  key('KeyF');
  key('Space');
  wait(0.98);
  assert.equal(v.mode, 'safe');
  assert.ok(v.air);
  assert.ok(!v.report);
});
test('lona afasta as denúncias de pedestres, viatura apreende e é preciso recuperar', () => {
  const { s, p, start, park, set, wait, key } = run();
  p.tarp = 1;
  const l = start(),
    v = s.sled;
  park(21, street(l, 21) + 3.9);
  set(v.x, v.z + 2);
  key('KeyT');
  assert.equal(v.cover, true);
  v.grace = 0;
  v.patrol.x = -64;
  wait(3.9);
  assert.equal(v.mode, 'safe');
  assert.equal(v.heat, 0);
  v.patrol.x = v.x - 10;
  v.heat = 0.98;
  wait(0.2);
  assert.equal(v.report?.source, 'Viatura');
  wait(14.6);
  assert.equal(v.mode, 'depot');
  assert.ok(dist(v, l.depot) < 0.1);
  set(v.x, v.z + 1.6);
  key('KeyF');
  assert.equal(p.seat, 0);
  assert.equal(v.mode, 'safe');
});
test('pedestre avista o trenó na rua e o guarda pode flagrar a retirada', () => {
  const { s, start, park, set, wait } = run();
  const l = start();
  const v = s.sled;
  park(22, street(l, 22) + 4.3);
  v.grace = 0;
  v.patrol.x = -97;
  wait(3.5);
  assert.equal(v.report?.source, 'Pedestre');
  wait(23);
  assert.equal(v.mode, 'depot');
  for (let t = 0; t < 95; t++) {
    set(v.guard.x, v.guard.z);
    wait(1 / 60);
  }
  assert.equal(s.phase, 'lost');
  assert.match(s.caught, /guarda/);
});
test('visão do cachorro, barreira da casa e distração temporária', () => {
  const { s, p, start, set, key, wait } = run();
  p.ball = 1;
  const l = start();
  const d = s.dog;
  const eye = { x: 0, z: -10, y: 0, yaw: 0 };
  assert.equal(canSee(l, eye, { x: 0, z: 10, y: 0 }, 30, 0.32, 0.8), false);
  set(d.x, d.z + 3);
  d.angle = 0;
  wait(0.2);
  assert.ok(d.bark > 0);
  key('KeyB');
  wait(3);
  assert.ok(d.distract > 11);
  assert.equal(d.bark, 0);
});
test('as cidades mantêm pontos de embarque e locais de entrega distintos', () => {
  for (let seed = 1; seed <= 90; seed++) {
    const l = winterPlan(seed, seed % 3, seed % 4);
    assert.equal(l.targets.length, l.job.names.length + 1);
    assert.ok(dist(l.depot, l.landing) > 2.5);
    assert.ok(landing(l, l.landing), 'pouso inicial ' + seed);
  }
});
test('a patrulha volta a investigar se o trenó pousar de novo no mesmo local', () => {
  const { s, start, park, wait, key } = run();
  const l = start(),
    v = s.sled;
  park(0, street(l, 0) - 4.2);
  v.grace = 0;
  v.patrol.x = -10;
  v.patrol.dir = 1;
  v.heat = 0.995;
  wait(0.14);
  assert.ok(v.report);
  key('KeyF');
  key('Space');
  wait(0.98);
  assert.ok(v.search);
  assert.equal(v.mode, 'safe');
  key('KeyF');
  wait(2.7);
  assert.equal(v.mode, 'report');
});
test('rota completa a partir da lareira com voo manual, pouso no quintal e dois presentes', () => {
  const { s, p, g, send, key, walk, wait } = run();
  send({ t: 'role', role: 1 });
  walk(0, 11.5);
  walk(-3.79, 11.5);
  walk(-3.79, 18.4);
  walk(0, 19.5);
  walk(0, 26);
  send({ t: 'shop', item: 'ball' });
  assert.equal(p.ball, 1);
  walk(0, 18.4);
  key('KeyF');
  key('Space');
  wait(3.1);
  const v = s.sled,
    l = g.l;
  assert.ok(v.air);
  const steerTo = (x, z) => {
    const angle = Math.atan2(x - v.x, v.z - z);
    const delta = Math.atan2(Math.sin(angle - v.yaw), Math.cos(angle - v.yaw));
    wait(Math.abs(delta) / 1.73, { x: Math.sign(delta) });
    wait(dist(v, { x, z }) / 17, { z: -1, up: true });
    wait(1.4);
  };
  steerTo(-1, -12);
  assert.equal(landing(l, v)?.name, 'Quintal');
  key('KeyF');
  wait(4);
  key('KeyF');
  assert.equal(v.pad, 'Quintal');
  assert.equal(p.seat, -1);
  const go = (x, z) => {
    for (let j = 0; j < 750 && dist(p, { x, z }) > 0.11; j++)
      wait(1 / 60, { z: -1, yaw: Math.atan2(x - p.x, p.z - z), crouch: true });
    assert.equal(s.phase, 'play', s.caught);
    assert.ok(dist(p, { x, z }) < 0.16, 'passagem bloqueada em ' + [p.x, p.z] + ' a caminho de ' + [x, z]);
    wait(0.3, { crouch: true });
  };
  const face = (yaw) => wait(0.1, { yaw, crouch: true });
  const open = () => {
    assert.equal(focus(l, s, p)?.kind, 'push');
    key('KeyE');
    wait(2.1, { push: true, crouch: true });
  };
  const deliver = (i) => {
    assert.equal(focus(l, s, p)?.index, i);
    key('KeyE');
    wait(1.2);
    key('KeyE');
    assert.ok(s.gifts[i].done);
  };
  face(-Math.PI / 2);
  key('KeyB');
  go(0, -8.46);
  face(Math.PI);
  open();
  go(0, 0.78);
  go(-2.26, 0.4);
  deliver(0);
  go(0, 0.8);
  go(0, -1.12);
  go(-3.08, -1.12);
  face(0);
  open();
  go(-3.08, -3.18);
  go(-4.63, -3.26);
  face(-Math.PI / 2);
  deliver(1);
  go(-3.08, -3.1);
  go(-3.08, -1.15);
  go(0, -1.15);
  go(0, -10.8);
  key('KeyE');
  assert.equal(s.phase, 'won');
  assert.ok(s.clock > 0);
  send({ t: 'back' });
  assert.equal(s.phase, 'lobby');
  assert.equal(s.job.names.length, 2);
  assert.equal(s.job.list.length, 3);
});
