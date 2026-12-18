import test from 'node:test';
import assert from 'node:assert/strict';
import { Expedition } from '../public/night/session.js';
import { plan, dist, H, road } from '../public/night/plan.js';
import { focus, pinGoal, pinPosition } from '../public/night/motion.js';

function game(kind = 0, role = 0, items = [], seed = 2412, team = false) {
  const g = new Expedition('seed=' + seed),
    id = g.join(),
    s = g.s;
  const send = (m) => g.input(id, m);
  send({ t: 'role', role });
  send({ t: 'route', kind, total: 1 });
  items.forEach((item) => send({ t: 'shop', item }));
  if (team) {
    const b = g.join();
    g.input(b, { t: 'ready' });
  }
  send({ t: 'go' });
  send({ t: 'skip' });
  const l = g.l,
    p = s.players[0];
  const key = (key = 'KeyE') => send({ t: 'key', key });
  const wait = (secs, move = {}) => {
    for (let i = 0; i < Math.round(60 * secs); i++) {
      send({ t: 'move', x: 0, z: 0, yaw: p.yaw, ...move });
      g.tick(1 / 60);
    }
  };
  const position = (x, z, yaw = 0, y = 0) => Object.assign(p, { x, z, yaw, y, floor: y, vx: 0, vz: 0 });
  const act = () => focus(l, s, p)?.kind;
  function go(x, z) {
    let tries = 3600;
    while (dist({ x, z }, p) > 0.118 && tries-- > 0 && s.phase === 'play') {
      const yaw = Math.atan2(x - p.x, p.z - z);
      wait(1 / 60, { z: -1, yaw, crouch: true });
    }
    assert.ok(
      tries > 0 && s.phase === 'play',
      'blocked ' + [p.x, p.z, p.floor].map((n) => n.toFixed(2)) + ' toward ' + [x, z] + ' ' + s.phase,
    );
    wait(0.32, { crouch: true });
  }
  const open = () => {
    assert.equal(act(), 'push');
    key();
    wait(2.07, { crouch: true, push: true });
  };
  return { g, id, s, l, p, send, key, wait, position, act, go, open };
}

test('oficina reserva personagens, exige prontidão e controla as compras', () => {
  const g = new Expedition(),
    host = g.join(),
    b = g.join();
  assert.equal(g.join(), 2);
  assert.equal(g.join(), 3);
  assert.equal(g.join(), null);
  const p = g.players.get(b);
  g.input(b, { t: 'role', role: 0 });
  assert.equal(p.role, 1);
  for (let i = 0; i < 3; i++) g.input(b, { t: 'shop', item: 'pick' });
  assert.equal(p.pick, 2);
  assert.equal(p.money, 0);
  g.input(b, { t: 'shop', item: 'pick', refund: true });
  assert.equal(p.money, 40);
  g.input(host, { t: 'go' });
  assert.equal(g.s.phase, 'lobby');
  for (let i = 1; i < 4; i++) g.input(i, { t: 'ready' });
  g.input(host, { t: 'go' });
  assert.equal(g.s.phase, 'fly');
  g.tick(8.5);
  assert.equal(g.s.phase, 'play');
  g.remove(2);
  g.input(b, { t: 'role', role: 2 });
  assert.equal(p.role, 1);
  assert.equal(g.join(), null);
  g.remove(host);
  assert.equal(g.s.host, b);
  assert.ok(g.s.parcel);
});
test('endereços estáveis por cidade, ruas curvas, variação de pouso, pátio e apartamentos', () => {
  const variants = new Set(),
    landings = new Set(),
    dogs = new Set(),
    apartments = new Set();
  for (let seed = 0; seed < 140; seed++) {
    const l = plan(seed, seed % 3);
    assert.equal(l.city.lots.length, 154);
    assert.equal(l.house.kind, l.kind);
    assert.equal(l.addr, plan(seed, l.kind).addr);
    assert.equal(new Set(l.city.targets.map((h) => h.id)).size, 3);
    const r = l.city.lanes[l.house.line];
    assert.notEqual(road(r, 30), road(r, 31));
    if (l.tower) apartments.add(l.apt);
    else dogs.add(l.dog);
    variants.add(l.addr);
    landings.add(l.landing.x);
  }
  assert.equal(landings.size, 4);
  assert.ok(variants.size > 55);
  assert.equal(dogs.size, 2);
  assert.equal(apartments.size, 8);
});
test('paredes externas e portas fechadas bloqueiam a passagem', () => {
  const { position, wait, p } = game();
  for (const x of [-7, -2.78, 0, 4, 7]) {
    position(x, 8.7);
    wait(1, { z: -1, run: true });
    assert.ok(p.z > 7.2);
  }
  position(10, 4, -Math.PI / 2);
  wait(1, { z: -1 });
  assert.ok(p.x > 9);
});
test('erro na gazua reinicia o desafio e gera ruído. Três acertos destrancam', () => {
  const { l, p, s, position, act, wait, key, open } = game(0, 0, ['pick']);
  position(0, 8.5);
  assert.equal(act(), 'lock');
  key('KeyL');
  for (const correct of [true, false, true, true, true]) {
    const k = p.puzzle;
    const error = () => Math.abs(pinPosition(s.time - k.began, k.pin) - pinGoal(l.seed, k.pin));
    while (correct ? error() > 0.055 : error() < 0.25) wait(1 / 60);
    key();
    if (!correct) {
      assert.equal(p.puzzle.pin, 0);
      assert.ok(s.noise > 0.25);
    }
  }
  assert.equal(p.puzzle, null);
  assert.ok(s.unlocked);
  assert.equal(p.pick, 0);
  open();
  assert.equal(s.open.front, 1);
});
test('janela sobe antes da travessia e a porta pode ser liberada pela sala', () => {
  const { s, p, position, wait, key, act } = game();
  position(-2.78, 8.3);
  assert.equal(act(), 'window');
  key();
  wait(0.52);
  assert.ok(s.open.salon0 > 0.8 && p.z > 7.2);
  wait(1.5);
  assert.ok(p.z < 7.2 && p.z > 6.2);
  position(0, 6, Math.PI);
  key('KeyU');
  assert.equal(s.unlocked, true);
});
test('a escada do porão conecta os dois alçapões', () => {
  const { s, p, position, key, wait, go, act } = game();
  position(-10.65, 2.56);
  assert.equal(act(), 'hatch');
  key();
  wait(2.6);
  assert.equal(p.floor, -H);
  go(-6, 2.2);
  p.yaw = 0;
  assert.equal(act(), 'hatch');
  key();
  wait(2.6);
  assert.equal(p.floor, 0);
  assert.ok(p.x > -5);
  assert.equal(s.open.trap, 1);
});
test('cachorro segue a bolinha e deixa de latir temporariamente', () => {
  const { s, position, wait, key } = game(0, 0, ['ball']);
  position(-6, -11);
  wait(0.3);
  assert.ok(s.noise > 0.4);
  key('KeyB');
  assert.ok(s.dog.distract > 15);
  wait(5.6);
  assert.equal(s.noise, 0);
  assert.equal(s.dog.bark, 0);
});
test('chaminé estreita exige puxão de colega, larga permite descer', () => {
  const { g, s, position, wait, key, act, p } = game(0, 0, [], 2412, true);
  position(-10.65, 6);
  assert.equal(act(), 'chimney');
  key();
  wait(4);
  assert.equal(s.stuck, 0);
  assert.equal(p.roof, 'stuck');
  const b = s.players[1];
  Object.assign(b, { x: 0, z: 8.6, yaw: 0 });
  g.input(1, { t: 'key', key: 'KeyE' });
  wait(2.9);
  assert.equal(b.roof, 'helper');
  for (let i = 0; i < 6; i++) {
    g.input(1, { t: 'move', x: 0, z: 0, yaw: 0, push: true });
    wait(0.4);
  }
  wait(1.8);
  assert.equal(s.stuck, null);
  assert.equal(s.rescues, 1);
  assert.equal(b.roof, null);
  const wide = game(0, 0, [], 2413);
  wide.position(-10.65, 6);
  wide.key();
  wide.wait(4);
  assert.equal(wide.p.roof, null);
  assert.ok(wide.p.x > -7.4 && wide.p.x < -5.6);
});
test('moradores levantam na cama, abrem a porta e voltam a dormir se não virem ninguém', () => {
  const { s, g, wait, l } = game();
  g.noise(1);
  assert.equal(s.phase, 'play');
  wait(1);
  assert.equal(s.people[0].rise, 0);
  wait(2);
  assert.ok(s.people[0].rise > 0.9);
  assert.ok(s.people[0].z < -4);
  wait(3);
  assert.ok(s.open.rightRoom0 > 0 && s.open.rightRoom0 < 1);
  wait(3);
  assert.ok(s.people[0].z > -2.25);
  assert.equal(s.phase, 'play');
  wait(20);
  assert.equal(s.people[0].clock, 0);
  assert.equal(s.people[0].x, -l.child * 5.62);
});
test('flagrante pela criança exige aproximação e linha de visão após acordar', () => {
  const { s, g, p, position, wait, l } = game();
  position(l.child * 3.08, -3.68);
  g.noise(1, p);
  wait(1.9);
  assert.equal(s.phase, 'play');
  wait(5);
  assert.equal(s.phase, 'lost');
  assert.match(s.caught, /criança/);
});
test('corda na cobertura leva à janela do quarto, sem saída para o ar', () => {
  const { s, l, p, key, position, wait, act } = game(2, 0, ['rope']);
  position(-3.04, -5.95, 0, l.top);
  assert.equal(act(), 'rope');
  key();
  wait(4.4);
  assert.equal(p.floor, l.unit);
  assert.ok(p.z > -7 && p.z < -3);
  assert.equal(s.open['left' + l.level], 1);
  p.yaw = Math.PI;
  assert.notEqual(act(), 'window');
  wait(2, { z: -1 });
  assert.ok(p.z > -7.2);
});

for (const kind of [0, 1, 2])
  test(
    'trajeto contínuo do trenó à árvore, cama e volta • ' + ['chalé', 'sobrado', 'apartamento'][kind],
    () => {
      const { s, p, go, l, send, key, open, act, wait } = game(kind, 1);
      function ride(f) {
        go(4.07, 9.1);
        p.yaw = Math.PI / 2;
        if (s.lift !== Math.round(p.floor / H)) {
          assert.equal(act(), 'call');
          key();
          wait(7);
        }
        go(6.48, 9.1);
        assert.equal(act(), 'lift');
        key();
        send({ t: 'floor', floor: f });
        wait(6);
        assert.equal(p.floor, f * H);
        go(4.14, 9.1);
      }
      go(0, 18);
      if (l.tower) {
        go(0, 12.22);
        p.yaw = 0;
        open();
        go(0, 9.1);
        ride(l.level);
        go(-2.7, 9.1);
      } else go(0, 8.63);
      p.yaw = 0;
      assert.equal(act(), 'lock');
      key('KeyH');
      open();
      if (l.tower) {
        go(-2.7, 6.47);
        go(-1.54, 6.47);
        go(-1.54, 1);
      } else go(0, 1);
      go(-2.24, 0.31);
      assert.equal(act(), 'deliver');
      key();
      assert.equal(s.drops, 1);
      go(0, 1);
      if (l.duplex) {
        go(0, 2.05);
        go(2.73, 2.05);
        go(2.73, 4.78);
        go(5.7, 4.78);
        go(5.7, 6.56);
        go(7.69, 6.56);
        go(7.69, -1);
        assert.equal(p.floor, H);
      }
      go(0, -1.12);
      go(-3.08, -1.12);
      p.yaw = 0;
      open();
      go(-3.08, -3.21);
      p.yaw = -Math.PI / 2;
      assert.equal(act(), 'deliver');
      key();
      assert.equal(s.drops, 2);
      go(-3.08, -1.16);
      go(0, -1.16);
      if (l.duplex) {
        go(7.67, -1.16);
        go(7.67, 6.57);
        assert.equal(p.floor, 0);
        go(5.7, 6.57);
        go(5.7, 4.68);
        go(2.65, 4.68);
        go(2.65, 2);
        go(0, 2);
      }
      if (l.tower) {
        go(-1.5, 1.5);
        go(-1.5, 6.45);
        go(-2.7, 6.45);
        go(-2.7, 9.1);
        ride(0);
        go(0, 9.1);
      }
      go(0, 18);
      go(l.landing.x, l.landing.z - 1);
      assert.equal(act(), 'return');
      key();
      assert.equal(s.phase, 'won');
    },
  );
test('a carta muda de destino entre voos e a equipe volta à oficina com seus itens', () => {
  const { s, l, p, position, key, send, g } = game(0, 0, ['pick']);
  s.total = 3;
  const addresses = new Set([l.addr]);
  for (let round = 0; round < 3; round++) {
    const active = g.l;
    position(active.tree.x + 1.42, active.tree.z, -Math.PI / 2, active.unit);
    key();
    assert.equal(s.drops, 1);
    position(active.child * 3.66, -3.04, (active.child * Math.PI) / 2, active.beds);
    key();
    assert.equal(s.drops, 2);
    position(active.landing.x, active.landing.z - 2, 0);
    key();
    if (round < 2) {
      assert.equal(s.phase, 'fly');
      assert.equal(s.drops, 0);
      assert.equal(s.carrier, p.id);
      assert.equal(s.round, round + 1);
      addresses.add(g.l.addr);
      send({ t: 'skip' });
    }
  }
  assert.equal(addresses.size, 3);
  assert.equal(s.phase, 'won');
  send({ t: 'back' });
  assert.equal(s.phase, 'lobby');
  assert.equal(p.pick, 1);
});
test('o trinco dos fundos varia por missão e a saída funciona por dentro', () => {
  const { position, act, open, s } = game(0, 0, [], 2413);
  position(0, -8.6, Math.PI);
  assert.equal(act(), 'barred');
  position(0, -6.1, 0);
  open();
  assert.equal(s.open.back, 1);
});
