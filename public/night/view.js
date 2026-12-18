import {
  T,
  box,
  group,
  oval,
  pipe,
  cylinder,
  star,
  ring,
  put,
  paint,
  snow,
  walnut,
  oak,
  holly,
  wine,
  cream,
  light,
  frame,
  night,
  glow,
  pool,
  textPlate,
  freeze,
  trim,
  wreath,
  sconce,
  pineTree,
  pi,
  sides,
  TAU,
  steel,
  brass,
} from './craft.js';
import { performer, person, dogModel } from './people.js';
import { valley, streetWindow } from './valley.js';
import { residence } from './residence.js';
import { furniture, pendant, rug } from './furniture.js';
import { parcel } from '../game/props.js';
import { inLot, plan, clamp, smooth, dist, H } from './plan.js';
import { turn } from './motion.js';

import { gloves, giftModel, collection } from './gifts.js';
import { lodgeView } from './lodge.js';
import { carriage } from './carriage.js';
import { streets, tracks } from './street.js';
import { aboard, held } from './manifest.js';
function workshop() {
  const scene = new T.Scene();
  scene.background = new T.Color(0x0d1a28);
  scene.fog = new T.FogExp2(0x3f2731, 0.038);
  const root = group(scene);
  box(root, paint(0x975b35, 'oak', 4, 5), 0, -0.133, 0, 24, 0.256, 19);
  box(root, paint(0x89502f, 'timber', 5, 3), 0, 3.62, -5, 23, 7.26, 0.33);
  for (let i = -5; i <= 5; i++) box(root, walnut, i * 2.08, 3.02, -4.694, 0.251, 6.4, 0.38);
  for (const x of [-5.64, 5.43]) {
    const a = group(root, x, 0, -4.39);
    streetWindow(a, 0, 2.39, 0, 3.45, 4.125, false);
    box(a, 0x203e61, 0, 2.37, 0.156, 3.39, 3.941, 0.02);
    for (let j = 0; j < 29; j++)
      oval(a, light, 1.5 * Math.sin(j * 23), 2.5 + Math.cos(j * 12) * 1.64, 0.173, 0.021);
    trim(a, 0, 4.56, 0.194, 4.3, 0.416);
  }
  const fireplace = group(root, 0.36, 0, -3.09);
  fireplace.scale.setScalar(1.47);
  furniture(fireplace, { name: 'fire', x: 0, y: 0, z: 0, w: 3.43, d: 1.66, h: 3.44, turn: 0 }, 0);
  for (const s of sides) {
    pineTree(root, 3.05 * s, -1.681, 3.79, true);
    for (let i = 0; i < 6; i++) {
      const g = parcel(root, [wine, holly, cream, brass][i % 4]);
      g.rotation.y = i * 0.87;
      g.position.set(
        s * (2.78 + Math.sin(i * 2) * 0.92),
        0.296 + (i > 3 ? 0.6 : 0),
        -1.53 + Math.cos(i * 2) * 0.84,
      );
    }
    trim(root, 3.53 * s, 5.08, -2.533, 7.05, 0.914);
  }
  furniture(root, { name: 'desk', x: 5.1, y: 0, z: -0.067, w: 3.137, d: 1.38, h: 1.06, turn: 0 }, 0);
  furniture(root, { name: 'shelf', x: -5.19, y: 0, z: -1.63, w: 3.337, d: 1.27, h: 2.4, turn: 0 }, 0);
  rug(root, 0, 0, 2.16, 9.132, 4.39);
  freeze(root);
  put(scene, new T.HemisphereLight(0xffe7d5, 0x7f4358, 1.22));
  put(scene, new T.DirectionalLight(0xb5d8ff, 1.18), -4, 6, -4);
  put(scene, new T.PointLight(0xffc589, 27, 12, 1.6), -0.66, 3.1, 4.4);
  const fire = put(scene, new T.PointLight(0xff862f, 32, 8, 1.58), 0.6, 1.43, -0.73);
  return { scene, fire };
}
export function renderer(canvas) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: false });
  const gl = r.getContext(),
    ext = gl.getExtension('WEBGL_debug_renderer_info');
  const soft = ext && /swiftshader|llvmpipe|software/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
  let quality = soft ? 0 : 1;
  let resolution = 1,
    avgFrame = 1 / 60,
    elapsed = 0;
  const cam = new T.PerspectiveCamera(71, 1, 0.044, 720);
  const hand = gloves(cam);
  const team = [0, 1, 2, 3].map(performer);
  const crew = team.map((actor, i) => {
    const present = collection(actor.grip);
    const ground = new T.Group(),
      shadow = pool(ground, 0, 0.037, 0, 1.87, 1.45);
    const base = actor.model.scale.x;
    return { actor, present, shadow, base };
  });
  let hall,
    world,
    bob = 0,
    breath = 0,
    low = 0,
    lockZoom = 0,
    last = '',
    previous = false;
  const target = new T.Vector3();
  function resize() {
    cam.aspect = innerWidth / innerHeight;
    cam.updateProjectionMatrix();
    r.setPixelRatio(
      Math.min(
        (quality === 0 ? 0.77 : quality === 1 ? 1.12 : 1.65) * resolution,
        devicePixelRatio,
        2240 / innerWidth,
      ),
    );
    r.shadowMap.type = T.PCFSoftShadowMap;
    r.shadowMap.enabled = quality === 2;
    r.setSize(innerWidth, innerHeight, false);
  }
  resize();
  addEventListener('resize', resize);
  function pose(i, p, scene, t, dt, s, xyz, yaw, mode) {
    const { actor, present, shadow, base } = crew[i];
    const m = actor.model,
      idle = mode === 'lobby',
      seated = mode === 'fly';
    m.visible = true;
    const kind = idle || seated ? null : held(s, p);
    const prop = present(kind);
    if (prop) {
      prop.scale.setScalar(
        (kind === 'bike' ? 0.73 : 0.63) * (p.draw ? 0.13 + 0.87 * smooth(1 - p.draw) : 1),
      );
      prop.position.set(0, -0.289, 0.08);
    }
    shadow.visible = !seated && !p.roof && !p.ride;
    const pos = target.set(...xyz);
    if (m.parent !== scene || m.position.distanceTo(pos) > 4) {
      scene.add(m, shadow);
      m.position.copy(pos);
      m.rotation.y = yaw;
    } else m.position.lerp(pos, 1 - Math.exp(-dt * 18));
    shadow.position.set(m.position.x, m.position.y + 0.04, m.position.z);
    m.rotation.y = turn(m.rotation.y, yaw, 1 - Math.exp(-dt * 15));
    m.scale.setScalar(base * (seated ? 0.728 : idle ? 1 : 0.86));
    actor.animate(t, dt, {
      velocity: p.speed || 0,
      turn: 0,
      vy: p.vy || 0,
      grounded: !p.jump && !p.ride,
      crouch: p.slow,
      carrying: !!prop,
      wave: p.wave > 0 || (idle && (t + i) % 9 < 1.16),
      roof: p.roof,
      push: !!p.push || p.pose > 0 || !!p.puzzle,
      idle,
      seated,
      mount: p.seat > 1,
      window: p.ride?.type === 'window' ? p.ride.t / p.ride.duration : 0,
      climb: p.hang || p.ride?.type === 'climb' || p.ride?.type === 'rappel',
      tool: kind,
      disguise: i === 3 && p.buff > 0,
    });
  }
  function clearActors() {
    for (const { actor, shadow } of crew) {
      actor.model.visible = shadow.visible = false;
    }
  }
  function showLobby(s, id, t, dt) {
    hall ??= workshop();
    clearActors();
    const actors = [...s.players].sort((a, b) => (a.id === id ? -1 : b.id === id ? 1 : 0));
    const phone = cam.aspect < 0.88;
    for (let k = 0; k < actors.length; k++) {
      const p = actors[k],
        x = [0, -1.458, 1.489, -2.606][k],
        z = [2.126, 1.729, 1.69, 0.724][k];
      pose(p.role, p, hall.scene, t, dt, s, [x, 0.03, z], -0.135 - x * 0.19, 'lobby');
    }
    cam.fov = phone ? 55 : 41;
    cam.updateProjectionMatrix();
    cam.position.set(0.238 * Math.sin(t * 0.29), 1.669, phone ? 7.72 : 6.62);
    cam.lookAt(0, phone ? 0.23 : 1.265, 1.918);
    hall.fire.intensity = 24 + 1.6 * Math.sin(t * 8.43) + 1.36 * Math.sin(t * 4.119);
    r.render(hall.scene, cam);
  }
  let cabin;
  function build(l) {
    if (!l) {
      if (!cabin) {
        const scene = new T.Scene();
        cabin = { scene, update: lodgeView(scene), coach: carriage(scene), snow: tracks(scene) };
      }
      return cabin;
    }
    if (world?.l === l) return world;
    if (world) {
      for (const a of crew) {
        a.actor.model.removeFromParent();
        a.shadow.removeFromParent();
      }
      cam.removeFromParent();
      world.scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        if (o.isLight) o.shadow?.dispose();
      });
    }
    const scene = new T.Scene();
    const sky = valley(scene, l),
      building = residence(scene, l);
    const residents = group(scene);
    const npc = [
      person(residents, false, l.house.paint),
      ...l.bunks.map((b, i) => person(residents, true, l.house.paint + i)),
    ];
    const dog = l.dog ? dogModel(scene) : null;
    const ball = oval(scene, wine, 0, 0, 0, 0.149);
    ring(ball, cream, 0, 0, 0, 0.981, 0.067);
    const ropes = sides.map((sign) => {
      const rope = group(scene, sign * 3.04, 0, -8.52);
      cylinder(rope, oak, 0, (l.top + l.unit) / 2 + 1.26, 0, 0.046, 0.046, l.top - l.unit + 0.423, 10);
      pipe(
        rope,
        oak,
        [
          [0, l.top + 1.379, 1.778],
          [0, l.top + 1.53, 0.26],
          [0, l.top + 1.39, 0],
        ],
        0.047,
      );
      return rope;
    });
    const drops = l.targets.map((d, i) => {
      const g = group(scene, d.x, d.y + 1.15, d.z + (i ? 0.16 : 0.92));
      star(g, light, 0, 0, 0, 0.151);
      glow(g, 0, 0, 0, 0.967);
      const item = giftModel(scene, l.job.list[i]);
      item.position.set(d.x, d.y + 0.068, d.z + (i ? 0.036 : 1.416));
      return { g, item };
    });
    const city = streets(scene, l);
    const update = (s, cam, t, dt, inside) => {
      sky(t, dt, cam, inside, quality);
      building(s, cam.position, dt);
      city(s, cam, t, dt);
      residents.visible = cam.position.y >= 0 && Math.hypot(cam.position.x, cam.position.z) < 32;
      if (residents.visible) npc.forEach((fn, i) => fn(s.people[i], t, dt));
      dog?.(s.dog, t, dt);
      ball.visible = !!s.ball;
      if (s.ball) {
        const b = s.ball,
          u = clamp(b.t / 0.85);
        ball.position.set(
          b.fromX + (b.x - b.fromX) * u,
          b.y +
            0.181 +
            1.19 * (1 - u) +
            1.427 * Math.sin(pi * u) +
            0.333 * Math.abs(Math.sin(11 * b.t)) * clamp(1 - b.t / 2),
          b.fromZ + (b.z - b.fromZ) * u,
        );
      }
      ropes.forEach(
        (q, i) =>
          (q.visible =
            l.tower &&
            s.players.some(
              (a) =>
                (a.hang || a.ride?.key || '').startsWith(i ? 'right' : 'left') &&
                (a.hang || a.ride?.type === 'rappel' || a.ride?.type === 'window'),
            )),
      );
      drops.forEach(({ g, item }, i) => {
        const a = s.gifts[i];
        g.visible = !a.done;
        g.rotation.y = t * 1.42;
        g.position.y = a.point.y + 1.146 + Math.sin(t * 3) * 0.11;
        item.visible = a.done;
        if (a.done) {
          const q = clamp((s.time - a.at) / 0.53);
          item.scale.setScalar((i ? 0.617 : 0.842) * (smooth(q) + 0.171 * Math.sin(q * pi)));
          item.position.y = a.point.y + 0.059 + 0.267 * Math.sin(q * pi);
        }
      });
    };
    return (world = { scene, update, coach: carriage(scene), snow: tracks(scene, l), l });
  }
  function render(s, p, l, yaw, pitch, t, dt, orbit = 0) {
    avgFrame += 0.045 * (dt - avgFrame);
    elapsed += dt;
    if (elapsed > 3.5) {
      const before = resolution;
      if (avgFrame > 0.039 && resolution > 0.71) resolution -= 0.1;
      if (avgFrame < 0.019 && resolution < 0.96) resolution += 0.1;
      elapsed = 0;
      if (resolution !== before) resize();
    }
    const home = s.phase === 'lobby',
      ride = aboard(p);
    const { scene, coach, update, snow } = build(home ? null : l);
    if (cam.parent !== scene) scene.add(cam);
    clearActors();
    cam.fov = ride ? 61 : p.roof ? 57 : 73;
    let indoor = false;
    if (!ride && !home && p.roof) {
      cam.position.set(l.flue.x + 2.32, l.flue.y + 2.318, l.flue.z + 4.21);
      cam.lookAt(l.flue.x + 0.33, l.flue.y + 0.59, l.flue.z);
    } else if (!ride) {
      bob += dt * p.speed * 2.124;
      breath = T.MathUtils.damp(breath, Math.min(1, p.speed * 0.257), 9, dt);
      low = T.MathUtils.damp(low, p.slow ? 0.494 : 0, 12, dt);
      const f = p.ride,
        vault = f?.type === 'window',
        u = f ? f.t / f.duration : 0;
      let eye =
        p.y +
        [1.666, 1.403, 1.69, 1.566][p.role] -
        low +
        Math.sin(t * 2.448) * 0.008 +
        Math.sin(bob * 2) * 0.023 * breath;
      if (vault) eye -= 0.497 * Math.sin(pi * smooth((u - 0.09) / 0.92));
      cam.position.set(p.x, eye, p.z);
      if (vault) {
        cam.position.x += 0.086 * Math.sin(u * TAU);
        cam.position.y -= 0.183 * Math.sin(u * pi);
      }
      if (p.push && /^salon|^left[0-9]|^right[0-9]/.test(p.push))
        cam.position.y += 0.047 * Math.sin((s.open[p.push] || 0) * pi);
      if (p.zip) {
        const { from, t: elapsed } = p.zip,
          v = smooth(elapsed / 1.55);
        cam.position.lerp(new T.Vector3(from.x, from.y + 1.36, from.z), 1 - v);
        cam.position.y += Math.sin(v * pi) * 2.3;
      }
      const tilt = f
        ? vault
          ? -0.322 * Math.sin(pi * u)
          : f.type === 'chimney'
            ? -0.382
            : f.type === 'rappel'
              ? -0.352
              : f.type === 'hatch'
                ? -0.665
                : -0.156
        : pitch;
      cam.rotation.set(
        tilt,
        -(f ? p.yaw : yaw),
        Math.sin(bob) * 0.008 * breath + (vault ? Math.sin(TAU * u) * 0.079 : 0),
        'YXZ',
      );
      indoor = !home && (inLot(p, l) || p.floor < 0);
    }
    for (const q of s.players)
      if (!aboard(q) && (q.id !== p.id || q.roof)) {
        pose(
          q.role,
          q,
          scene,
          t,
          dt,
          s,
          [q.x, q.y + 0.043, q.z],
          q.roof === 'helper' ? -pi / 2 : q.roof ? 0 : pi - q.yaw,
          'play',
        );
      }
    if (!home && s.bot && s.stuck !== null && !s.players.some((q) => q.role === 1))
      pose(
        1,
        { id: -1, roof: 'helper' },
        scene,
        t,
        dt,
        s,
        [l.flue.x + 1.21, l.flue.y - 0.367, l.flue.z],
        -pi / 2,
        'play',
      );
    coach(s, p, pose, cam, t, dt, orbit, pitch);
    cam.updateProjectionMatrix();
    update(s, cam, t, dt, indoor);
    snow(s, cam);
    hand(p, s, t, dt, cam.aspect);
    r.render(scene, cam);
  }
  return {
    showLobby,
    build,
    render,
    stats: () => r.info.render,
    quality: () => quality,
    settings: (q) => {
      quality = q;
      resolution = 1;
      elapsed = 0;
      resize();
    },
  };
}
