// Talentbaum: what stands beside the map (or, on a phone, lies over its lower
// part). The card of a talent with its ranks, and what is said about a sport
// and about the crown while no talent is picked.

import { h, icon } from './dom.js';
import { STATS } from '../config.js';
import { STAT_ICONS, UI_ICONS } from './icons.js';
import { shield } from './shield.js';
import { sportIcon } from './sporticons.js';
import { sectionTitle } from './parts.js';
import { plainName, STUFEN } from '../talents/tree.js';
import { conditionText } from '../talents/bedingung.js';

const HOLD_MS = 700;
const KIND = { meister: 'Meisterstück', pruefung: 'Prüfung' };
const statName = (id) => STATS.find((s) => s.id === id).name;
const closeButton = (onClose) => h('button', { class: 'icon-btn tt-card-close', 'aria-label': 'Schließen', onclick: onClose }, icon(UI_ICONS.close));
const statChip = (id) => h('span', { class: 'tt-stat', 'data-stat': id }, icon(STAT_ICONS[id]), statName(id));

// Small lights: the ranks of a talent, the ones taken lit.
export function pips(done, of) {
  return h('span', { class: 'tm-pips', 'aria-label': `Etappe ${done} von ${of}` },
    Array.from({ length: of }, (_, i) => h('span', { class: i < done ? 'on' : '' })));
}

// A button that wants to be held: a rank is not taken by a slip of the finger.
function holdButton(label, onDone) {
  const btn = h('button', { class: 'btn primary tm-hold', type: 'button', style: { '--hold': `${HOLD_MS}ms` } },
    h('span', { class: 'tm-hold-fill' }),
    h('span', { class: 'tm-hold-text' }, label),
    h('span', { class: 'tm-hold-hint' }, 'gedrückt halten'));
  let timer = 0;
  const stop = () => { clearTimeout(timer); timer = 0; btn.classList.remove('is-holding'); };
  const begin = (e) => {
    if (timer) return;
    e.preventDefault();
    btn.classList.add('is-holding');
    timer = setTimeout(() => { stop(); onDone(); }, HOLD_MS);
  };
  btn.addEventListener('pointerdown', begin);
  for (const type of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) btn.addEventListener(type, stop);
  btn.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) begin(e); });
  btn.addEventListener('keyup', stop);
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
  return btn;
}

// item: a talent of the map's scene. map: from talentMap().
// The card says first what is to be done next, then shows all ranks.
export function talentCard(item, map, game, { onClose }) {
  const { node } = item;
  const sport = map.scene.byId.get(item.sport);
  const info = map.infoOf(item.id);
  const max = node.raenge.length;
  const done = info.rang >= max;
  const missing = map.missing(item.id, item.sport);
  const elsewhere = map.scene.places.get(item.id).filter((other) => other.sport !== item.sport && other.node.stufe < map.shownOf(other.sport).tiers);

  let step = null;
  if (done) step = h('p', { class: 'tm-mastered' }, 'Gemeistert.');
  else if (info.kann) {
    const next = node.raenge[info.rang];
    step = h('div', { class: 'tm-step' },
      h('p', { class: 'label' }, max === 1 ? 'Zu schaffen' : `Etappe ${info.rang + 1}`, next.name ? ` · ${next.name}` : ''),
      h('p', { class: 'tm-step-what' }, conditionText(next.bedingung, next.zusatz)),
      holdButton('Geschafft', () => game.talent(item.id, 'rang', { rang: info.rang + 1 })));
  } else if (missing.length > 0) {
    step = h('div', { class: 'tt-links' },
      h('p', { class: 'label' }, 'Baut auf'),
      h('div', { class: 'tt-link-row' }, missing.map((need) => {
        const other = sport.byId.get(need.node.id);
        const partly = need.rang < need.node.raenge.length;
        return h('button', { class: 'tt-link', 'data-stat': need.node.wert, onclick: () => map.pick(other) },
          plainName(need.node.name), partly ? h('span', { class: 'tt-link-rank' }, `Etappe ${need.rang}`) : null);
      })));
  }

  const ranks = max > 1 || !info.kann ? h('ol', { class: 'tm-ranks' }, node.raenge.map((rank, i) => {
    const state = i < info.rang ? 'is-done' : i === info.rang && info.kann ? 'is-next' : '';
    return h('li', { class: `tm-rank ${state}` },
      h('i', {}),
      h('span', { class: 'tm-rank-name' }, rank.name || `Etappe ${i + 1}`),
      h('span', { class: 'tm-rank-what' }, conditionText(rank.bedingung, rank.zusatz)));
  })) : null;

  return h('div', { class: 'tt-card-inner', 'data-state': info.state },
    closeButton(onClose),
    h('p', { class: 'eyebrow' }, plainName(sport.tree.sport.name), ' · ', node.art === 'pruefung' ? `Prüfung der ${STUFEN[node.stufe]}` : STUFEN[node.stufe], max > 1 ? ` · Etappe ${info.rang} von ${max}` : ''),
    h('h2', { class: 'tt-card-title' }, plainName(node.name)),
    h('div', { class: 'tt-card-stats' }, statChip(node.wert), KIND[node.art] ? h('span', { class: 'tm-kind' }, KIND[node.art]) : null),
    node.art === 'pruefung' && !done ? h('p', { class: 'tm-how' }, `Alles darunter kommt hier zusammen. Geschafft öffnet sich die ${STUFEN[node.stufe + 1]}.`) : null,
    node.text ? h('p', { class: 'tt-card-text' }, node.text) : null,
    step,
    ranks,
    h('div', { class: 'tm-actions' },
      done ? null : h('button', { class: 'btn text small', onclick: () => game.talent(item.id, 'ziel', { an: !info.ziel }) }, info.ziel ? 'Kein Ziel mehr' : 'Als Ziel merken'),
      info.rang > 0 ? h('button', { class: 'btn text small', onclick: () => game.talent(item.id, 'rang', { rang: info.rang - 1 }) }, 'Etappe zurücknehmen') : null),
    elsewhere.length > 0 ? h('div', { class: 'tt-links' },
      h('p', { class: 'label' }, 'Auch in'),
      h('div', { class: 'tt-link-row' }, elsewhere.map((other) => h('button', { class: 'tt-link tt-jump', onclick: () => map.pick(other) },
        icon(sportIcon(other.sport)), plainName(map.scene.byId.get(other.sport).tree.sport.name))))) : null);
}

const goalRow = (item, map) => {
  const info = map.infoOf(item.id);
  return h('button', { class: 'tm-row', onclick: () => map.pick(item) },
    icon(sportIcon(item.sport)),
    h('span', { class: 'tm-row-name' }, plainName(item.node.name)),
    pips(info.rang, info.max));
};
const goalsOf = (map, sports) => sports.flatMap((sport) => sport.nodes.filter((item) => map.infoOf(item.id).ziel
  // (a shared talent is listed once, in the first sport it stands in)
  && map.scene.places.get(item.id).find((other) => sports.includes(map.scene.byId.get(other.sport))) === item));
const masteredIn = (map, sport) => sport.nodes.filter((item) => map.infoOf(item.id).state === 'gemeistert').length;

// Beside the map while a sport lies in the frame: what it is about, how far one is, one's goals in it.
export function sportPanel(sport, map) {
  const goals = goalsOf(map, [sport]);
  const mastered = masteredIn(map, sport);
  return h('div', { class: 'panel tm-panel' },
    h('div', { class: 'tc-card-head' },
      shield(sportIcon(sport.id)),
      h('div', {},
        h('h2', { class: 'tt-card-title' }, plainName(sport.tree.sport.name)),
        h('p', { class: 'tm-lehre' }, sport.tree.sport.lehre))),
    h('div', { class: 'tt-card-stats' }, sport.tree.sport.werte.map(statChip)),
    h('p', { class: 'tm-count' }, `${STUFEN[map.shownOf(sport.id).tiers - 1]} · ${mastered} von ${sport.nodes.filter((item) => item.node.stufe < map.shownOf(sport.id).tiers).length} gemeistert`),
    goals.length > 0 ? [sectionTitle('Ziele'), h('div', { class: 'tm-rows' }, goals.map((item) => goalRow(item, map)))] : null,
    h('p', { class: 'tm-how' }, 'Ein Talent hat Etappen, jede mit einem Ziel. Was hell umrandet ist, lässt sich angehen. Am Ende jeder Stufe steht eine Prüfung, auf der alles darunter zusammenkommt; geschafft wächst der Ast weiter.'));
}

// Beside the map while the crown is whole: one's goals, and the sports to step into.
export function crownPanel(map) {
  const goals = goalsOf(map, map.scene.sports);
  return [
    goals.length > 0 ? h('div', { class: 'panel tm-panel' }, sectionTitle('Ziele'), h('div', { class: 'tm-rows' }, goals.map((item) => goalRow(item, map)))) : null,
    h('div', { class: 'tc-list' }, map.scene.sports.map((sport) => h('button', {
      class: 'tc-sport-card',
      onclick: () => {
        const box = map.el.getBoundingClientRect();
        if (box.top < 0 || box.bottom > window.innerHeight) map.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        map.open(sport);
      },
    },
    shield(sportIcon(sport.id)),
    h('span', { class: 'tc-sport-name' }, sport.tree.sport.name),
    h('span', { class: 'tc-sport-count' }, STUFEN[map.shownOf(sport.id).tiers - 1])))),
  ];
}
