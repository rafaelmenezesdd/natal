import { address } from './city.js';
const $ = (id) => document.getElementById(id);
export const powers = [
  ['Canção de ninar', 'Lullaby'],
  ['Toque de duende', 'Elf touch'],
  ['Disparada', 'Dash'],
  ['Camuflagem', 'Camouflage'],
];
export const messages = {
  unlocked: ['Porta destrancada para todos!', 'Door unlocked for everyone!'],
  refill: ['Gazua recarregada no trenó', 'Magic pick recharged'],
  treeDone: ['Na árvore! Agora vá à porta azul.', 'Tree done! Go to the blue door.'],
  stuck: ['Ho, ho… socorro!', 'Ho, ho… help!'],
  pop: ['PLOFT!', 'POP!'],
  skill: ['Habilidade ativada', 'Ability active'],
  rescue: ['Duende a caminho!', 'Elf on the way!'],
};
export function routeName(r, h, names, en) {
  return r.kind === 'chimney'
    ? en
      ? h.narrow
        ? 'Narrow chimney'
        : 'Wide chimney'
      : h.narrow
        ? 'Chaminé estreita'
        : 'Chaminé larga'
    : names[r.kind];
}
export function nightHud(g, en) {
  const say = (pt, eng) => (en ? eng : pt);
  const t = g.task,
    p = g.puzzle,
    r = g.rescue,
    a = g.signal,
    roof = g.roof;
  const help = g.canHelp,
    inside = g.inside;
  const hide = !!(p || g.flight || g.done);
  $('kit').hidden = hide;
  $('power').textContent =
    'H · ' +
    (help
      ? say('Subir e resgatar', 'Climb to help')
      : roof
        ? say('Chamar duende', 'Call elf')
        : powers[g.actorId][+en] + (g.cooldown ? ' ' + Math.ceil(g.cooldown) + 's' : ''));
  $('power').hidden =
    !!roof &&
    (roof.kind === 'helper' || r.bot || r.helper !== null || roof.pop || (g.team && roof.t < 12));
  $('power').disabled =
    !help &&
    !roof &&
    (g.cooldown > 0 ||
      (g.actorId === 1 && !g.lockTarget) ||
      (g.actorId === 2 ? inside : !inside && g.actorId !== 1) ||
      g.lobby);
  $('tool').disabled = !g.lockTarget || !g.charges;
  $('tool').hidden = inside || !!roof;
  $('tool').classList.toggle('lit', !!g.lockTarget && g.charges > 0);
  $('tool').textContent = g.charges
    ? say('L · Gazua ×1', 'L · Pick ×1')
    : say('Recarga no trenó', 'Refill at sleigh');
  $('scout').hidden = !g.team || inside || !!g.held || hide || !!roof || g.delivered === g.count;
  $('scout').textContent =
    g.assist >= 0
      ? say('T · Trocar endereço', 'T · Next address')
      : say('T · Ajudar em uma casa', 'T · Scout a house');
  $('bolt').hidden = hide || !g.canUnlatch;
  $('bolt').textContent = say('U · Abrir para a equipe', 'U · Unlock for team');
  $('puzzle').hidden = !p;
  if (p) {
    $('puzzle').querySelector('h2').textContent = say('Gazua mágica', 'Magic pick');
    $('puzzle').querySelector('p').textContent = p.miss
      ? say('Ops! Comece de novo.', 'Oops! Try again.')
      : say('Repita a sequência com 1, 2 e 3.', 'Repeat the pattern with 1, 2 and 3.');
    $('cancel-lock').textContent = say('Esc · Guardar', 'Esc · Cancel');
    [...$('pattern').children].forEach((el, i) => {
      el.dataset.shape = p.pattern[i];
      el.setAttribute('aria-label', ['Estrela', 'Coração', 'Losango'][p.pattern[i]]);
      el.className = i < p.step ? 'lit' : i === p.step ? 'next' : '';
    });
  }
  const h = $('handle'),
    w = $('watch');
  h.hidden = !(g.push || (roof && !roof.pop && (r.bot || r.helper !== null)) || g.exposure > 0);
  w.hidden = true;
  if (!h.hidden) {
    const value = g.push?.amount ?? (roof ? r.pull : g.exposure);
    h.querySelector('i').style.transform = 'scaleX(' + Math.min(1, value) + ')';
    h.classList.toggle('danger', !!g.exposure);
    h.firstElementChild.textContent =
      g.exposure > 0
        ? say('Estão te vendo!', 'Spotted!')
        : roof
          ? say('Puxando o Noel', 'Pulling Santa')
          : say('Segure E  •  C suave  •  Shift com força', 'Hold E  •  C gently  •  Shift force');
  }
  let hint = '',
    objective = '';
  if (t.locked)
    hint = g.charges
      ? say('L · Usar gazua mágica', 'L · Use magic pick')
      : say('Trancada · Tente outro acesso', 'Locked · Try another entrance');
  if (g.needsPush)
    hint =
      say('Segure E · ', 'Hold E · ') +
      (t.kind === 'bedDoor'
        ? say('Quarto das crianças', 'Children’s room')
        : t.kind === 'returnRoom'
          ? say('Voltar à sala', 'Living room')
          : t.kind === 'down'
            ? say('Descer', 'Downstairs')
            : t.kind === 'leave'
              ? say('Sair', 'Exit')
              : say('Empurrar a porta', 'Push door'));
  if (!inside && t.kind === 'enter' && t.method === 'chimney' && t.ready)
    hint = t.home.narrow
      ? say('E · Tentar a chaminé estreita', 'E · Try narrow chimney')
      : say('E · Chaminé larga', 'E · Wide chimney');
  if (t.kind === 'assist')
    objective = say(
      'T para guiar a equipe · R recupera caixas soltas',
      'T to scout · R to recall loose boxes',
    );
  if (!inside && g.goalHome && !g.held)
    objective = say('Apoio em ', 'Scout ') + address(g.goalHome, g.goalHome.unit, en);
  if (g.rightRoom && !g.cellar) {
    objective = g.bedroom
      ? say('Deixe o presente aos pés da cama', 'Leave the gift at the foot of the bed')
      : g.held.treeDone
        ? say('Abra a porta azul para o quarto', 'Open the blue bedroom door')
        : say('Coloque o primeiro presente na árvore', 'Place the first gift by the tree');
    if (t.kind === 'deliver' && t.ready) hint = say('E · Deixar presente', 'E · Leave gift');
  }
  if (!g.inside && !g.roof && !g.flight && g.goalHome && g.held?.treeDone)
    objective = (en ? 'Bedroom · ' : 'Quarto · ') + address(g.goalHome, g.goalHome.unit, en);
  if (g.bedroom && !g.held)
    objective = say('Saia do quarto pela porta vermelha', 'Leave via the red door');
  if (g.bedroom) $('here').textContent += say(' · Quarto', ' · Bedroom');
  if (g.canUnlatch && !hint) hint = $('bolt').textContent;
  if (inside && !g.lobby) {
    $('quiet').textContent = g.disguised
      ? say('Fique imóvel. Você parece um enfeite!', 'Stay still. You look like a decoration!')
      : a.calm
        ? say('Canção de ninar · ', 'Lullaby · ') + Math.ceil(a.calm) + 's'
        : say('C para agachar. Evite o campo de visão.', 'C to crouch. Avoid the field of view.');
    if (a.awake || a.child) {
      w.hidden = false;
      w.textContent =
        g.bedroom && a.child
          ? say('“É o Papai Noel?”', '“Is that Santa?”')
          : a.awake < 3.1
            ? say('“Tem alguém aí?”', '“Who’s there?”')
            : say('Morador investigando', 'Resident searching');
    }
  }
  if (g.roofAlarm && !g.flight && !roof) {
    w.hidden = false;
    w.textContent = say('Noel entalou! ', 'Santa is stuck! ') + address(g.rescueHouse);
    if (help) hint = say('H · Subir no telhado', 'H · Climb up to help');
    else w.textContent += say(' · Vá à porta da frente', ' · Go to the front door');
  }
  if (roof) {
    objective =
      roof.kind === 'helper'
        ? say('Tire o Noel da chaminé', 'Pull Santa out')
        : say('O Noel ficou entalado!', 'Santa is stuck!');
    hint = roof.pop
      ? say('Lá vai ele!', 'There he goes!')
      : roof.kind === 'helper'
        ? say('Segure E · Puxar', 'Hold E · Pull')
        : r.helper !== null || r.bot
          ? say('Força!', 'Pull!')
          : g.team && roof.t < 12
            ? say('Chame um amigo à porta da casa', 'Ask a friend to come to the front door')
            : say('H · Chamar duende de resgate', 'H · Call a rescue elf');
  }
  if (g.canHelp === false && g.roofAlarm && inside === false && g.rescue.helper !== null)
    w.hidden = true;
  if (objective) $('objective').textContent = objective;
  if (hint) $('hint').textContent = hint;
  if ((!h.hidden && !roof) || hide) $('hint').textContent = '';
}
