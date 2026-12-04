// Talentbaum: what stands beside the map (or, on a phone, lies over its lower
// part). The card of a talent: the Etappen taken and the next one, to work at
// (talentwork.js); and what is said about a sport and about the crown while no
// talent is picked.

import { h, icon } from './dom.js';
import { STATS } from '../config.js';
import { STAT_ICONS, UI_ICONS } from './icons.js';
import { shield } from './shield.js';
import { sportIcon } from './sporticons.js';
import { sectionTitle } from './parts.js';
import { toast } from './sheet.js';
import { plainName, STUFEN } from '../talents/tree.js';
import { conditionText } from '../talents/bedingung.js';
import { workPanel, lastSaid } from './talentwork.js';
import { KNIFFE, KNIFF_SLOTS, wornKniffe, sameMoveCarried } from '../world/kniffe.js';
import { WEGE } from '../world/wege.js';

// The places a Prüfung opens on the map (see world/wege.js).
const wegeOf = (id) => WEGE.places.filter((p) => p.unlock.some((c) => c.type === 'talent' && c.ids.includes(id)));

const KIND = { meister: 'Meisterstück', pruefung: 'Prüfung' };
const statName = (id) => STATS.find((s) => s.id === id).name;
const closeButton = (onClose) => h('button', { class: 'icon-btn tt-card-close', 'aria-label': 'Schließen', onclick: onClose }, icon(UI_ICONS.close));
const statChip = (id) => h('span', { class: 'tt-stat', 'data-stat': id }, icon(STAT_ICONS[id]), statName(id));

// Small lights: the Etappen of a talent, the ones taken lit.
export function pips(done, of) {
  return h('span', { class: 'tm-pips', 'aria-label': `Etappe ${done} von ${of}` },
    Array.from({ length: of }, (_, i) => h('span', { class: i < done ? 'on' : '' })));
}

// The title a Prüfung brings: before, what it will be; after, worn or not.
function titleLine(item, info, game) {
  const { titel } = item.node;
  if (info.state !== 'gemeistert') return h('p', { class: 'tm-title' }, 'Bringt den Titel ', h('b', {}, titel), '.');
  const name = game.state.world.envoy?.name || '';
  return h('div', { class: 'tm-title-row' },
    h('p', { class: 'tm-title' }, h('span', { class: 'label' }, 'Titel'), h('b', {}, `${name} ${titel}`.trim())),
    h('button', { class: 'btn small', onclick: () => game.talent(item.id, 'titel', { an: !info.getragen }) }, info.getragen ? 'Ablegen' : 'Tragen'));
}

// Why a Kniff cannot be taken up now, or null.
function kniffBlocked(game) {
  const { world } = game.state;
  if (world.expedition) return 'Unterwegs. Kniffe wechselt der Envoy am Lagerfeuer.';
  if (wornKniffe(world).length >= KNIFF_SLOTS) return `Er trägt schon ${KNIFF_SLOTS} Kniffe. Lege erst einen ab.`;
  return null;
}
const kniffToggle = (id, on, game) => game.talent(id, 'kniff', { an: on });

// The Kniff a big talent brings: before, what it will be; mastered, carried or not.
function kniffLine(item, info, game) {
  const kniff = KNIFFE[item.id];
  const mastered = info.state === 'gemeistert';
  const blocked = mastered && !info.kniff ? kniffBlocked(game) : null;
  const out = Boolean(game.state.world.expedition);
  const same = mastered ? sameMoveCarried(game.state.world, item.id) : null;
  return h('div', { class: `tm-kniff${info.kniff ? ' is-on' : ''}` },
    h('p', { class: 'label' }, mastered ? 'Kniff' : 'Bringt den Kniff'),
    h('p', { class: 'tm-kniff-name' }, kniff.name),
    h('p', { class: 'tm-kniff-text' }, kniff.text),
    h('p', { class: 'tm-kniff-does' }, kniff.wirkt),
    same ? h('p', { class: 'tm-how' }, `Wirkt wie „${same.name}“, ${info.kniff ? 'den er auch trägt' : 'den er schon trägt'}. Zusammen wirken sie nur einmal.`) : null,
    mastered ? h('div', { class: 'tm-kniff-actions' },
      info.kniff
        ? h('button', { class: 'btn small', disabled: out, onclick: () => kniffToggle(item.id, false, game) }, 'Ablegen')
        : h('button', { class: 'btn primary small', disabled: Boolean(blocked), onclick: () => kniffToggle(item.id, true, game) }, 'Tragen'),
      blocked || (info.kniff && out) ? h('p', { class: 'tm-how' }, blocked || 'Unterwegs. Kniffe wechselt der Envoy am Lagerfeuer.') : null) : null);
}

// item: a talent of the map's scene. map: from talentMap().
// redraw: draws the card again (while one types into it).
export function talentCard(item, map, game, { onClose, redraw }) {
  const { node } = item;
  const sport = map.scene.byId.get(item.sport);
  const info = map.infoOf(item.id);
  const max = node.raenge.length;
  const done = info.rang >= max;
  const missing = map.missing(item.id, item.sport);
  const elsewhere = map.scene.places.get(item.id).filter((other) => other.sport !== item.sport && map.visible(other));

  let step = null;
  if (done) step = h('p', { class: 'tm-mastered' }, lastSaid(item.id)?.text || 'Gemeistert.');
  else if (info.kann) step = workPanel(item, info, game, redraw);
  else if (missing.length > 0) {
    step = h('div', { class: 'tt-links' },
      h('p', { class: 'label' }, 'Baut auf'),
      h('div', { class: 'tt-link-row' }, missing.map((need) => {
        const other = sport.byId.get(need.node.id);
        const partly = need.rang < need.node.raenge.length;
        return h('button', { class: 'tt-link', 'data-stat': need.node.wert, onclick: () => map.pick(other) },
          plainName(need.node.name), partly ? h('span', { class: 'tt-link-rank' }, `Etappe ${need.rang}`) : null);
      })));
  }

  // the Etappen taken; of the ones to come only how many there are
  const taken = node.raenge.slice(0, info.rang);
  const ahead = max - info.rang - (info.kann && !done ? 1 : 0);
  const ranks = taken.length > 0 || ahead > 0 ? h('div', { class: 'tm-ranks-wrap' },
    taken.length > 0 ? h('ol', { class: 'tm-ranks' }, taken.map((rank, i) => h('li', { class: 'tm-rank is-done' },
      h('i', {}),
      h('span', { class: 'tm-rank-name' }, rank.name || `Etappe ${i + 1}`),
      h('span', { class: 'tm-rank-what' }, conditionText(rank.bedingung, rank.zusatz))))) : null,
    ahead > 0 ? h('p', { class: 'tm-ahead' }, info.kann || info.rang > 0
      ? (ahead === 1 ? 'Danach noch eine Etappe.' : `Danach noch ${ahead} Etappen.`)
      : (ahead === 1 ? 'Eine Etappe.' : `${ahead} Etappen.`)) : null) : null;

  return h('div', { class: 'tt-card-inner', 'data-state': info.state },
    closeButton(onClose),
    h('p', { class: 'eyebrow' }, plainName(sport.tree.sport.name), ' · ', node.art === 'pruefung' ? `Prüfung der ${STUFEN[node.stufe]}` : STUFEN[node.stufe], max > 1 ? ` · Etappe ${info.rang} von ${max}` : ''),
    h('h2', { class: 'tt-card-title' }, plainName(node.name)),
    h('div', { class: 'tt-card-stats' }, statChip(node.wert), KIND[node.art] || node.trieb ? h('span', { class: 'tm-kind' }, node.trieb ? 'Erster Trieb' : KIND[node.art]) : null),
    node.trieb && !done ? h('p', { class: 'tm-how' }, 'Damit fängt der Baum an. Geschafft, verzweigt er sich.') : null,
    node.art === 'pruefung' && !done ? h('p', { class: 'tm-how' }, `Alles darunter kommt hier zusammen. Geschafft wächst der Baum in die ${STUFEN[node.stufe + 1]}.`) : null,
    node.text ? h('p', { class: 'tt-card-text' }, node.text) : null,
    node.titel ? titleLine(item, info, game) : null,
    KNIFFE[item.id] ? kniffLine(item, info, game) : null,
    wegeOf(item.id).length > 0 ? h('p', { class: 'tm-title' }, info.state === 'gemeistert' ? 'Hat einen Weg geöffnet: ' : 'Öffnet einen Weg: ',
      h('b', {}, wegeOf(item.id).map((p) => p.name).join(', ')), '.') : null,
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

// Beside the map while one stands at a tree: what it is about, how far one is, one's goals in it.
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
    h('p', { class: 'tm-count' }, `${STUFEN[map.shownOf(sport.id).tiers - 1]} · ${mastered} gemeistert`),
    goals.length > 0 ? [sectionTitle('Ziele'), h('div', { class: 'tm-rows' }, goals.map((item) => goalRow(item, map)))] : null,
    h('p', { class: 'tm-how' }, 'Jede Knospe ist ein Talent, das du angehen kannst. Es hat Etappen, jede mit einem Ziel. Was du schaffst, treibt Blätter und neue Knospen.'));
}

// The titles of the Prüfungen passed; a tap wears one, or takes it off.
function titlesPanel(map, game) {
  const won = map.scene.sports.flatMap((sport) => sport.nodes.filter((item) => item.node.titel && map.infoOf(item.id).state === 'gemeistert'));
  if (won.length === 0) return null;
  const worn = won.find((item) => map.infoOf(item.id).getragen);
  const name = game.state.world.envoy?.name || '';
  return h('div', { class: 'panel tm-panel' },
    sectionTitle('Titel'),
    h('p', { class: 'tm-name' }, worn ? `${name} ${worn.node.titel}`.trim() : name),
    h('div', { class: 'tm-titles' }, won.map((item) => {
      const on = map.infoOf(item.id).getragen;
      return h('button', {
        class: `chip${on ? ' active' : ''}`, type: 'button', 'aria-pressed': String(on),
        onclick: () => game.talent(item.id, 'titel', { an: !on }),
      }, icon(sportIcon(item.sport)), item.node.titel);
    })));
}

// The Kniffe learned: the ones carried in KNIFF_SLOTS places, the others to take up.
function kniffePanel(map, game) {
  const learned = [...map.scene.places.entries()]
    .filter(([id]) => KNIFFE[id] && map.infoOf(id).state === 'gemeistert')
    .map(([id, places]) => places[0]);
  if (learned.length === 0) return null;
  const carried = learned.filter((item) => map.infoOf(item.id).kniff);
  const blocked = kniffBlocked(game);
  const out = Boolean(game.state.world.expedition);
  const slot = (item) => (item
    ? h('button', { class: 'tm-slot is-on', type: 'button', disabled: out, onclick: () => kniffToggle(item.id, false, game), 'aria-label': `${KNIFFE[item.id].name} ablegen` },
      h('span', { class: 'tm-slot-name' }, KNIFFE[item.id].name), h('span', { class: 'tm-slot-does' }, KNIFFE[item.id].wirkt))
    : h('span', { class: 'tm-slot' }, h('span', { class: 'tm-slot-name is-empty' }, 'frei')));
  const others = learned.filter((item) => !carried.includes(item));
  return h('div', { class: 'panel tm-panel' },
    sectionTitle('Kniffe'),
    h('div', { class: 'tm-slots' }, Array.from({ length: KNIFF_SLOTS }, (_, i) => slot(carried[i]))),
    others.length > 0 ? h('div', { class: 'tm-titles' }, others.map((item) => h('button', {
      class: `chip${blocked ? ' is-waiting' : ''}`, type: 'button',
      'data-tip': sameMoveCarried(game.state.world, item.id) ? `${KNIFFE[item.id].wirkt} Wirkt wie „${sameMoveCarried(game.state.world, item.id).name}“, den er schon trägt.` : KNIFFE[item.id].wirkt,
      onclick: () => (blocked ? toast(blocked) : kniffToggle(item.id, true, game)),
    }, icon(sportIcon(item.sport)), KNIFFE[item.id].name))) : null,
    blocked && (out || others.length > 0) ? h('p', { class: 'tm-how' }, out ? 'Unterwegs. Kniffe wechselt der Envoy am Lagerfeuer.' : 'Ein Tipp auf einen getragenen Kniff legt ihn ab.') : null);
}

// Beside the map while one looks at the grove: one's titles, Kniffe and goals, and the trees to step up to.
export function grovePanel(map, game) {
  const goals = goalsOf(map, map.scene.sports);
  return [
    titlesPanel(map, game),
    kniffePanel(map, game),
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
    h('span', { class: 'tc-sport-count' }, map.begun(sport) ? STUFEN[map.shownOf(sport.id).tiers - 1] : 'Spross')))),
  ];
}
