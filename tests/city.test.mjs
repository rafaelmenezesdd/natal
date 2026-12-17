import test from 'node:test';
import assert from 'node:assert/strict';
import { address, cityPlan, citySettings, cityGrounds } from '../public/game/city.js';
import { CityDelivery, lift, lobbyExit } from '../public/game/dispatch.js';
import { streetNetwork } from '../public/game/route.js';
import { mission, collide } from '../public/game/map.js';

const defaults = citySettings(new URLSearchParams());
const standard = cityPlan(defaults);
const playerAt = (game, [x, z]) => Object.assign(game.player, { x, z, vx: 0, vz: 0 });
function use(game, expected) {
  assert.equal(game.task.kind, expected);
  assert.ok(game.task.ready);
  game.action('KeyE');
  for (let i = 0; i < 140 && game.push; i++) game.tick(1 / 60, { push: true, x: 0, z: 0, crouch: true });
  assert.ok(!game.push);
}
function bedroom(game) {
  playerAt(game, [0.15, -3.85]);
  use(game, 'bedDoor');
  playerAt(game, [-2, 1]);
  use(game, 'deliver');
  playerAt(game, game.room.exit);
  use(game, 'returnRoom');
}
function caught(game) {
  assert.ok(!game.done && game.signal.awake > 0);
  playerAt(game, [0.65, -0.93]);
  for (let i = 0; i < 400 && !game.done; i++) game.tick(1 / 60, { x: 0, z: 0 });
  assert.ok(game.failed);
}
test('city seed reproduces lots, varies streets, and keeps unique addresses', () => {
  assert.deepEqual(cityPlan(defaults), standard);
  const changed = cityPlan({ ...defaults, seed: 1921 });
  assert.notDeepEqual(changed.cols, standard.cols);
  assert.notDeepEqual(changed.rows, standard.rows);
  assert.notDeepEqual(changed.destinations, standard.destinations);
  assert.equal(new Set(standard.homes.map((h) => h.type)).size, 6);
});
test('250 city configurations have reachable doors, no overlapping buildings and valid deliveries', () => {
  for (let i = 0; i < 250; i++) {
    const config = {
      ...defaults,
      seed: (i * 1262369) >>> 0,
      size: [9, 12, 16][i % 3],
      width: 7 + (i % 6),
      height: 3 + (i % 6),
      towers: i % 2 ? 15 : 80,
      density: i % 2 ? 1.5 : 0.55,
    };
    const layout = cityPlan(config),
      g = cityGrounds(layout);
    assert.equal(layout.plots.length, config.size);
    assert.equal(new Set(layout.homes.map((h) => address(h))).size, layout.homes.length);
    assert.equal(new Set(layout.destinations.map((h) => h.id)).size, 3);
    assert.equal(layout.destinations[0].tall, false);
    assert.ok(layout.destinations[1].tall);
    for (const h of layout.destinations) {
      if (h.tall) {
        assert.ok(h.unit >= 101 && h.unit < 100 * h.floors);
        assert.equal(h.unit % 100, 1);
      } else assert.equal(h.unit, 0);
    }
    const nav = streetNetwork(g);
    const ways = new Set(layout.destinations.flatMap((h) => h.routes.map((r) => r.kind)));
    assert.deepEqual(
      ways,
      new Set(['front', 'window', 'chimney', 'cellar', 'back']),
      String(config.seed),
    );
    nav.target(0, 9);
    for (const { routes } of layout.destinations) {
      for (const {
        point: [x, z],
      } of routes) {
        const p = { x, z };
        collide(p, g, 0.42);
        assert.deepEqual(p, { x, z });
        assert.ok(nav.reachable(x, z));
      }
    }
    for (const h of layout.homes) {
      assert.ok(h.floors <= config.height);
      for (const [x, z] of [h.door, h.arrival]) {
        const p = { x, z };
        collide(p, g, 0.42);
        assert.deepEqual(p, { x, z });
        assert.ok(nav.reachable(x, z), [h.id, config.seed]);
      }
      for (const other of layout.homes) {
        if (h === other) continue;
        assert.ok(
          Math.abs(h.x - other.x) > (h.w + other.w) / 2 || Math.abs(h.z - other.z) > (h.d + other.d) / 2,
        );
      }
    }
    for (const gift of mission.gifts) assert.ok(nav.reachable(...gift));
  }
});
test('wrong street, wrong apartment and an invalid floor cannot complete a delivery', () => {
  const game = new CityDelivery(cityGrounds(standard));
  const apt = game.destinations[1];
  const wrong = standard.homes.find((h) => !h.tall && h.id !== apt.id);
  playerAt(game, mission.gifts[1]);
  use(game, 'pick');
  playerAt(game, wrong.door);
  use(game, 'enter');
  assert.equal(game.task.kind, 'leave');
  playerAt(game, game.room.exit);
  use(game, 'leave');
  playerAt(game, apt.door);
  use(game, 'enter');
  assert.equal(game.lobby, true);
  assert.equal(game.goTo(apt.unit), false);
  playerAt(game, lift);
  use(game, 'lift');
  assert.equal(game.goTo(8001), false);
  assert.equal(game.goTo(apt.unit === 101 ? 201 : 101), true);
  assert.equal(game.task.kind, 'down');
  playerAt(game, game.room.exit);
  use(game, 'down');
  assert.equal(game.delivered, 0);
  playerAt(game, lift);
  use(game, 'lift');
  assert.ok(game.goTo(apt.unit));
  game.action('KeyQ');
  game.action('KeyR');
  use(game, 'pick');
  playerAt(game, game.room.tree);
  use(game, 'deliver');
  bedroom(game);
  assert.equal(game.delivered, 1);
  assert.equal(game.held, null);
});
function unseal(game) {
  if (!game.lockTarget) return;
  if (!game.charges) {
    const door = game.lockTarget.door;
    playerAt(game, [-1, 9.7]);
    game.tick(1 / 60, { x: 0, z: 0 });
    playerAt(game, door);
  }
  game.action('KeyL');
  for (const n of game.puzzle.pattern) game.action('Digit' + (n + 1));
}
test('each facade is enterable even without a parcel and lobbies are safe', () => {
  const game = new CityDelivery(cityGrounds(standard));
  for (const h of standard.homes) {
    playerAt(game, h.door);
    unseal(game);
    use(game, 'enter');
    assert.equal(game.home.id, h.id);
    if (h.tall) {
      game.sound(2);
      assert.equal(game.noise, 0);
    }
    playerAt(game, game.room.exit);
    use(game, 'leave');
    assert.equal(game.inside, false);
  }
});
test('running wakes the resident, stops play and allows a clean retry with the same addresses', () => {
  const game = new CityDelivery(cityGrounds(standard));
  for (const id of [0, 1]) {
    const h = game.destinations[id];
    playerAt(game, mission.gifts[id]);
    use(game, 'pick');
    playerAt(game, (h.routes.find((r) => r.kind === 'window') || h.routes[0]).point);
    use(game, 'enter');
    while (game.flight) game.tick(1 / 60, { x: 0, z: 0 });
    if (h.tall) {
      playerAt(game, lift);
      assert.ok(game.goTo(h.unit));
    }
    for (let i = 0; i < 90; i++) game.tick(1 / 60, { x: -1, z: 0, run: true });
    assert.ok(game.events.includes('warning'));
    caught(game);
    assert.deepEqual([game.done, game.failed, game.awakened], [true, true, 1]);
    const t = game.time;
    game.action('KeyE');
    game.tick(1 / 60, { x: 0, z: 0 });
    assert.equal(game.time, t);
    assert.equal(game.delivered, 0);
    game.reset();
    assert.deepEqual(
      [game.done, game.failed, game.noise, game.held, game.inside],
      [false, false, 0, null, false],
    );
    assert.deepEqual(game.destinations, standard.destinations);
  }
});
test('quiet footsteps let noise drop, then a jump and a noisy toy can trigger failure', () => {
  const game = new CityDelivery(cityGrounds(standard));
  playerAt(game, game.destinations[0].door);
  unseal(game);
  use(game, 'enter');
  game.sound(0.712);
  for (let i = 0; i < 240; i++) game.tick(1 / 60, { x: 0, z: 0, crouch: true });
  assert.ok(game.noise < 0.1);
  game.action('Space');
  for (let i = 0; i < 60; i++) game.tick(1 / 60, { x: 0, z: 0 });
  playerAt(game, [0, 1.46]);
  game.tick(1 / 60, { x: 0, z: 0 });
  caught(game);
});
test('the courier can walk the entire three-stop assignment, including the elevator and sleigh', () => {
  const game = new CityDelivery(cityGrounds(standard));
  const network = streetNetwork(standard);
  function walk(x, z) {
    for (let i = 0; i < 1600; i++) {
      assert.equal(game.failed, false);
      const dx = x - game.player.x,
        dz = z - game.player.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.21) return;
      const speed = Math.max(1, d);
      game.tick(1 / 60, { x: dx / speed, z: dz / speed, crouch: game.inside });
    }
    assert.fail('blocked ' + [x, z] + ' at ' + [game.player.x, game.player.z]);
  }
  function navigate([x, z]) {
    const route = network.path(game.player, { x, z });
    assert.ok(route.length > 1);
    for (const point of route.slice(1)) walk(...point);
  }
  for (const id of [0, 1, 2]) {
    navigate(mission.gifts[id]);
    use(game, 'pick');
    const h = game.goalHome;
    assert.equal(h.id, game.destinations[id].id);
    navigate(game.entry.point);
    use(game, 'enter');
    while (game.flight) game.tick(1 / 60, { x: 0, z: 0 });
    if (game.cellar) {
      walk(2, 0.35);
      walk(-3.21, 0.35);
      walk(-3.21, -2.33);
      use(game, 'stairs');
      walk(1.47, -0.78);
    }
    if (h.tall) {
      walk(-2.73, -2.29);
      use(game, 'lift');
      assert.ok(game.goTo(h.unit));
    }
    if (game.unit) walk(-2.41, -0.51);
    else walk(game.room.tree[0] + 1.65, -2.4);
    use(game, 'deliver');
    if (game.unit) walk(1.7, -1.83);
    walk(0.31, -2.53);
    use(game, 'bedDoor');
    walk(2.06, 0.25);
    walk(-1.59, 0.43);
    use(game, 'deliver');
    walk(2.06, 0.25);
    walk(2.51, -2.51);
    use(game, 'returnRoom');
    walk(2.51, -2.51);
    if (h.tall) {
      use(game, 'down');
      walk(lobbyExit[0], -2.04);
    }
    use(game, 'leave');
  }
  navigate([-1, 9.7]);
  use(game, 'finish');
  assert.ok(game.done && !game.failed);
  assert.equal(game.delivered, 3);
});

test('both assigned approaches work per delivery and winning deals new routes while failure keeps them', () => {
  const layout = cityPlan(defaults);
  const routes = () => layout.destinations.map((h) => h.routes.map((r) => r.kind));
  const initial = routes();
  for (const id of [0, 1, 2])
    for (let option = 0; option < layout.destinations[id].routes.length; option++) {
      const game = new CityDelivery(cityGrounds(layout));
      const h = game.destinations[id];
      playerAt(game, mission.gifts[id]);
      use(game, 'pick');
      if (!h.tall) {
        playerAt(game, h.door);
        game.action('KeyE');
        assert.ok(game.events.includes('locked'));
        assert.equal(game.inside, false);
      }
      game.actorId = 1;
      for (let i = 0; i < option; i++) game.action('KeyF');
      assert.equal(game.entry.kind, h.routes[option].kind);
      playerAt(game, game.entry.point);
      use(game, 'enter');
      for (let n = 0; n < 150 && game.flight; n++) game.tick(1 / 60, { x: 0, z: 0 });
      assert.ok(game.inside);
      if (h.routes[option].kind === 'cellar') {
        assert.ok(game.cellar);
        playerAt(game, game.room.exit);
        use(game, 'stairs');
      }
      if (h.tall) {
        playerAt(game, lift);
        assert.ok(game.goTo(h.unit));
      }
      assert.ok(game.rightRoom);
      game.sound(2);
      caught(game);
      game.reset();
      assert.deepEqual(routes(), initial);
    }
  const game = new CityDelivery(cityGrounds(layout), undefined, 1);
  playerAt(game, mission.gifts[0]);
  use(game, 'pick');
  const option = game.goalHome.routes.find((r) => r.kind === 'window');
  playerAt(game, option.point);
  use(game, 'enter');
  for (let n = 0; n < 70; n++) game.tick(1 / 60, { x: 0, z: 0 });
  playerAt(game, game.room.tree);
  use(game, 'deliver');
  bedroom(game);
  playerAt(game, game.room.exit);
  use(game, 'leave');
  playerAt(game, [-1, 9.7]);
  use(game, 'finish');
  game.reset();
  assert.equal(game.round, 1);
  for (const [i, pair] of routes().entries()) assert.notDeepEqual(new Set(pair), new Set(initial[i]));
});
