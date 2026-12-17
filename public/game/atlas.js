import { mission } from './map.js';
import { streetNetwork } from './route.js';
import { address, closestStreet } from './city.js';

export function cityAtlas(layout, radar) {
  const network = streetNetwork(layout);
  const {
    bounds: [x0, x1, z0, z1],
  } = layout;
  const fullSize = Math.max(x1 - x0, z1 - z0) + 6;
  const layer = document.createElement('canvas');
  layer.width = layer.height = 1450;
  const index = layer.getContext('2d');
  const k = 1450 / fullSize,
    mx = (x0 + x1) / 2,
    mz = (z0 + z1) / 2;
  let last;
  function background(road) {
    if (road === last) return;
    last = road;
    index.setTransform(k, 0, 0, k, 725 - mx * k, 725 - mz * k);
    index.fillStyle = '#143948';
    index.fillRect(mx - fullSize / 2, mz - fullSize / 2, fullSize, fullSize);
    for (const p of layout.plots) {
      index.fillStyle = p === layout.plaza ? '#286d64' : '#416578';
      index.beginPath();
      index.roundRect(p.x - p.w / 2, p.z - p.d / 2, p.w, p.d, 1);
      index.fill();
    }
    for (const s of [...layout.rows, ...layout.cols]) {
      if (s.name !== road) continue;
      index.fillStyle = '#bc7023';
      if (s.vertical) index.fillRect(s.at - layout.width / 2, z0, layout.width, z1 - z0);
      else index.fillRect(x0, s.at - layout.width / 2, x1 - x0, layout.width);
    }
    for (const h of layout.homes) {
      index.fillStyle = h.tall ? '#92c8d6' : '#f4dbad';
      index.beginPath();
      index.roundRect(h.x - h.w / 2, h.z - h.d / 2, h.w, h.d, 0.61);
      index.fill();
      index.fillRect(h.door[0] - 1.13, h.door[1] - 1.13, 2.26, 2.26);
      index.fillStyle = '#0b2936';
      index.font = 'bold 3.35px sans-serif';
      index.textAlign = 'center';
      index.textBaseline = 'middle';
      index.fillText(h.number, h.x, h.z + 0.22);
    }
    const disc = (x, z, r, c) => {
      index.fillStyle = c;
      index.beginPath();
      index.arc(x, z, r, 0, Math.PI * 2);
      index.fill();
    };
    disc(7, 3, 3.7, '#7fbcde');
    disc(-6.52, 1.15, 2.21, '#3fae79');
    index.fillStyle = '#ef6465';
    index.fillRect(-5.9, 8.44, 4.8, 2.52);
    for (const [x, z] of layout.trees) disc(x, z, 1.14, '#449886');
    for (const lane of [...layout.rows, ...layout.cols]) {
      index.save();
      if (lane.vertical) {
        index.translate(lane.at, 0);
        index.rotate(-Math.PI / 2);
      } else index.translate(0, lane.at);
      index.fillStyle = road === lane.name ? '#fff1b7' : '#ddfaff';
      index.font = 'bold 3.1px sans-serif';
      const crosses = lane.vertical ? layout.rows : layout.cols;
      for (let i = 0; i < crosses.length - 1; i += 2) {
        index.fillText(
          lane.name,
          (lane.vertical ? -1 : 1) * (crosses[i].at + crosses[i + 1].at) * 0.5,
          0,
          31,
        );
      }
      index.restore();
    }
  }
  function draw(canvas, game, orbit, guide, full) {
    const { player: p } = game;
    const door = game.goalHome,
      goal = door ? { x: game.entry.point[0], z: game.entry.point[1] } : game.task.goal;
    background(door?.street || '');
    const ctx = canvas.getContext('2d');
    const a = full ? 0 : orbit;
    const scale = canvas.width / (full ? fullSize : 76);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(scale, scale);
    ctx.rotate(a);
    ctx.translate(full ? -mx : -p.x, full ? -mz : -p.z);
    ctx.drawImage(layer, mx - fullSize / 2, mz - fullSize / 2, fullSize, fullSize);
    if (guide || !door) {
      const route = network.path(p, goal);
      ctx.lineWidth = full ? 0.86 : 1.15;
      ctx.strokeStyle = '#ffca5f';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (const [x, z] of route) ctx.lineTo(x, z);
      ctx.stroke();
      ctx.beginPath();
      ctx.fillStyle = '#ffba36';
      ctx.arc(goal.x, goal.z, full ? 1.91 : 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffefd0';
      ctx.lineWidth = 0.47;
      ctx.stroke();
    }
    for (const member of game.peers || []) {
      if (member.space !== 'street') continue;
      ctx.beginPath();
      ctx.arc(member.player.x, member.player.z, 1.64, 0, Math.PI * 2);
      ctx.fillStyle = '#46fdc6';
      ctx.fill();
      ctx.strokeStyle = '#143948';
      ctx.lineWidth = 0.51;
      ctx.stroke();
    }
    if (game.roofAlarm) {
      const [x, z] = game.rescueHouse.door;
      ctx.beginPath();
      ctx.arc(x, z, 3.2, 0, Math.PI * 2);
      ctx.strokeStyle = '#ff4745';
      ctx.lineWidth = 1.28;
      ctx.stroke();
    }
    ctx.translate(p.x, p.z);
    ctx.rotate(Math.PI - p.yaw);
    const n = full ? 1 : 1.22;
    ctx.scale(n, n);
    ctx.beginPath();
    ctx.moveTo(0, -3.04);
    ctx.lineTo(2.2, 2.09);
    ctx.lineTo(0, 1.39);
    ctx.lineTo(-2.2, 2.09);
    ctx.closePath();
    ctx.lineWidth = 0.72;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0c2537';
    ctx.stroke();
    ctx.fill();
  }
  return {
    radar(game, orbit, guide) {
      radar.hidden = game.inside;
      if (!game.inside) draw(radar, game, orbit, guide, false);
    },
    show(canvas, game, guide) {
      draw(canvas, game, 0, guide, true);
    },
    location(game, en) {
      if (game.home) return address(game.home, game.unit, en);
      const { d, h } = game.nearest;
      return d < 3.55 ? address(h, 0, en) : closestStreet(layout, game.player);
    },
  };
}
