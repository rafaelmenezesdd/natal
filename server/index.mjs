import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { WebSocketServer, WebSocket } from 'ws';
import { Expedition } from '../public/night/session.js';
import { North } from '../public/night/route.js';
import { Room } from './room.mjs';

const rooms = new Map();
const server = createServer((req, res) => {
  const ok = req.url === '/healthz' || req.url === '/';
  res.writeHead(ok ? 200 : 404, {
    'content-type': 'application/json',
    'cache-control': 'no-store',
    'access-control-allow-origin': '*',
  });
  res.end(JSON.stringify({ ok, protocol: 1 }));
});
const wss = new WebSocketServer({
  server,
  path: '/play',
  maxPayload: 2048,
  perMessageDeflate: false,
  verifyClient: ({ origin }) =>
    origin === 'https://natal-rafael.onrender.com' ||
    (!process.env.RENDER && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)),
});
const send = (socket, state) => socket.send(JSON.stringify(state));
wss.on('connection', (ws) => {
  if (wss.clients.size > 100) return ws.close(1013);
  ws.live = true;
  ws.on('pong', () => (ws.live = true));
  ws.on('error', () => ws.terminate());
  let budget = 90,
    since = Date.now();
  const timeout = setTimeout(() => ws.close(1008), 12000);
  ws.on('message', (data) => {
    const now = Date.now();
    budget = Math.min(90, budget + (now - since) * 0.055) - 1;
    since = now;
    if (budget < 0) return ws.close(1008);
    let m;
    try {
      m = JSON.parse(data.toString());
    } catch {
      return ws.close(1007);
    }
    if (ws.room) return ws.room.input(ws.id, m);
    if (m?.t !== 'join' || typeof m.code !== 'string' || typeof m.query !== 'string')
      return ws.close(1008);
    let code = m.code;
    if (!code) {
      if (rooms.size >= 32) return ws.close(4001, 'full');
      do {
        code = randomBytes(4).toString('hex').toUpperCase();
      } while (rooms.has(code));
      rooms.set(
        code,
        m.version === 4
          ? new North(m.query)
          : m.version === 3
            ? new Expedition(m.query)
            : new Room(m.query),
      );
    }
    const room = rooms.get(code);
    if (!room || (room.version === 4) !== (m.version === 4) || (room.version === 3) !== (m.version === 3))
      return ws.close(4004, 'gone');
    const id = room.join(m.actor);
    if (id === null) return ws.close(4001, 'full');
    clearTimeout(timeout);
    Object.assign(ws, { room, code, id });
    send(ws, { t: 'welcome', id, code, config: room.config });
    send(ws, room.snapshot(id));
  });
  ws.on('close', () => {
    clearTimeout(timeout);
    if (!ws.room) return;
    ws.room.remove(ws.id);
    if (!ws.room.players.size) rooms.delete(ws.code);
  });
});
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.live) ws.terminate();
    else {
      ws.live = false;
      ws.ping();
    }
  }
}, 20000);
let elapsed = 0,
  last = performance.now();
setInterval(() => {
  const now = performance.now();
  elapsed += Math.min(0.15, (now - last) / 1000);
  last = now;
  while (elapsed >= 1 / 60) {
    for (const room of rooms.values()) room.tick(1 / 60);
    elapsed -= 1 / 60;
  }
}, 1000 / 60);
setInterval(() => {
  for (const ws of wss.clients)
    if (ws.room && ws.readyState === WebSocket.OPEN) {
      if (ws.bufferedAmount > 250000) ws.terminate();
      else if (
        ws.room.version !== 3 ||
        ws.room.s.phase !== 'lobby' ||
        !(ws.spin = (1 + (ws.spin || 0)) % 4)
      )
        send(ws, ws.room.snapshot(ws.id));
    }
}, 50);
server.listen(Number(process.env.PORT) || 8787, '0.0.0.0', () => console.log('Christmas co-op ready'));
