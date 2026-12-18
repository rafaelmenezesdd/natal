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
import { performer, hands, wagon, person, dogModel } from './people.js';
import { valley, streetWindow } from './valley.js';
import { residence } from './residence.js';
import { furniture, pendant, rug } from './furniture.js';
import { parcel } from '../game/props.js';
import { inLot, plan, clamp, smooth, dist, H } from './plan.js';
import { turn } from './motion.js';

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
  const cam = new T.PerspectiveCamera(71, 1, 0.044, 720);
  const hand = hands(cam);
  const team = [0, 1, 2, 3].map(performer);
  const crew = team.map((actor, i) => {
    const present = parcel(actor.grip, wine);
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
      Math.min(quality === 0 ? 0.72 : quality === 1 ? 1.12 : 1.65, devicePixelRatio, 2240 / innerWidth),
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
    present.visible = !idle && !seated && p.id === s.carrier && !p.roof;
    shadow.visible = !seated && !p.roof && !p.ride;
    const pos = target.set(...xyz);
    if (m.parent !== scene || m.position.distanceTo(pos) > 4) {
      scene.add(m, shadow);
      m.position.copy(pos);
      m.rotation.y = yaw;
    } else m.position.lerp(pos, 1 - Math.exp(-dt * 18));
    shadow.position.set(m.position.x, m.position.y + 0.04, m.position.z);
    m.rotation.y = turn(m.rotation.y, yaw, 1 - Math.exp(-dt * 15));
    m.scale.setScalar(base * (seated ? 0.65 : idle ? 1 : 0.86));
    actor.animate(t, dt, {
      velocity: p.speed || 0,
      turn: 0,
      vy: p.vy || 0,
      grounded: !p.jump && !p.ride,
      crouch: p.slow,
      carrying: present.visible,
      wave: p.wave > 0 || (idle && (t + i) % 9 < 1.16),
      roof: p.roof,
      push: !!p.push || p.pose > 0 || !!p.puzzle,
      idle,
      seated,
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
  function build(l) {
    if (world && world.l === l) return;
    if (world) {
      for (const { actor, shadow } of crew) {
        actor.model.removeFromParent();
        shadow.removeFromParent();
      }
      cam.removeFromParent();
      world.scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        if (o.isLight) o.shadow?.dispose();
      });
    }
    const scene = new T.Scene();
    scene.add(cam);
    const sky = valley(scene, l),
      building = residence(scene, l);
    const npc = [person(scene, false, l.house.paint), person(scene, true, l.house.paint)];
    const dog = l.dog ? dogModel(scene) : null;
    const ball = oval(scene, wine, 0, 0, 0, 0.149);
    ring(ball, cream, 0, 0, 0, 0.981, 0.067);
    const sled = freeze(wagon(scene));
    const loose = parcel(scene, wine);
    const ropes = sides.map((sign) => {
      const rope = group(scene, sign * 3.04, 0, -8.5);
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
    const drops = [l.tree, l.bed].map((d) => {
      const g = group(scene, d.x, d.y + 1.16, d.z + 0.832);
      star(g, light, 0, 0, 0, 0.157);
      glow(g, 0, 0, 0, 0.973);
      return g;
    });
    world = { scene, sky, building, npc, dog, ball, sled, loose, ropes, drops, l };
    previous = false;
  }
  function render(s, p, l, yaw, pitch, t, dt) {
    build(l);
    const { scene, sky, building, npc, dog, ball, sled, loose, ropes, drops } = world;
    clearActors();
    const fly = s.phase === 'fly',
      a = l.landing;
    cam.fov = fly ? 53 : p.roof ? 57 : 73;
    let indoor = false;
    if (fly) {
      const u = clamp(s.flight / 8.35),
        v = smooth(u);
      const start = a.x < 0 ? -1 : 1;
      sled.position.set(
        a.x + (1 - v) * 56 * start,
        0.044 + (1 - v) * 25.6 + Math.sin(u * pi) * 2.58,
        a.z + Math.sin(v * pi) * 4.51,
      );
      sled.rotation.y = start === 1 ? 0 : pi;
      sled.rotation.z = 0.14 * Math.sin(u * pi);
      sled.rotation.x = 0.077 * Math.cos(u * TAU);
      const order = [0, ...s.players.map((q) => q.role).filter(Boolean)];
      order.forEach((role, j) =>
        pose(
          role,
          { id: -1 },
          sled,
          t,
          dt,
          s,
          [j >= 2 ? 0.146 : -1.141, 0.446, j % 2 ? -0.431 : 0.431],
          -pi / 2,
          'fly',
        ),
      );
      const k = smooth((u - 0.32) / 0.52);
      cam.position.set(
        sled.position.x + start * (-4.62 + k * 10.2),
        sled.position.y + 2.69 + k * 3.6,
        sled.position.z + 5.86 + 3.6 * Math.sin(k * pi),
      );
      cam.lookAt(sled.position.x - start * k * 3.24, sled.position.y + 1.19, sled.position.z - 0.74 * k);
    } else {
      sled.position.set(a.x, 0.04, a.z);
      sled.rotation.set(0, 0, 0);
      if (p.roof) {
        cam.position.set(l.flue.x + 2.32, l.flue.y + 2.318, l.flue.z + 4.21);
        cam.lookAt(l.flue.x + 0.33, l.flue.y + 0.59, l.flue.z);
      } else {
        bob += dt * p.speed * 2.124;
        breath = T.MathUtils.damp(breath, Math.min(1, p.speed * 0.257), 9, dt);
        low = T.MathUtils.damp(low, p.slow ? 0.494 : 0, 12, dt);
        const f = p.ride;
        const vault = f && ['window', 'rope'].includes(f.type);
        let eyeY =
          p.y +
          [1.666, 1.403, 1.69, 1.566][p.role] -
          low +
          Math.sin(t * 2.448) * 0.008 +
          Math.sin(bob * 2) * 0.026 * breath;
        if (vault) {
          const v = f.t / f.duration;
          eyeY -=
            0.502 *
            Math.sin(
              pi * smooth((v - (f.type === 'rope' ? 0.49 : 0.12)) / (f.type === 'rope' ? 0.51 : 0.88)),
            );
        }
        cam.position.set(p.x, eyeY, p.z);
        cam.rotation.order = 'YXZ';
        cam.rotation.set(
          f
            ? f.type === 'chimney'
              ? -0.38
              : f.type === 'rope'
                ? -0.293
                : f.type === 'hatch'
                  ? -0.68
                  : -0.159
            : pitch,
          -(f ? p.yaw : yaw),
          Math.sin(bob) * 0.009 * breath,
          'YXZ',
        );
        indoor = inLot(p, l) || p.floor < 0;
      }
      for (const q of s.players)
        if (q.id !== p.id || q.roof) {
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
      if (s.bot && s.stuck !== null && !s.players.some((q) => q.role === 1))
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
    }
    cam.updateProjectionMatrix();
    sky(t, dt, cam, indoor);
    building(s, cam.position, dt);
    npc.forEach((fn, i) => fn(s.people[i], t, dt));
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
    loose.visible = !!s.parcel;
    if (s.parcel) loose.position.set(s.parcel.x, s.parcel.y + 0.411, s.parcel.z);
    ropes.forEach(
      (q, i) =>
        (q.visible =
          l.tower &&
          s.players.some((p) => p.ride?.type === 'rope' && p.ride.key.startsWith(i ? 'right' : 'left'))),
    );
    drops.forEach((g, i) => {
      g.visible = i === s.drops && s.carrier === p.id;
      g.rotation.y = t * 1.53;
      g.position.y = (i ? l.beds : l.unit) + 1.023 + Math.sin(t * 3) * 0.111;
    });
    hand(p, !fly && p.id === s.carrier, t, dt, cam.aspect);
    cam.children[0].visible = !fly && !p.roof;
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
      resize();
    },
  };
}
