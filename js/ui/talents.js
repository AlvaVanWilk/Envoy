// Talentbaum: a page of its own, open from the start (since 5.35, so wished:
// the values grow from the exercises of the tree). A grove (talentmap.js):
// every sport a tree of its own that shows only what is unlocked and grows
// with what is reached; a tap steps up to a tree. A talent has Etappen that
// are taken one after the other. Every training entered counts for the value
// of its talent (see replay.js).

import { h, replaceChildren } from './dom.js';

// --- the page -----------------------------------------------------------------
// The page is built once and kept: the map keeps where one was looking while
// the game draws its pages anew. Every drawing only brings it up to date.
let page = null;

function buildPage(game, parts) {
  const [data, mapView, cards] = parts;
  const all = data.talentTrees();
  const title = h('h1', {}, 'Der Hain');
  const lehre = h('p', { class: 'tm-lehre' });
  const sideCard = h('div', { class: 'panel tm-sidecard', hidden: true });
  const panel = h('div', { class: 'tm-panels' });
  // on a wide screen the card of a talent stands beside the map, on a phone it lies over its lower part
  const wide = window.matchMedia('(min-width: 980px)');

  const show = () => {
    const item = map.picked();
    const sport = map.focus();
    // (without its soft hyphens; tree.js is not loaded here, the real copy must not load it)
    title.textContent = sport ? sport.tree.sport.name.replaceAll('\u00AD', '') : 'Der Hain';
    lehre.textContent = sport ? sport.tree.sport.lehre : 'Jede Sportart ein Baum. Jeder beginnt mit einem ersten Trieb. Tippe einen an.';
    const card = item ? cards.talentCard(item, map, game, { onClose: () => map.pick(null), redraw: show }) : null;
    map.card.hidden = !card || wide.matches;
    sideCard.hidden = !card || !wide.matches;
    replaceChildren(map.card, card && !wide.matches ? card : null);
    replaceChildren(sideCard, card && wide.matches ? card : null);
    panel.hidden = Boolean(card) && wide.matches;
    replaceChildren(panel, sport ? cards.sportPanel(sport, map) : cards.grovePanel(map, game));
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

  const el = h('section', { class: 'view talent-view tm-view' },
    h('header', { class: 'view-head' }, h('div', {}, h('p', { class: 'eyebrow' }, 'Talentbaum'), title, lehre)),
    h('div', { class: 'tm-grid' },
      map.el,
      h('div', { class: 'tm-side' }, sideCard, panel)));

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
      // (a talent that has not unfolded yet: its tree)
      if (item && map.visible(item)) map.pick(item);
      else if (sport) map.open(sport);
    }, 60);
  };

  return {
    el,
    update(g) {
      map.refresh(g.state.world.talente || {}, g.state.today);
      show();
      followAddress();
    },
  };
}

export function renderTalents(game) {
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
