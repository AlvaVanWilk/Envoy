// Talentbaum: a page of its own, locked in the menu. It opens once all four
// stats reach level 10; until then it tells how far away that is.
//
// What grows in it is being worked out: one map of all talents, the crown
// seen from above (talentmap.js). A tap flies into a sport, where the crown
// has opened like a fan and the talents can be read. Every talent has a
// Schranke in numbers; whoever works on it writes down her sessions. All of
// this is only shown in the test copy of the app (see stage.js). The real
// app keeps the page with the lock and loads none of the trees.

import { h, icon, replaceChildren } from './dom.js';
import { STATS } from '../config.js';
import { NAV_ICONS, STAT_ICONS, UI_ICONS } from './icons.js';
import { shield } from './shield.js';
import { statEmblem, statNumber } from './stats.js';
import { statText } from '../formulas.js';
import { viewHead, sectionTitle } from './parts.js';
import { IS_TEST } from '../stage.js';

export const TALENT_LEVEL = 10;

export function talentsOpen(game) {
  return STATS.every((st) => game.state.stats[st.id].level >= TALENT_LEVEL);
}

// How far the four values are from opening the Talentbaum.
export function lockPanel(game) {
  const open = talentsOpen(game);
  return h('div', { class: 'panel talent-panel' },
    h('div', { class: 'talent-art' }, shield(NAV_ICONS.talente, { locked: !open })),
    h('p', { class: 'talent-text' }, open
      ? 'Alle vier Werte haben Level 10 erreicht. Der Talentbaum folgt.'
      : 'Öffnet sich, wenn alle vier Werte Level 10 erreichen.'),
    h('ul', { class: 'talent-progress' }, STATS.map((st) => {
      const stat = game.state.stats[st.id];
      const value = Number(statText(stat));   // 1.375: the level and the way to the next one
      return h('li', { 'data-stat': st.id, class: stat.level >= TALENT_LEVEL ? 'reached' : '' },
        statEmblem(st.id, 'small'),
        h('span', { class: 'talent-name' }, st.name),
        h('span', { class: 'talent-bar' }, h('span', { style: { width: `${Math.min(100, (100 * value) / TALENT_LEVEL)}%` } })),
        h('span', { class: 'talent-level' }, stat.level >= TALENT_LEVEL ? `${TALENT_LEVEL}` : statNumber(stat), ` / ${TALENT_LEVEL}`));
    })));
}

// --- the preview in the test copy -------------------------------------------
// The page is built once and kept: the map keeps where one was looking while
// the game draws its pages anew. Every drawing only brings it up to date.
let page = null;

function buildPage(game, parts) {
  const [data, mapView, cards, sportIcons, progress] = parts;
  const all = data.talentTrees();
  const title = h('h1', {}, 'Die Krone');
  const chips = h('div', { class: 'chips tm-chips' });
  const work = h('div', { class: 'panel tm-working' });

  const showCard = () => {
    const item = map.picked();
    const sport = map.pickedSport();
    map.card.hidden = !item && !sport;
    if (item) replaceChildren(map.card, cards.talentCard(item, map, game, { onClose: () => map.pick(null) }));
    else if (sport) replaceChildren(map.card, cards.sportCard(sport, map, { onClose: () => map.pickSport(null) }));
    else replaceChildren(map.card);
  };
  const showChips = (sport) => {
    title.textContent = sport ? sport.tree.sport.name : 'Die Krone';
    // near a sport: back to the whole crown, and straight to its Zweige
    replaceChildren(chips, sport ? [
      h('button', { class: 'chip tt-back', onclick: () => map.flyHome() }, icon(UI_ICONS.chevron), 'Krone'),
      sport.zweige.map((zweig) => h('button', { class: 'chip', onclick: () => map.flyToZweig(sport, zweig.id) }, zweig.name)),
    ] : null);
  };
  const map = mapView.talentMap(all, {
    pick: () => { showCard(); map.card.scrollTop = 0; },
    sport: showCard,
    focus: showChips,
  });
  showChips(null);

  // what is being worked on, what wants to be kept alive, and how much is done
  const row = (id, note) => {
    const item = map.find(id);
    return h('button', { class: 'tm-working-row', onclick: () => map.pick(item) },
      icon(sportIcons.sportIcon(item.sport)),
      h('span', { class: 'tm-working-name' }, item.node.name),
      note);
  };
  const showWork = () => {
    const ids = [...map.scene.places.keys()];
    const active = ids.filter((id) => map.stateOf(id) === 'arbeit');
    const done = ids.filter((id) => map.stateOf(id) === 'fertig').length;
    // the tips of what is done that fade soon, and what has faded and can be brought back
    const due = ids.map((id) => [id, map.infoOf(id)])
      .filter(([, info]) => (info.state === 'fertig' && info.tip && info.tageNoch <= 14) || (info.state === 'verblasst' && info.bereit))
      .sort((a, b) => a[1].tageNoch - b[1].tageNoch)
      .slice(0, 6);
    replaceChildren(work,
      sectionTitle('In Arbeit', done > 0 ? h('span', { class: 'title-note' }, `${done} geschafft`) : null),
      active.length === 0
        ? h('p', { class: 'tm-working-none' }, 'Noch nichts. Ein Talent antippen und „Daran arbeiten“ wählen.')
        : h('div', { class: 'tm-working-list' }, active.map((id) => {
          const info = map.infoOf(id);
          return row(id, cards.pips(info.treffer, info.rule.mal));
        })),
      due.length === 0 ? null : [
        sectionTitle('Erhalten'),
        h('div', { class: 'tm-working-list' }, due.map(([id, info]) => row(id, h('span', { class: `tm-due ${info.state === 'verblasst' ? 'is-faded' : ''}` },
          info.state === 'verblasst' ? 'verblasst' : info.tageNoch === 0 ? 'bis heute' : `noch ${info.tageNoch} ${info.tageNoch === 1 ? 'Tag' : 'Tage'}`)))),
      ]);
  };

  // the list of the sports leads into them (on a phone the map lies above it)
  const list = h('div', { class: 'tc-list' }, map.scene.sports.map((sport) => h('button', {
    class: 'tc-sport-card',
    onclick: () => {
      const box = map.el.getBoundingClientRect();
      if (box.top < 0 || box.bottom > window.innerHeight) map.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      map.flyToSport(sport);
    },
  },
  shield(sportIcons.sportIcon(sport.id)),
  h('span', { class: 'tc-sport-name' }, sport.tree.sport.name),
  h('span', { class: 'tc-sport-count' }, `${sport.tree.nodes.length} Talente`))));
  // what the colours and the rings on the map mean
  const legend = h('div', { class: 'tc-legend' },
    STATS.map((st) => h('span', { class: 'tt-stat', 'data-stat': st.id }, icon(STAT_ICONS[st.id]), st.name)),
    h('div', { class: 'tm-states' }, [['offen', 'offen'], ['arbeit', 'in Arbeit'], ['fertig', 'geschafft'], ['verblasst', 'verblasst']].map(([state, text]) => h('span', { class: 'tm-state', 'data-state': state }, h('i', {}), text))));

  // Only for trying out: look at the map as it will be some weeks from now, to see what fades.
  let later = 0;
  const probe = h('div', { class: 'tm-probe' });
  const showProbe = () => replaceChildren(probe,
    h('span', {}, later === 0 ? 'Probe: Stand von heute.' : `Probe: Stand in ${later / 7} Wochen.`),
    h('button', { class: 'btn text small', onclick: () => { later += 28; refresh(); } }, '4 Wochen weiter'),
    later === 0 ? null : h('button', { class: 'btn text small', onclick: () => { later = 0; refresh(); } }, 'Heute'));
  let refresh = () => {};

  const lock = h('div', {});
  const el = h('section', { class: 'view talent-view tm-view' },
    h('header', { class: 'view-head' }, h('div', {}, h('p', { class: 'eyebrow' }, 'Talentbaum · Vorschau'), title)),
    chips,
    h('div', { class: 'tm-grid' },
      map.el,
      h('div', { class: 'tm-side' }, work, legend, probe, list)),
    lock);

  // An address like #talente/yoga or #talente/yoga/kraehe leads straight to
  // a sport or a talent; afterwards the address is the plain one again.
  const followAddress = () => {
    const [, sportId, talentId] = location.hash.replace('#', '').split('/');
    if (!sportId) return;
    history.replaceState(null, '', '#talente');
    const sport = map.scene.byId.get(sportId);
    const item = talentId ? map.find(talentId, sportId) : null;
    // once the map has its size
    setTimeout(() => {
      if (item) map.pick(item);
      else if (sport) map.flyToSport(sport);
    }, 60);
  };

  refresh = () => {
    map.refresh(game.state.world.talente || {}, later);
    showWork();
    showCard();
    showProbe();
  };
  return {
    el,
    update(g) {
      refresh();
      replaceChildren(lock, lockPanel(g));
      followAddress();
    },
  };
}

function preview(game) {
  if (page?.el) {
    page.update(game);
    return page.el;
  }
  if (!page) {
    const root = h('div', { class: 'talent-root' }, h('div', { class: 'loading' }, h('span', { class: 'loading-sigil' })));
    page = { root, el: null };
    Promise.all([
      import('../talents/sportarten.js'), import('./talentmap.js'), import('./talentcard.js'), import('./sporticons.js'), import('../talents/progress.js'),
    ]).then((parts) => {
      const built = buildPage(game, parts);
      page = { root, ...built };
      built.update(game);
      root.replaceWith(built.el);
    }).catch(() => {
      page = null;
      replaceChildren(root, h('section', { class: 'view' }, h('div', { class: 'panel' }, h('p', {}, 'Der Talentbaum konnte nicht geladen werden.'))));
    });
  }
  return page.root;
}

export function renderTalents(game) {
  if (IS_TEST) return preview(game);
  return h('section', { class: 'view talent-view' },
    viewHead('Talentbaum', 'Der Talentbaum'),
    lockPanel(game));
}
