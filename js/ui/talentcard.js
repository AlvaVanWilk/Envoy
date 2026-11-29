// Talentbaum: the cards that lie over the map. The card of a sport (picked
// from afar) and the card of a talent: what it is, what it asks for, and the
// buttons to work on it.

import { h, icon } from './dom.js';
import { STATS } from '../config.js';
import { STAT_ICONS, UI_ICONS } from './icons.js';
import { shield } from './shield.js';
import { sportIcon } from './sporticons.js';
import { KINDS } from '../talents/tree.js';
import { daysNeeded } from '../talents/progress.js';
import { dayKey } from '../days.js';

const statName = (id) => STATS.find((s) => s.id === id).name;
const WORDS = { 2: 'zwei', 3: 'drei', 4: 'vier', 5: 'fünf' };
const germanDate = (key) => { const [y, m, d] = key.split('-').map(Number); return `${d}.${m}.${y}`; };

const closeButton = (onClose) => h('button', { class: 'icon-btn tt-card-close', 'aria-label': 'Schließen', onclick: onClose }, icon(UI_ICONS.close));
const statChips = (ids) => h('div', { class: 'tt-card-stats' }, ids.map((id) => h('span', { class: 'tt-stat', 'data-stat': id }, icon(STAT_ICONS[id]), statName(id))));

// Small lights: the days on which it worked, of the days it asks for.
export function pips(done, needed) {
  return h('span', { class: 'tm-pips', 'aria-label': `${done} von ${needed}` },
    Array.from({ length: needed }, (_, i) => h('span', { class: i < done ? 'on' : '' })));
}

// map: from talentMap(). sport: a sport of its scene.
export function sportCard(sport, map, { onClose }) {
  const { tree } = sport;
  const done = sport.nodes.filter((item) => map.stateOf(item.id) === 'fertig').length;
  const counts = new Map();
  for (const item of sport.nodes) {
    for (const other of map.scene.places.get(item.id)) if (other.sport !== sport.id) counts.set(other.sport, (counts.get(other.sport) || 0) + 1);
  }
  const others = [...counts].sort((a, b) => b[1] - a[1]).map(([id]) => map.scene.byId.get(id));
  return h('div', { class: 'tt-card-inner' },
    closeButton(onClose),
    h('div', { class: 'tc-card-head' },
      shield(sportIcon(sport.id)),
      h('div', {},
        h('p', { class: 'eyebrow' }, `${tree.nodes.length} Talente · ${tree.zweige.length} Zweige`),
        h('h2', { class: 'tt-card-title' }, tree.sport.name))),
    h('p', { class: 'tt-card-text' }, tree.sport.motto),
    done > 0 ? h('p', { class: 'tm-done-line' }, `${done} von ${tree.nodes.length} geschafft`) : null,
    h('div', { class: 'tt-links' }, h('p', { class: 'label' }, 'Wächst aus'), statChips(tree.sport.wurzeln)),
    others.length === 0 ? null : h('div', { class: 'tt-links' },
      h('p', { class: 'label' }, 'Trifft sich mit'),
      h('div', { class: 'tt-link-row' }, others.map((other) => h('button', { class: 'tt-link tt-jump', onclick: () => map.pickSport(other) }, icon(sportIcon(other.id)), other.tree.sport.name)))),
    h('button', { class: 'btn primary tc-open', onclick: () => map.flyToSport(sport) }, 'Hineinsehen'));
}

// item: a talent of the scene. game: to write down what was done.
export function talentCard(item, map, game, { onClose }) {
  const { node } = item;
  const sport = map.scene.byId.get(item.sport);
  const zweig = sport.tree.zweige.find((z) => z.id === node.zweig);
  const state = map.stateOf(item.id);
  const entry = map.entryOf(item.id);
  const needed = daysNeeded(node);
  const days = entry ? entry.tage.length : 0;
  const today = dayKey();
  const elsewhere = map.scene.places.get(item.id).filter((other) => other !== item);
  const jump = (other) => map.pick(sport.byId.get(other.id));
  const links = (title, list) => (list.length === 0 ? null : h('div', { class: 'tt-links' },
    h('p', { class: 'label' }, title),
    h('div', { class: 'tt-link-row' }, list.map((other) => h('button', {
      class: `tt-link ${map.stateOf(other.id) === 'fertig' ? 'is-done' : ''}`, 'data-stat': other.werte[0], onclick: () => jump(other),
    }, other.name)))));

  let work;
  if (state === 'fertig') {
    work = h('div', { class: 'tm-work is-done' },
      h('p', { class: 'tm-work-state' }, `Geschafft am ${germanDate(entry.fertig)}.`),
      h('button', { class: 'btn text small', onclick: () => game.talent(item.id, 'zurueck') }, 'Zurücknehmen'));
  } else if (state === 'arbeit') {
    const doneToday = entry.tage.includes(today);
    work = h('div', { class: 'tm-work' },
      doneToday
        ? h('p', { class: 'tm-work-state' }, 'Heute gelungen.')
        : h('button', { class: 'btn primary', onclick: () => game.talent(item.id, 'gelungen', needed) }, 'Heute gelungen'),
      h('div', { class: 'button-row' },
        doneToday ? h('button', { class: 'btn text small', onclick: () => game.talent(item.id, 'zurueck') }, 'Zurücknehmen') : null,
        h('button', { class: 'btn text small', onclick: () => game.talent(item.id, 'ruhe') }, 'Ruhen lassen')));
  } else if (state === 'offen') {
    work = h('div', { class: 'tm-work' },
      h('button', { class: 'btn primary', onclick: () => game.talent(item.id, 'arbeit') }, 'Daran arbeiten'));
  } else {
    const missing = node.nach.map((id) => sport.tree.byId.get(id)).filter((before) => map.stateOf(before.id) !== 'fertig');
    work = h('div', { class: 'tm-work is-closed' }, links('Erst', missing));
  }

  return h('div', { class: 'tt-card-inner', 'data-art': node.art },
    closeButton(onClose),
    h('p', { class: 'eyebrow' }, `${KINDS[node.art]} · ${zweig.name}`),
    h('h2', { class: 'tt-card-title' }, node.name),
    statChips(node.werte),
    h('p', { class: 'tt-card-text' }, node.text),
    node.hier ? h('p', { class: 'tt-card-text' }, node.hier) : null,
    h('div', { class: 'tt-card-mark' },
      h('p', { class: 'label' }, 'Aufgabe', needed > 1 ? pips(days, needed) : null),
      h('p', {}, needed > 1 ? `An ${WORDS[needed] || needed} Tagen: ` : 'Einmal: ', node.merkmal)),
    node.tageswerk ? h('p', { class: 'tt-card-daily' }, `Aus dem Tageswerk: ${node.tageswerk}`) : null,
    work,
    state === 'zu' ? null : links('Baut auf', node.nach.map((id) => sport.tree.byId.get(id))),
    links('Führt zu', node.next),
    elsewhere.length === 0 ? null : h('div', { class: 'tt-links' },
      h('p', { class: 'label' }, 'Auch in'),
      h('div', { class: 'tt-link-row' }, elsewhere.map((other) => h('button', {
        class: 'tt-link tt-jump', onclick: () => map.pick(other),
      }, icon(sportIcon(other.sport)), map.scene.byId.get(other.sport).tree.sport.name)))));
}
