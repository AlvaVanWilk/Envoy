// Talentbaum: the cards that lie over the map. The card of a sport, and the
// card of a talent: what it is, its Schranke in numbers, the sessions written
// down so far, and the form to write down the next one.

import { h, icon } from './dom.js';
import { STATS } from '../config.js';
import { STAT_ICONS, UI_ICONS } from './icons.js';
import { shield } from './shield.js';
import { sportIcon } from './sporticons.js';
import { KINDS } from '../talents/tree.js';
import { gateText, sessionText, fieldsOf, meets, nearness, FELDER, skalaOf } from '../talents/schranke.js';

const statName = (id) => STATS.find((s) => s.id === id).name;
const WORDS = { 2: 'zwei', 3: 'drei', 4: 'vier', 5: 'fünf' };
const germanDate = (key) => { const [y, m, d] = key.split('-').map(Number); return `${d}.${m}.${y}`; };
const shortDate = (key) => { const [, m, d] = key.split('-').map(Number); return `${d}.${m}.`; };

const closeButton = (onClose) => h('button', { class: 'icon-btn tt-card-close', 'aria-label': 'Schließen', onclick: onClose }, icon(UI_ICONS.close));
const statChips = (ids) => h('div', { class: 'tt-card-stats' }, ids.map((id) => h('span', { class: 'tt-stat', 'data-stat': id }, icon(STAT_ICONS[id]), statName(id))));

// Small lights: the sessions that count so far, of those it asks for.
export function pips(done, needed) {
  return h('span', { class: 'tm-pips', 'aria-label': `${done} von ${needed}` },
    Array.from({ length: needed }, (_, i) => h('span', { class: i < done ? 'on' : '' })));
}

// How one trains towards a Schranke, by what it measures.
function tipFor(node, rule) {
  if (rule.mal === 1) return 'Ein Test: ausgeruht und gut aufgewärmt, höchstens einmal die Woche. Dazwischen wird darunter trainiert.';
  if (node.art === 'technik' || node.koennen) return 'Kurz und oft: 10 bis 15 Minuten, drei- bis fünfmal die Woche, solange du frisch bist.';
  const tips = {
    kraft: 'Zwei bis drei Einheiten die Woche, dazwischen ein Tag Pause. Bleib eine oder zwei Wiederholungen unter dem, was ginge, und steigere, wenn alle Sätze sauber stehen.',
    ausdauer: 'Drei Einheiten die Woche, zwei davon ruhig. Steigere Umfang oder Tempo, nicht beides zugleich, und den Umfang um höchstens ein Zehntel je Woche.',
    beweglichkeit: 'Fast täglich, drei Durchgänge von 30 bis 60 Sekunden, warm und ohne Wippen.',
    gelassenheit: 'Täglich zur gleichen Zeit, lieber kurz und regelmäßig als selten und lang.',
  };
  return tips[node.werte[0]];
}

// map: from talentMap(). sport: a sport of its scene.
export function sportCard(sport, map, { onClose }) {
  const { tree } = sport;
  const count = (state) => sport.nodes.filter((item) => map.stateOf(item.id) === state).length;
  const done = count('fertig');
  const faded = count('verblasst');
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
    done + faded > 0 ? h('p', { class: 'tm-done-line' }, `${done} von ${tree.nodes.length} geschafft${faded > 0 ? `, ${faded} verblasst` : ''}`) : null,
    h('div', { class: 'tt-links' }, h('p', { class: 'label' }, 'Wächst aus'), statChips(tree.sport.wurzeln)),
    others.length === 0 ? null : h('div', { class: 'tt-links' },
      h('p', { class: 'label' }, 'Trifft sich mit'),
      h('div', { class: 'tt-link-row' }, others.map((other) => h('button', { class: 'tt-link tt-jump', onclick: () => map.flyToSport(other) }, icon(sportIcon(other.id)), other.tree.sport.name)))));
}

// --- writing down a session ------------------------------------------------------

// What one tap on plus or minus changes, by the size of what is asked for.
function stepOf(key, want) {
  if (key === 'sek') return want < 20 ? 1 : 5;
  if (key === 'min') return want < 10 ? 0.5 : want >= 60 ? 5 : 1;
  if (key === 'km') return want < 3 ? 0.1 : 0.5;
  if (key === 'm') return want <= 50 ? 1 : want <= 400 ? 25 : 100;
  if (key === 'kg') return want < 20 ? 0.5 : want < 60 ? 1 : 2.5;
  if (key === 'lk') return 0.5;
  return FELDER[key].schritt || 1;
}
const read = (input) => {
  const n = parseFloat(String(input.value).replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? n : 0;
};
const show = (n) => String(Math.round(n * 100) / 100).replace('.', ',');

// A number with a button on either side.
function stepper(label, value, step, onChange, most = null) {
  const input = h('input', { class: 'tm-number', type: 'text', inputmode: 'decimal', value: show(value), 'aria-label': label });
  const move = (dir) => {
    const next = Math.max(0, Math.round((read(input) + dir * step) * 100) / 100);
    input.value = show(most !== null ? Math.min(most, next) : next);
    onChange();
  };
  input.addEventListener('input', onChange);
  input.addEventListener('focus', () => input.select());
  return {
    el: h('label', { class: 'tm-field' },
      h('span', { class: 'tm-field-name' }, label),
      h('span', { class: 'tm-stepper' },
        h('button', { type: 'button', class: 'tm-step', 'aria-label': `${label} weniger`, onclick: () => move(-1) }, '−'),
        input,
        h('button', { type: 'button', class: 'tm-step', 'aria-label': `${label} mehr`, onclick: () => move(1) }, '+'))),
    value: () => (most !== null ? Math.min(most, read(input)) : read(input)),
  };
}

// A time: hours, minutes and seconds as far as the Schranke needs them.
function timeField(seconds, want, onChange) {
  const parts = want >= 3600 ? [['Std', 3600], ['Min', 60], ['Sek', 1]] : want >= 60 ? [['Min', 60], ['Sek', 1]] : [['Sek', 1]];
  let rest = Math.round(seconds);
  const inputs = parts.map(([name, size]) => {
    const value = Math.floor(rest / size);
    rest -= value * size;
    const input = h('input', { class: 'tm-number tm-time', type: 'text', inputmode: 'numeric', value: String(value), 'aria-label': name });
    input.addEventListener('input', onChange);
    input.addEventListener('focus', () => input.select());
    return { name, size, input };
  });
  return {
    el: h('label', { class: 'tm-field' },
      h('span', { class: 'tm-field-name' }, 'Zeit'),
      h('span', { class: 'tm-times' }, inputs.map(({ name, input }) => h('span', { class: 'tm-time-part' }, input, h('span', { class: 'tm-time-unit' }, name))))),
    value: () => inputs.reduce((sum, { size, input }) => sum + read(input) * size, 0),
  };
}

// The form for a session: one number for each the Schranke asks for, set to
// what was done last time (or to the Schranke itself).
function sessionForm(node, info, onSave) {
  const gate = node.schranke;
  const last = info.einheiten[info.einheiten.length - 1];
  const from = { ...gate, ...(last ? last.wert : {}) };
  const state = h('p', { class: 'tm-form-state' });
  const save = h('button', { type: 'button', class: 'btn primary' }, 'Einheit eintragen');
  const fields = {};
  const value = () => Object.fromEntries(fieldsOf(gate).map((key) => [key, fields[key].value()]));
  const update = () => {
    const wert = value();
    const there = meets(gate, wert);
    state.textContent = there ? 'Das erreicht die Schranke.' : `Das sind ${Math.round(nearness(gate, wert) * 100)} % der Schranke.`;
    state.classList.toggle('is-there', there);
  };
  for (const key of fieldsOf(gate)) {
    if (key === 'grad') {
      const select = h('select', { class: 'tm-select', 'aria-label': 'Grad', onchange: update },
        skalaOf(gate.grad).map((grad) => h('option', { value: grad, selected: grad === from.grad }, grad)));
      fields.grad = { el: h('label', { class: 'tm-field' }, h('span', { class: 'tm-field-name' }, 'Grad'), select), value: () => select.value };
    } else if (key === 'zeit') fields.zeit = timeField(from.zeit, gate.zeit, update);
    else fields[key] = stepper(key === 'treffer' ? `Gelungen von ${gate.von}` : FELDER[key].name, from[key], stepOf(key, gate[key]), update, key === 'treffer' ? gate.von : null);
  }
  save.addEventListener('click', () => onSave(value()));
  update();
  return h('div', { class: 'tm-form' },
    h('div', { class: 'tm-fields' }, fieldsOf(gate).map((key) => fields[key].el)),
    state,
    save);
}

// The last sessions as bars: how near each came to the Schranke.
function chart(node, info) {
  const units = info.einheiten.slice(-12);
  if (units.length === 0) return null;
  return h('div', { class: 'tm-history' },
    h('p', { class: 'label' }, 'Bisher'),
    h('div', { class: 'tm-chart', role: 'img', 'aria-label': `${units.length} Einheiten, ${units.filter((u) => u.ok).length} davon an der Schranke` },
      units.map((unit) => h('span', { class: unit.ok ? 'is-there' : '', style: { height: `${Math.max(8, Math.round(nearness(node.schranke, unit.wert) * 100))}%` } }))),
    h('ul', { class: 'tm-units' }, units.slice(-3).reverse().map((unit) => h('li', { class: unit.ok ? 'is-there' : '' },
      h('span', { class: 'tm-unit-day' }, shortDate(unit.d)),
      h('span', {}, sessionText(node.schranke, unit.wert)),
      unit.ok ? h('span', { class: 'tm-unit-ok' }, 'Schranke') : null))));
}

// item: a talent of the scene. game: to write down what was done.
export function talentCard(item, map, game, { onClose }) {
  const { node } = item;
  const sport = map.scene.byId.get(item.sport);
  const zweig = sport.tree.zweige.find((z) => z.id === node.zweig);
  const info = map.infoOf(item.id);
  const { state, rule } = info;
  const today = map.today();
  const last = info.einheiten[info.einheiten.length - 1];
  const loggedToday = last && last.d === today;
  const elsewhere = map.scene.places.get(item.id).filter((other) => other !== item);
  const jump = (other) => map.pick(sport.byId.get(other.id));
  const links = (title, list) => (list.length === 0 ? null : h('div', { class: 'tt-links' },
    h('p', { class: 'label' }, title),
    h('div', { class: 'tt-link-row' }, list.map((other) => h('button', {
      class: `tt-link ${map.stateOf(other.id) === 'fertig' ? 'is-done' : ''}`, 'data-stat': other.werte[0], onclick: () => jump(other),
    }, other.name)))));
  const log = (wert) => game.talent(item.id, 'einheit', { wert, ok: meets(node.schranke, wert), mal: rule.mal, abstand: rule.abstand });
  const form = () => (loggedToday
    ? h('div', { class: 'tm-today' },
      h('p', { class: `tm-work-state ${last.ok ? 'is-there' : ''}` }, `Heute: ${sessionText(node.schranke, last.wert)}`),
      h('p', { class: 'tm-work-note' }, last.ok ? 'Das erreicht die Schranke.' : `Das sind ${Math.round(nearness(node.schranke, last.wert) * 100)} % der Schranke.`),
      h('button', { class: 'btn text small', onclick: () => game.talent(item.id, 'zurueck') }, 'Zurücknehmen'))
    : sessionForm(node, info, log));

  let work;
  if (state === 'fertig') {
    work = h('div', { class: 'tm-work is-done' },
      h('p', { class: 'tm-work-state' }, `Geschafft am ${germanDate(info.fertig)}.`),
      h('p', { class: 'tm-work-note' }, info.tip
        ? `Hält bis ${germanDate(info.haltBis)}. Eine Einheit an der Schranke hält es frisch.`
        : `Hält bis ${germanDate(info.haltBis)}: Was darauf aufbaut, hält es mit.`),
      form());
  } else if (state === 'verblasst') {
    work = h('div', { class: 'tm-work is-faded' },
      h('p', { class: 'tm-work-state' }, `Verblasst seit ${germanDate(info.haltBis)}.`),
      h('p', { class: 'tm-work-note' }, 'Eine Einheit, die die Schranke erreicht, bringt es zurück, und alles darunter mit.'),
      form());
  } else if (state === 'arbeit') {
    work = h('div', { class: 'tm-work' },
      form(),
      h('button', { class: 'btn text small', onclick: () => game.talent(item.id, 'ruhe') }, 'Ruhen lassen'));
  } else if (state === 'offen') {
    work = h('div', { class: 'tm-work' },
      h('button', { class: 'btn primary', onclick: () => game.talent(item.id, 'arbeit') }, 'Daran arbeiten'));
  } else {
    work = h('div', { class: 'tm-work is-closed' }, links('Erst', map.missing(item.id, item.sport).slice(0, 5)));
  }

  const weeks = Math.round(rule.halt / 7);
  return h('div', { class: 'tt-card-inner', 'data-art': node.art, 'data-state': state },
    closeButton(onClose),
    h('p', { class: 'eyebrow' }, `${KINDS[node.art]} · ${zweig.name}`),
    h('h2', { class: 'tt-card-title' }, node.name),
    statChips(node.werte),
    h('p', { class: 'tt-card-text' }, node.text),
    node.hier ? h('p', { class: 'tt-card-text' }, node.hier) : null,
    h('div', { class: 'tt-card-mark' },
      h('p', { class: 'label' }, 'Schranke', rule.mal > 1 && !info.fertig ? pips(info.treffer, rule.mal) : null),
      h('p', { class: 'tm-gate' }, gateText(node.schranke, node.zusatz)),
      h('p', { class: 'tm-rule' }, rule.mal > 1
        ? `Geschafft nach ${WORDS[rule.mal] || rule.mal} Einheiten an der Schranke, höchstens ${rule.abstand} Tage auseinander. Erreichst du sie gleich bei der ersten, zählt das sofort. `
        : 'Ein Test: einmal erreicht, ist es geschafft. ',
      `Hält ${weeks} Wochen ohne Training.`)),
    node.tageswerk ? h('p', { class: 'tt-card-daily' }, `Aus dem Tageswerk: ${node.tageswerk}`) : null,
    work,
    chart(node, info),
    state === 'zu' ? null : h('p', { class: 'tm-tip' }, h('span', { class: 'label' }, 'Training'), tipFor(node, rule)),
    state === 'zu' ? null : links('Baut auf', node.nach.map((id) => sport.tree.byId.get(id))),
    links('Führt zu', node.next),
    elsewhere.length === 0 ? null : h('div', { class: 'tt-links' },
      h('p', { class: 'label' }, 'Auch in'),
      h('div', { class: 'tt-link-row' }, elsewhere.map((other) => h('button', {
        class: 'tt-link tt-jump', onclick: () => map.pick(other),
      }, icon(sportIcon(other.sport)), map.scene.byId.get(other.sport).tree.sport.name)))));
}
