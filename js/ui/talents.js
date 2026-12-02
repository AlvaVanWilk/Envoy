// Talentbaum: a page of its own, locked in the menu. It opens once all four
// stats reach level 10; until then it tells how far away that is.
//
// What grows in it is being worked out: a crown of sports seen from above
// (talentmap.js). A tap unrolls a sport: a small tree of talents, each with
// ranks that are taken one after the other. All of this is only shown in the
// test copy of the app (see stage.js). The real app keeps the page with the
// lock and loads none of the trees.

import { h, replaceChildren } from './dom.js';
import { STATS } from '../config.js';
import { NAV_ICONS } from './icons.js';
import { shield } from './shield.js';
import { statEmblem, statNumber } from './stats.js';
import { statText } from '../formulas.js';
import { viewHead } from './parts.js';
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
  const [data, mapView, cards] = parts;
  const all = data.talentTrees();
  const title = h('h1', {}, 'Die Krone');
  const lehre = h('p', { class: 'tm-lehre' });
  const sideCard = h('div', { class: 'panel tm-sidecard', hidden: true });
  const panel = h('div', { class: 'tm-panels' });
  // on a wide screen the card of a talent stands beside the map, on a phone it lies over its lower part
  const wide = window.matchMedia('(min-width: 980px)');

  const show = () => {
    const item = map.picked();
    const sport = map.focus();
    // (without its soft hyphens; tree.js is not loaded here, the real copy must not load it)
    title.textContent = sport ? sport.tree.sport.name.replaceAll('\u00AD', '') : 'Die Krone';
    lehre.textContent = sport ? sport.tree.sport.lehre : 'Jeder Ast eine Sportart, drei Ringe für drei Stufen. Tippe einen Ast an.';
    const card = item ? cards.talentCard(item, map, game, { onClose: () => map.pick(null), redraw: show }) : null;
    map.card.hidden = !card || wide.matches;
    sideCard.hidden = !card || !wide.matches;
    replaceChildren(map.card, card && !wide.matches ? card : null);
    replaceChildren(sideCard, card && wide.matches ? card : null);
    panel.hidden = Boolean(card) && wide.matches;
    replaceChildren(panel, sport ? cards.sportPanel(sport, map) : cards.crownPanel(map, game));
    map.redraw();
  };
  // On a phone the card is low: what is to be done next has to stand in it without scrolling.
  const stepInSight = () => {
    map.card.scrollTop = 0;
    const step = map.card.querySelector('.tm-step');
    if (!step || map.card.hidden) return;
    const below = step.getBoundingClientRect().bottom - map.card.getBoundingClientRect().bottom + 12;
    if (below > 0) map.card.scrollTop = below;
  };
  const map = mapView.talentMap(all, {
    pick: () => { show(); stepInSight(); },
    focus: show,
  });
  wide.addEventListener('change', show);

  const lock = h('div', {});
  const el = h('section', { class: 'view talent-view tm-view' },
    h('header', { class: 'view-head' }, h('div', {}, h('p', { class: 'eyebrow' }, 'Talentbaum · Vorschau'), title, lehre)),
    h('div', { class: 'tm-grid' },
      map.el,
      h('div', { class: 'tm-side' }, sideCard, panel)),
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
      else if (sport) map.open(sport);
    }, 60);
  };

  return {
    el,
    update(g) {
      map.refresh(g.state.world.talente || {}, g.state.today);
      show();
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
      import('../talents/sportarten.js'), import('./talentmap.js'), import('./talentcard.js'),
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
