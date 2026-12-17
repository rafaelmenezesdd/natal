import { mission } from './map.js';

// Rotate the plan with the camera, so the top always means forward (W).
export function makeRadar(canvas, layout) {
  const ctx = canvas.getContext('2d');
  const dot = (x, z, r, color) => {
    ctx.beginPath();
    ctx.arc(x, z, r, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  };
  const route = (x, z, w, d) => {
    ctx.fillStyle = '#91bbcc82';
    ctx.fillRect(x, z, w, d);
  };
  return (game, goal, angle, time) => {
    canvas.hidden = game.inside || game.count === 1;
    if (canvas.hidden) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, 320, 320);
    ctx.translate(160, 160);
    ctx.rotate(angle);
    ctx.scale(6.36, 6.36);
    ctx.translate(0, -1.45);
    route(-1.4, -7, 2.8, 22);
    route(-14.7, -3.2, 29.4, 1.2);
    for (const { door, side } of layout.destinations.slice(1)) {
      route(side * 14.3 - 0.57, Math.min(door[1], -2.6), 1.14, Math.abs(door[1] + 2.6) + 0.52);
    }
    const [x, z, r] = mission.ice;
    dot(x, z, r, '#47a9d3');
    for (const [x, z, h] of layout.trees) dot(x, z, h * 0.303, '#36827c');
    dot(-6.52, 1.15, 2.1, '#33a989');
    ctx.fillStyle = '#d86658';
    ctx.fillRect(-5.6, 8.5, 4.2, 2.4);
    for (const home of [...layout.homes, { x: 2.49, z: -10.97, number: 12 }]) {
      ctx.fillStyle = home.number ? '#f8dfb0' : '#91a9b1';
      ctx.fillRect(home.x - 2.35, home.z - 2.18, 4.7, 4.36);
    }
    for (const g of game.gifts) if (g.status === 'free') dot(g.x, g.z, 0.64, '#ffd074');
    dot(goal.x, goal.z, 2.55 + Math.sin(time * 5) * 0.47, '#ffb42870');
    dot(goal.x, goal.z, 1.37, '#ffca42');
    dot(goal.x, goal.z, 0.61, '#fff8cc');
    const p = game.player;
    ctx.translate(p.x, p.z);
    ctx.rotate(Math.PI - p.yaw);
    ctx.beginPath();
    ctx.moveTo(0, -2.32);
    ctx.lineTo(1.62, 1.45);
    ctx.lineTo(0, 0.98);
    ctx.lineTo(-1.62, 1.45);
    ctx.closePath();
    ctx.lineWidth = 0.53;
    ctx.strokeStyle = '#071a28';
    ctx.stroke();
    ctx.fillStyle = 'white';
    ctx.fill();
  };
}
