// Talentbaum: working at the next Etappe of a talent, on its card.
//
//   the goal          what the next Etappe asks for, nothing beyond it
//   Starten           where time counts, a timer leads through it (timer.js)
//   Eintragen         what was done, in the numbers of the goal; when it
//                     reaches the goal, the Etappe is taken
//   what is said      after a try: reached, nearly, more than last time
//   resting           after a try the talent rests a day or two (training.js)
//   warming up        a talent left alone for weeks asks for its last Etappe
//                     once more; falling short sets it to what was really done

import { h, icon } from './dom.js';
import { UI_ICONS } from './icons.js';
import { openTimer } from './timer.js';
import { plainName } from '../talents/tree.js';
import { conditionText, zeitText } from '../talents/bedingung.js';
import { entryFields, share, countsDays, daysCounted, feedback, timerPlan, standsAt, dayPart } from '../talents/training.js';
import { addDays, formatDayLong } from '../days.js';

// What is open on a card while one types (talent id), and what was said after the last try.
let entering = null;
let prefill = null;
const said = new Map();         // talent id -> { text, good, at }
const SAID_MS = 30 * 60 * 1000;

// "1:23" or "1:02:03" → seconds; a plain number is taken as minutes
function readTime(text) {
  const parts = String(text).trim().split(':').map((x) => Number(x.replace(',', '.')));
  if (parts.some((x) => !Number.isFinite(x) || x < 0)) return null;
  if (parts.length === 1) return Math.round(parts[0] * 60);
  return Math.round(parts.reduce((sum, x) => sum * 60 + x, 0));
}
const readNumber = (text) => {
  const n = Number(String(text).trim().replace(',', '.'));
  return text === '' || !Number.isFinite(n) || n < 0 ? null : n;
};
const weekday = (day, today) => (day === addDays(today, 1) ? 'morgen' : formatDayLong(day).split(',')[0]);

// The fields to type into, with what was done last time (or the goal) already in them.
function form(goal, start, onSave, onCancel) {
  const inputs = entryFields(goal).map((field) => {
    const value = start?.[field.key] ?? field.goal;
    let input;
    if (field.scale) {
      input = h('select', { class: 'tm-input' }, field.scale.map((grad) => h('option', { value: grad, selected: grad === value }, grad)));
    } else if (field.key === 'zeit') {
      input = h('input', { class: 'tm-input', type: 'text', inputmode: 'numeric', value: zeitText(value), placeholder: 'mm:ss' });
    } else {
      input = h('input', { class: 'tm-input', type: 'text', inputmode: 'decimal', value: String(value).replace('.', ',') });
    }
    return { field, input };
  });
  const read = () => {
    const wert = {};
    for (const { field, input } of inputs) {
      const value = field.scale ? input.value : field.key === 'zeit' ? readTime(input.value) : readNumber(input.value);
      if (value === null) { input.focus(); return null; }
      wert[field.key] = value;
    }
    return wert;
  };
  const el = h('form', { class: 'tm-form', onsubmit: (e) => { e.preventDefault(); const wert = read(); if (wert) onSave(wert); } },
    h('div', { class: 'tm-fields' }, inputs.map(({ field, input }) => h('label', { class: 'tm-field' }, h('span', {}, field.label), input))),
    h('div', { class: 'tm-form-actions' },
      h('button', { class: 'btn text small', type: 'button', onclick: onCancel }, 'Abbrechen'),
      h('button', { class: 'btn primary', type: 'submit' }, 'Festhalten')));
  return el;
}

// item: a talent of the map; info: from map.infoOf; redraw: draws the card again
export function workPanel(item, info, game, redraw) {
  const { node } = item;
  const max = node.raenge.length;
  const warm = info.kalt;
  const etappe = warm ? info.rang : info.rang + 1;
  const next = node.raenge[etappe - 1];
  const goal = next.bedingung;
  const today = game.state.today;
  const tries = info.versuche.filter((t) => t.etappe === etappe);
  const last = tries[tries.length - 1] || null;
  const counted = countsDays(goal) ? daysCounted(goal, tries) : null;
  const note = said.get(item.id);
  const fresh = note && Date.now() - note.at < SAID_MS ? note : null;

  // (a goal that counts days is reached day by day: each day is measured without the number of days)
  const dayGoal = dayPart(goal);
  const saveWarm = (wert) => {
    const ok = share(dayGoal, wert) >= 1;
    const auf = ok ? info.rang : standsAt(node, wert, info.rang);
    said.set(item.id, { text: feedback({ warm: { ok, rang: auf } }), good: ok, at: Date.now() });
    entering = null;
    prefill = null;
    game.talent(item.id, 'versuch', { etappe, wert, ok, warm: true, ...(ok ? {} : { auf }) });
  };
  const save = (wert) => {
    const part = share(dayGoal, wert);
    const days = countsDays(goal) ? daysCounted(goal, [...tries.filter((t) => t.d !== today), { d: today, wert }]) : null;
    const ok = countsDays(goal) ? days >= goal.tage : part >= 1;
    const before = last ? share(dayGoal, last.wert) : null;
    said.set(item.id, {
      text: feedback({ reached: ok, mastered: ok && etappe === max, part, before, counted: days !== null && !ok ? { days, of: goal.tage } : null }),
      good: ok || part >= 0.85 || (before !== null && part > before),
      at: Date.now(),
    });
    entering = null;
    prefill = null;
    game.talent(item.id, 'versuch', { etappe, wert, ok });
  };

  const plan = timerPlan(goal, next.zusatz);
  const startTimer = () => openTimer({
    title: plainName(node.name),
    segments: plan.map((part) => ({ name: plainName(node.name), label: part.label, seconds: part.seconds, say: part.say, figure: null })),
    steps: node.text ? [node.text] : [],
    onFinish: () => { entering = item.id; prefill = { ...goal }; redraw(); },
  });

  let body;
  if (entering === item.id) {
    body = form(dayGoal, prefill || last?.wert, warm ? saveWarm : save, () => { entering = null; prefill = null; redraw(); });
  } else if (info.ruhtBis) {
    body = h('p', { class: 'tm-rest' }, icon(UI_ICONS.pause), `Ruht bis ${weekday(info.ruhtBis, today)}.`);
  } else {
    body = h('div', { class: 'tm-work-actions' },
      plan ? h('button', { class: 'btn primary', type: 'button', onclick: startTimer }, icon(UI_ICONS.timer), 'Starten') : null,
      h('button', { class: plan ? 'btn' : 'btn primary', type: 'button', onclick: () => { entering = item.id; redraw(); } }, icon(UI_ICONS.note), 'Eintragen'));
  }

  return h('div', { class: `tm-step${warm ? ' is-cold' : ''}` },
    h('p', { class: 'label' }, warm ? 'Aufwärmen · ' : '', max === 1 ? 'Zu schaffen' : `Etappe ${etappe}`, next.name ? ` · ${next.name}` : '',
      !warm && etappe <= info.bestes ? ' · schon einmal geschafft' : ''),
    warm ? h('p', { class: 'tm-how' }, 'Lange nicht geübt. Diese Etappe noch einmal, dann geht es weiter.') : null,
    h('p', { class: 'tm-step-what' }, conditionText(warm ? dayGoal : goal, next.zusatz)),
    counted !== null && !warm ? h('p', { class: 'tm-count' }, `${counted} von ${goal.tage} Tagen`) : null,
    last && !fresh ? h('p', { class: 'tm-last' }, 'Zuletzt: ', conditionText(countsDays(goal) ? last.wert : { ...last.wert, ...(goal.von ? { von: goal.von } : {}) })) : null,
    fresh ? h('p', { class: `tm-said${fresh.good ? ' is-good' : ''}` }, fresh.text) : null,
    body);
}

// What was said after the last try of a talent that is now mastered or moved on (shown once more on the card).
export const lastSaid = (id) => {
  const note = said.get(id);
  return note && Date.now() - note.at < SAID_MS ? note : null;
};
