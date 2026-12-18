import { roles, tools, styles, road, dist, inLot, H } from './plan.js';
import { pinPosition, pinGoal, focus } from './motion.js';
export const $ = (id) => document.getElementById(id);
export const show = (id, on = true) => ($(id).hidden = !on);
export function txt(id, value) {
  if ($(id).textContent !== String(value)) $(id).textContent = value;
}
import {
  offer,
  capacity,
  labels,
  packed,
  stock,
  limits,
  seats,
  nearSled,
  aboard,
  atShop,
  atHome,
  atBoard,
  atMirror,
  held,
} from './manifest.js';
import { landing } from './traffic.js';
const contents = (id, html) => {
  const e = $(id);
  if (e._prev !== html) {
    e._prev = html;
    e.innerHTML = html;
  }
};
const fmt = (seconds) =>
  Math.floor(Math.ceil(seconds) / 60) + ':' + String(Math.ceil(seconds) % 60).padStart(2, '0');
export function letter(l, s, p) {
  const job = s.job || offer(l.seed, l.kind, 0);
  const live = !!s.gifts;
  const gifts = s.gifts || job.list.map((kind, i) => ({ kind, i, tag: job.names[i - 1] || 'Árvore' }));
  $('bag').classList.toggle('many', gifts.length > 2);
  txt('dear', 'Querido Papai Noel,');
  txt(
    'letterText',
    job.names.length > 1
      ? 'Na sala fica a nossa árvore. Os outros mimos vão aos pés das camas!'
      : 'Deixei biscoitos na sala. Pode deixar os presentes nestes dois cantinhos?',
  );
  txt('destination', l.addr);
  contents(
    'tasks',
    gifts
      .map(
        (a) =>
          '<div class="' +
          (a.done ? 'done' : '') +
          '">' +
          labels[a.kind] +
          ' · ' +
          (a.i ? 'Cama de ' + a.tag : 'Árvore') +
          '</div>',
      )
      .join(''),
  );
  txt('signature', job.names.length === 1 ? job.names[0] : 'Família ' + job.family);
  txt('routeNo', 'Família ' + job.family + ' • ' + fmt(live ? s.clock : job.seconds));
  contents(
    'items',
    stock
      .slice(0, 4)
      .map(([k, n]) => '<div>' + n + ' <b>× ' + (p[k] || 0) + '</b></div>')
      .join(''),
  );
  contents(
    'insideBag',
    live
      ? '<small>Saco mágico • ' +
          packed(s, p).length +
          '/' +
          capacity(p) +
          '</small>' +
          packed(s, p)
            .map(
              (b) =>
                '<button data-equip="' +
                b.i +
                '">' +
                (p.hold === 'toy' && p.toy === b.i ? 'Guardar' : 'Tirar') +
                ' ' +
                labels[b.kind].toLowerCase() +
                '</button>',
            )
            .join('')
      : '',
  );
  txt(
    'signed',
    live
      ? s.drops === gifts.length
        ? 'Tudo entregue! Volte ao trenó.'
        : gifts.filter((b) => b.owner === -1 && !b.done).length +
          ' no trenó • ' +
          s.drops +
          '/' +
          gifts.length +
          ' entregues'
      : 'Organize seu saco antes de embarcar.',
  );
}
export function atlas(l, s, p, guide) {
  const c = $('city').getContext('2d');
  const X = (x) => 378 + x * 0.98,
    Y = (z) => 370 + z * 0.98;
  const { x, z } = l.house;
  txt('where', l.addr);
  txt('guide', guide ? 'Ocultar destino' : 'Mostrar destino');
  c.fillStyle = '#e3d4ad';
  c.fillRect(0, 0, 750, 740);
  c.fillStyle = '#c8bc98';
  for (let i = 0; i < 780; i++) {
    const a = 375 + 370 * Math.sin(i * 7.33),
      b = 365 + 352 * Math.sin(i * 0.17);
    if (Math.abs(a - 375) > 246 || Math.abs(b - 365) > 300) {
      c.beginPath();
      c.moveTo(a - 5, b);
      c.lineTo(a, b - 11);
      c.lineTo(a + 5, b);
      c.fill();
    }
  }
  for (const line of l.city.lanes) {
    c.strokeStyle = line.name === l.house.name ? '#b97943' : '#9a947b';
    c.lineWidth = 10;
    c.beginPath();
    for (let i = -320; i < 321; i += 3) {
      const v = road(line, i);
      if (line.vertical) c.lineTo(X(v), Y(i));
      else c.lineTo(X(i), Y(v));
    }
    c.stroke();
    if (!line.vertical) {
      c.fillStyle = '#3b3529';
      c.font = 'bold 18px Base';
      c.textAlign = 'left';
      c.fillText(line.name, 8, Y(road(line, -260)) - 11);
    }
  }
  for (const a of l.city.lots) {
    const u = X(a.x),
      v = Y(a.z),
      w = a.kind === 2 ? 11 : 9;
    c.fillStyle = a.kind === 2 ? '#415754' : '#775648';
    c.fillRect(u - w, v - 8, w * 2, 16);
    c.fillStyle = '#fff2cf';
    c.font = 'bold 12px Base';
    c.textAlign = 'center';
    c.fillText(a.number, u, v + 4);
  }
  const mark = (d, text, color, size = 26) => {
    c.fillStyle = color;
    c.font = 'bold ' + size + 'px Base';
    c.strokeStyle = '#ffefbc';
    c.lineWidth = 4;
    c.strokeText(text, X(x + d.x), Y(z + d.z) + 9);
    c.fillText(text, X(x + d.x), Y(z + d.z) + 9);
  };
  if (guide) mark({ x: 0, z: 0 }, '★', '#a52819', 38);
  mark(s.sled || l.landing, 'T', '#80352b');
  if (l.depot) mark(l.depot, 'D', '#213578');
  if (s.parcel) mark(s.parcel, '◆', '#9c3a25');
  for (const a of s.players) {
    c.save();
    c.translate(X(x + a.x), Y(z + a.z));
    c.rotate(a.yaw);
    c.beginPath();
    c.moveTo(0, -17);
    c.lineTo(10, 10);
    c.lineTo(0, 6);
    c.lineTo(-10, 10);
    c.closePath();
    c.strokeStyle = '#fff7d0';
    c.lineWidth = 4;
    c.stroke();
    c.fillStyle = a === p ? '#114795' : '#188252';
    c.fill();
    c.restore();
  }
  c.fillStyle = '#533b2d';
  c.textAlign = 'center';
  c.font = 'bold 21px Base';
  c.fillText('▲ Você       T Trenó       D Delegacia       ★ Destino', 375, 720);
}
export const abilities = [
  'Dentro da casa, cante para reduzir o barulho por 7 segundos.',
  'Abra a porta trancada sem gastar uma gazua.',
  'Corra em disparada e puxe o Noel com mais força.',
  'Fique imóvel para se camuflar por 5 segundos.',
];
export function lobby(s, p, code) {
  txt('members', 'Equipe  •  ' + s.players.length + (code ? ' / 4' : ' • Solo'));
  txt('skill', 'H  •  ' + abilities[p.role]);
  txt('invite', code ? 'Copiar convite · ' + code : 'Controles');
  contents(
    'roles',
    roles
      .map((name, i) => {
        const a = s.players.find((q) => q.role === i);
        return (
          '<button data-role="' +
          i +
          '" ' +
          (a ? (a === p ? 'class="active"' : 'disabled') : '') +
          '>' +
          name +
          '<small>' +
          (a ? (a === p ? 'Você' : 'Ocupado') : 'Livre') +
          '</small></button>'
        );
      })
      .join(''),
  );
}
export function jobs(s, p, plans) {
  const host = s.host === p.id;
  txt('edition', 'Polo Norte   •   Entrega ' + (s.rank + 1) + '   •   ' + s.completed + ' concluídas');
  $('shuffle').disabled = !host;
  contents(
    'offers',
    plans
      .map((l, i) => {
        const j = l.job;
        return (
          '<button data-route="' +
          i +
          '" class="' +
          (i === s.first ? 'active' : '') +
          '" ' +
          (host ? '' : 'disabled') +
          '><div class="sceneCard"><small>' +
          (i === s.first ? 'Selecionada' : styles[i]) +
          '</small></div><div class="record"><small>' +
          styles[i] +
          '  ·  ' +
          fmt(j.seconds) +
          '</small><h2>Família ' +
          j.family +
          '</h2><b>' +
          j.names.join(' · ') +
          '</b><p>' +
          l.addr +
          '</p><span>' +
          j.list.length +
          ' presentes  ·  ' +
          j.reward +
          ' moedas</span></div></button>'
        );
      })
      .join(''),
  );
  txt(
    'brief',
    host
      ? 'Escolha uma carta para a equipe. A viagem começa no trenó em frente à casa.'
      : 'O líder escolhe a missão. Embarque no trenó para indicar que está pronto.',
  );
}
export function shop(p) {
  txt('money', 'Seu saldo   •   ' + p.money + ' moedas');
  const help = [
    'Para a porta da frente',
    'Acesso pela cobertura',
    'Quica na neve',
    'Disfarça o trenó',
    'Substitui o saco de 2 por um de 3',
    'Mais um saco de 2 vagas',
  ];
  contents(
    'shop',
    stock
      .map(
        ([key, name, cost], i) =>
          '<div><span>' +
          name +
          '  <em>' +
          cost +
          '</em><small>' +
          help[i] +
          '</small></span><button data-remove="' +
          key +
          '" aria-label="Devolver ' +
          name +
          '" ' +
          (!p[key] ? 'disabled' : '') +
          '>−</button><b>' +
          p[key] +
          '</b><button data-add="' +
          key +
          '" aria-label="Comprar ' +
          name +
          '" ' +
          (p[key] >= limits[key] || p.money < cost ? 'disabled' : '') +
          '>+</button></div>',
      )
      .join(''),
  );
  txt('slots', 'Capacidade • ' + capacity(p) + ' presentes. A compra é imediata.');
}
export function places(s, p) {
  const line = seats.map((name, i) => {
    const rider = s.players.find((a) => a.seat === i);
    return (
      '<button data-place="' +
      i +
      '" ' +
      (rider === p ? 'class="active"' : rider && !aboard(p) ? 'disabled' : '') +
      '>' +
      name +
      '  ·  ' +
      (rider ? roles[rider.role] : 'Livre') +
      '</button>'
    );
  });
  if (s.players.some((a) => !aboard(a)) || s.players.length < 4)
    line.push('<button data-place="random">Sortear lugar livre</button>');
  contents('seats', line.join(''));
  txt(
    'seatInfo',
    'O banco da frente controla o trenó. Em solo, o piloto pode trocar com um colega. Para viajar, todos precisam embarcar.',
  );
}
const hints = {
  wrong: 'Conferir número',
  lock: 'Usar gazua',
  unbolt: 'Destravar por dentro',
  gift: 'Pegar pacote',
  push: 'Segure E para abrir • C + E em silêncio',
  window: 'Passar pela janela',
  hatch: 'Usar alçapão',
  chimney: 'Subir à chaminé',
  pull: 'Subir para resgatar Noel',
  call: 'Chamar elevador',
  lift: 'Escolher andar',
  rope: 'Descer de corda',
  deliver: 'Deixar presente',
  return: 'Partir de trenó',
};
export function hud(l, s, p, guide, yaw, locked, code) {
  const home = s.phase === 'lobby',
    v = s.sled,
    ride = aboard(p),
    near = nearSled(s, p),
    own = p.seat === 0;
  const aboardCount = s.players.filter(aboard).length;
  const targets = s.gifts || [],
    complete = !home && s.drops === targets.length,
    bag = packed(s, p),
    stored = targets.some((a) => a.owner === -1 && !a.done);
  const aim = home ? null : focus(l, s, p),
    a = aim?.kind;
  const inside = !home && inLot(p, l);
  const job = s.job,
    tag = s.players.length === 1 ? 'Solo' : aboardCount + ' / ' + s.players.length + ' a bordo';
  $('hud').classList.toggle('yard', home);
  $('hud').classList.toggle('driving', ride);
  for (const n of ['choose', 'closet']) show(n, home && !ride);
  show('switch', !v.air && !v.cover && (ride || near));
  show('map', !home);
  show('inventory', !ride);
  show('reticle', !ride);
  show('detection', !home && !ride);
  show('timer', !home);
  show('quick', !ride && !home);
  txt(
    'phase',
    home
      ? 'Polo Norte  •  ' + (atHome(p) ? 'Casa do Noel' : atShop(p) ? 'Mercado Aurora' : 'Pátio do trenó')
      : 'Família ' + job.family + '   •   ' + s.drops + '/' + targets.length,
  );
  txt(
    'task',
    home
      ? 'Família ' + job.family
      : complete
        ? 'Volte ao trenó'
        : ride
          ? 'Encontre o endereço'
          : !bag.length && stored
            ? 'Busque mais presentes'
            : !inside
              ? 'Encontre o endereço'
              : bag.length
                ? 'Entregue os presentes'
                : 'Ajude a equipe',
  );
  txt(
    'address',
    home
      ? job.names.join(', ') + '  ·  ' + job.list.length + ' presentes  ·  ' + fmt(job.seconds)
      : l.addr,
  );
  txt('timer', home ? '' : fmt(s.clock));
  $('timer').classList.toggle('urgent', s.clock < 45);
  const watch = s.people.some((n) => n.clock > 0);
  txt('watch', p.exposure ? 'À vista' : watch ? 'Investigando' : s.calm ? 'Canção de ninar' : 'Ruído');
  $('noise').style.width = 100 * (p.exposure || s.noise || 0) + '%';
  $('noise').style.background = p.exposure || s.noise > 0.7 ? '#ff6358' : '#efc474';
  txt(
    'alert',
    p.guardRisk > 0 && v.mode === 'depot'
      ? 'O guarda está vendo você!'
      : p.exposure
        ? 'Esconda-se!'
        : watch
          ? 'Alguém acordou'
          : '',
  );
  txt(
    'holding',
    ride
      ? seats[p.seat] + '  ·  ' + tag
      : home
        ? roles[p.role] + '  ·  ' + p.money + ' moedas' + (code ? '  •  Sala ' + code : '')
        : roles[p.role] +
          '  ·  H ' +
          (p.cd > 0 ? Math.ceil(p.cd) + 's' : ['Canção', 'Truque', 'Disparada', 'Camuflagem'][p.role]),
  );
  if (!home) {
    const item = held(s, p);
    contents(
      'quick',
      ['kit', 'pick', 'rope', 'ball', 'tarp']
        .map(
          (k, i) =>
            '<button data-tool="' +
            k +
            '" class="' +
            (k === item || (i === 0 && p.hold === 'toy') ? 'active' : '') +
            '" ' +
            (i && !p[k] ? 'disabled' : '') +
            '><kbd>' +
            (i + 1) +
            '</kbd> ' +
            (i
              ? labels[k] + (p[k] > 1 ? ' ×' + p[k] : '')
              : p.hold === 'toy' && item
                ? labels[item]
                : 'Saco ' + bag.length + '/' + capacity(p)) +
            '</button>',
        )
        .join(''),
    );
  }
  let msg = '',
    sub = '';
  if (ride) {
    if (home)
      msg = s.launch
        ? 'Partindo para ' + l.house.name + '…'
        : !s.players.some((guest) => guest.seat === 0)
          ? 'Y  •  Escolha o banco do piloto'
          : aboardCount < s.players.length
            ? 'Aguarde a equipe embarcar'
            : own
              ? 'Espaço  •  Decolar'
              : 'Aguardando o piloto';
    else if (v.air) {
      const pad = landing(l, v);
      msg = v.descent
        ? 'Pousando…'
        : own
          ? pad
            ? 'F  •  Pousar em ' + pad.name.toLowerCase()
            : 'Procure espaço para pousar'
          : 'Voo  •  ' + roles[s.players.find((q) => q.seat === 0)?.role];
      sub = 'W S  acelerar e frear     A D  virar     Espaço  subir     Ctrl  descer';
    } else
      msg = complete
        ? 'E  •  Concluir a entrega'
        : 'F  •  Desembarcar' + (own ? '     Espaço  •  Decolar' : '');
    if (home && !s.launch) sub = 'Y  trocar lugar     F  desembarcar';
  } else if (home) {
    if (atShop(p)) msg = 'E  •  Comprar no caixa';
    else if (atBoard(p)) msg = 'E  •  Ler as cartas de missão';
    else if (atMirror(p)) msg = 'E  •  Escolher personagem';
    else if (near) msg = 'F  •  Embarcar     Y  •  Escolher lugar';
    else if (atHome(p)) msg = 'J  •  Escolher missão     P  •  Personagem';
    else msg = 'Mercado em frente à casa  •  F junto ao trenó';
    sub = atHome(p)
      ? 'A porta atrás de você leva ao trenó e ao mercado.'
      : atShop(p)
        ? 'Use + e − para montar seu equipamento.'
        : '';
    if (!locked && s.time < 8 && !near && !atShop(p))
      sub = 'Clique para olhar ao redor  •  WASD para andar';
  } else if (p.roof)
    msg =
      p.roof === 'helper'
        ? 'Segure E para puxar • ' + Math.round(s.pull * 100) + '%'
        : s.bot
          ? 'Puxando…'
          : s.players.length === 1 || s.time - s.rescueAt > 11
            ? 'Entalado! H para chamar o Duende'
            : 'Peça ajuda na entrada da casa';
  else if (p.ride || p.zip) msg = '';
  else if (s.liftMove?.riders.includes(p.id)) msg = 'Elevador em movimento…';
  else if (p.push || a === 'push' || a === 'sash')
    msg =
      'Segure E para abrir ' +
      (a === 'sash' ? 'a janela' : 'a porta') +
      '  •  ' +
      (p.push ? Math.ceil((s.open[p.push] || 0) * 100) + '%' : 'Ctrl + E devagar');
  else if (a === 'window') msg = 'E  •  Passar pela janela';
  else if (a === 'deliver') {
    const g = targets[aim.index];
    msg =
      'E  •  ' +
      (p.hold === 'toy' && p.toy === g.i ? 'Entregar ' : 'Tirar do saco • ') +
      labels[g.kind] +
      ' · ' +
      g.tag;
  } else if (a === 'barred') msg = 'Trinco do lado de dentro • procure outra entrada';
  else if (a === 'lock' && p.role === 1) msg = 'H  •  Truque do Duende';
  else if (a === 'lock' && !p.pick) msg = 'Porta trancada  •  E para uma pista';
  else if (a === 'chimney') msg = 'E  •  Subir à chaminé ' + (l.narrow ? 'estreita' : 'larga');
  else if (a) msg = 'E  •  ' + hints[a];
  else if (v.hook && dist(p, v.hook) < 3) {
    msg = complete ? 'E  •  Concluir a entrega' : 'F  •  Subir pela corda do trenó';
    if (stored) sub = 'R  •  Recarregar o saco';
  } else if (near && !v.air) {
    msg =
      v.mode === 'depot'
        ? 'F  •  Recuperar o trenó'
        : complete && v.mode === 'safe'
          ? 'E  •  Concluir a entrega'
          : v.cover
            ? 'T  •  Retirar lona'
            : 'F  •  Embarcar' + (p.tarp ? '    T  •  Cobrir' : '');
    if (stored || (l.tower && !s.unlocked && !s.players.some((q) => q.pick || q.rope || q.role === 1)))
      sub = stored ? 'R  •  Recarregar o saco' : 'R  •  Retirar gazua reserva';
  } else if (s.stuck !== null && s.helper === null) msg = 'Resgate Noel pela entrada da casa';
  else if (l.tower && Math.abs(p.x) < 9 && p.floor === l.top) msg = 'Procure os ganchos nos fundos';
  else if (l.tower && inside && p.floor === 0) msg = 'Elevador à direita da entrada';
  else if (inside && bag.length) msg = 'Q  •  Tirar presente do saco     I  •  Escolher';
  else if (s.time < 25 && !inside) msg = 'M  •  Mapa     G  •  Orientação';
  if (!ride && near && v.mode === 'report' && !v.cover) msg = 'F  •  Embarcar e mudar de lugar';
  if (p.hang) sub = 'F  •  Subir de volta à cobertura';
  if (p.hold === 'toy' && !msg && !ride) msg = labels[held(s, p)] + '  •  ' + (targets[p.toy]?.tag || '');
  txt('action', msg);
  txt('heading', sub);
  txt(
    'places',
    ride && !home
      ? Math.round(v.y) + ' m   ·   ' + Math.round(Math.abs(v.speed) * 3.6) + ' km/h'
      : home && !ride
        ? tag + '  •  ' + capacity(p) + ' vagas no saco'
        : '',
  );
  const r = v.report;
  let bulletin = '';
  if (r)
    bulletin =
      '<small>Rádio da patrulha  •  ' +
      Math.ceil(r.time) +
      ' s</small><b>' +
      (r.source === 'Pedestre' ? 'Um pedestre denunciou o trenó' : 'A polícia viu o trenó') +
      '</b><div>Decole e mude de lugar!</div>';
  else if (v.mode === 'tow' || v.mode === 'depot')
    bulletin =
      '<small>Trenó apreendido</small><b>Delegacia • nº ' +
      l.depot.number +
      '</b><div>Evite o guarda e use F no pátio.</div>';
  else if (v.heat > 0.06) bulletin = '<small>Trenó à vista  •  ' + Math.round(v.heat * 100) + '%</small>';
  else if (v.cover) bulletin = '<small>Trenó coberto</small>';
  contents('dispatch', bulletin);
  const goBack = !home && (complete || (stored && !bag.length) || v.report || v.mode === 'depot');
  if ((!home && (guide || ride || goBack)) || (home && !ride && guide)) {
    const d = home ? v : goBack ? v.hook || v : { x: 0, z: l.tower ? 12 : 8 };
    const a = Math.atan2(d.x - p.x, p.z - d.z) - (ride ? v.yaw : yaw);
    contents(
      'direction',
      '<i style="transform:rotate(' +
        a.toFixed(2) +
        'rad)">↑</i>' +
        (home || goBack ? 'Trenó' : 'Destino') +
        ' · ' +
        Math.round(dist(d, p)) +
        ' m',
    );
  } else contents('direction', '');
}
export function mechanism(l, s, p) {
  const k = p.puzzle;
  if (!$('machine').childElementCount)
    $('machine').innerHTML = '<div class="pin"><b></b><i></i></div>'.repeat(3);
  txt('pinLabel', 'Trava ' + (k.pin + 1) + ' de 3');
  $('machine').classList.toggle('shake', s.time - k.mistake < 0.42);
  [...$('machine').children].forEach((node, i) => {
    const goal = pinGoal(l.seed, i),
      pos = i === k.pin ? pinPosition(s.time - k.began, k.pin) : i < k.pin ? goal : 0.09;
    node.style.setProperty('--goal', 100 * goal + '%');
    node.style.setProperty('--level', 100 * pos + '%');
    node.className =
      'pin' + (i === k.pin ? ' current' : '') + (Math.abs(goal - pos) < 0.133 ? ' hit' : '');
  });
}
