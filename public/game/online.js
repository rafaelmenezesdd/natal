import { assignEntries } from './entries.js';

const $ = (id) => document.getElementById(id);
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
const host = local ? 'http://127.0.0.1:8787' : 'https://natal-salas-rafael.onrender.com';
export function online(game, config, cb) {
  const invite = new URL(location.href).searchParams.get('room');
  let ws = null,
    code = '',
    ready = false,
    id = -1,
    epoch = -1,
    timeout,
    poll,
    inviteURL;
  const en = () => document.documentElement.lang === 'en';
  const send = (m) => {
    if (ws?.readyState === 1) ws.send(JSON.stringify(m));
  };
  function disconnect() {
    clearTimeout(timeout);
    clearInterval(poll);
    if (ws) {
      ws.onclose = null;
      ws.onmessage = null;
      ws.close();
      ws = null;
    }
    ready = false;
    epoch = -1;
    id = -1;
    $('invite').hidden = true;
    game.team = false;
    game.peers = [];
    game.loss = null;
    cb.cleanup();
  }
  function lobby(message = '') {
    const english = en();
    $('party-title').textContent = english ? 'Team delivery' : 'Entrega em equipe';
    $('party-tip').textContent = english
      ? 'Up to 4 players. Invite friends with your room link.'
      : 'Até 4 jogadores. Envie o link da sala aos amigos.';
    $('create').textContent = english ? 'Create a room' : 'Criar sala';
    $('join').textContent = english ? 'Join' : 'Entrar';
    $('code').placeholder = english ? 'Room code' : 'Código da sala';
    $('party-close').textContent = english ? 'Back' : 'Voltar';
    $('status').textContent = message;
    $('create').disabled = $('join').disabled = false;
    if (!$('party').open) $('party').showModal();
  }
  function fail(reason) {
    const playing = ready;
    disconnect();
    if (playing) cb.leave();
    lobby(
      reason === 4004
        ? en()
          ? 'Room not found.'
          : 'Sala não encontrada.'
        : reason === 4001
          ? en()
            ? 'Room full or finished.'
            : 'Sala cheia ou partida encerrada.'
          : en()
            ? 'Connection lost. Please try again.'
            : 'Conexão interrompida. Tente de novo.',
    );
  }
  function join(request) {
    const query = new URLSearchParams({ ...config, count: $('amount').value }).toString();
    if (request && !/^[0-9A-F]{8}$/.test(request))
      return lobby(en() ? 'Check the 8 characters.' : 'Confira os 8 caracteres do código.');
    if (ws) return;
    $('create').disabled = $('join').disabled = true;
    $('status').textContent = en()
      ? 'Waking the server. This may take a minute…'
      : 'Preparando a sala. Pode levar um minuto…';
    timeout = setTimeout(() => fail(), 90000);
    fetch(host + '/healthz', { cache: 'no-store' })
      .then(() => {
        if (!$('party').open || ws) return;
        const socket = new WebSocket(host.replace('http', 'ws') + '/play');
        ws = socket;
        socket.onopen = () => send({ t: 'join', query, code: request, actor: cb.actor() });
        socket.onclose = (e) => fail(e.code);
        socket.onmessage = (event) => {
          const m = JSON.parse(event.data);
          if (m.t === 'welcome') {
            clearTimeout(timeout);
            code = m.code;
            id = m.id;
            const params = new URLSearchParams({ ...m.config, room: code, lang: en() ? 'en' : 'pt' });
            inviteURL = location.origin + location.pathname + '?' + params;
            if (Object.keys(m.config).some((k) => k !== 'count' && config[k] !== m.config[k])) {
              disconnect();
              location.replace(inviteURL);
              return;
            }
            $('code').value = code;
            $('amount').value = m.config.count;
            $('party').close();
            $('invite').hidden = false;
            ready = true;
            game.team = true;
            poll = setInterval(() => send({ t: 'move', ...cb.controls() }), 63);
            return;
          }
          if (m.t === 'state' && ready) apply(m);
        };
      })
      .catch(() => {
        if ($('party').open) fail();
      });
  }
  function apply(m) {
    const mine = m.mine,
      homes = game.grounds.layout.homes;
    if (epoch !== m.epoch) {
      epoch = m.epoch;
      game.done = false;
      cb.start(id);
      game.round = m.round;
      assignEntries(game.grounds.layout, m.round);
    }
    game.lastHome = homes[m.last];
    const me = m.team.find((p) => p.id === id);
    const transition = game.space !== me.space;
    if (transition) {
      const n = game.events.length;
      game.teleport(
        homes[m.home] || null,
        mine.unit,
        false,
        mine.cellar ? 'cellar' : mine.bedroom ? 'bedroom' : 'front',
      );
      game.events.length = n;
      if (!m.events.includes('door')) game.events.push('door');
    }
    game.signals.clear();
    Object.assign(game, mine, {
      gifts: m.gifts,
      delivered: m.delivered,
      held: m.gifts[me.held] || null,
      opened: new Set(m.opened),
      rescue: m.rescue,
      time: m.time,
      flight: m.flight ? { ...m.flight, h: homes[m.flight.h] } : null,
      done: !!m.outcome,
      failed: m.outcome === 'lost',
      loss: m.loss,
      peers: m.team.filter((p) => p.id !== id),
    });
    if (m.signal) Object.assign(game.signal, m.signal);
    Object.assign(game.player, me.player);
    game.events.push(...m.events);
    if (game.done) cb.end();
    $('invite').textContent =
      (en() ? 'Copy link' : 'Copiar link') + '  ·  ' + code + '  ·  ' + m.team.length + '/4';
  }
  $('create').onclick = () => join('');
  $('join').onclick = () => join($('code').value.trim().toUpperCase() || '-');
  $('code').onkeydown = (e) => {
    if (e.key === 'Enter') $('join').click();
  };
  $('party-close').onclick = () => {
    disconnect();
    $('party').close();
  };
  $('party').oncancel = disconnect;
  $('coop').onclick = () => lobby();
  $('invite').onclick = async () => {
    try {
      await navigator.clipboard.writeText(inviteURL);
      cb.message(en() ? 'Room link copied' : 'Link da sala copiado');
    } catch {
      window.prompt(en() ? 'Copy room link' : 'Copie o link da sala', inviteURL);
    }
  };
  if (invite && /^[A-F0-9]{8}$/.test(invite)) {
    $('code').value = invite;
    lobby();
    join(invite);
  }
  return {
    get active() {
      return ready;
    },
    disconnect,
    send,
    key: (key) => send({ t: 'key', key }),
    retry: () => send({ t: 'retry', epoch }),
  };
}
