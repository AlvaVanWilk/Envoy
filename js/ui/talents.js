// Talentbaum: a page of its own, locked in the menu. It opens once all four
// stats reach level 10; until then it tells how far away that is.
//
// What grows in it is being worked out: the trees of the sports. They are a
// preview and only shown in the test copy of the app (see stage.js); nothing
// in them can be unlocked yet. The real app keeps the page with the lock.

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
// The trees are only loaded when the page is opened. What is on the page is
// kept while the address stays the same, so a drawing that was moved or
// zoomed is not reset when the game draws its pages anew.
let shown = { key: null, el: null, tree: null };

function preview(game) {
  const [, sportId = '', talentId = ''] = location.hash.replace('#', '').split('/');
  if (shown.key === sportId && shown.el) {
    if (talentId && shown.tree) {
      shown.tree.select(talentId);
      history.replaceState(null, '', `#talente/${sportId}`);
    }
    return shown.el;
  }
  const root = h('div', { class: 'talent-root' }, h('div', { class: 'loading' }, h('span', { class: 'loading-sigil' })));
  shown = { key: sportId, el: root, tree: null };
  Promise.all([import('../talents/sportarten.js'), import('./talenttree.js'), import('./talentcrown.js')]).then(([data, treeView, crownView]) => {
    if (shown.el !== root) return;
    const all = data.talentTrees();
    const tree = all.byId.get(sportId);
    if (tree) {
      shown.tree = treeView.renderTree(tree, all.places, { pick: talentId });
      replaceChildren(root, shown.tree.el);
      if (talentId) history.replaceState(null, '', `#talente/${sportId}`);
    } else {
      replaceChildren(root, crownView.renderCrown(all, lockPanel(game)));
    }
  }).catch(() => {
    replaceChildren(root, h('section', { class: 'view' }, h('div', { class: 'panel' }, h('p', {}, 'Der Talentbaum konnte nicht geladen werden.'))));
  });
  return root;
}

export function renderTalents(game) {
  if (IS_TEST) return preview(game);
  return h('section', { class: 'view talent-view' },
    viewHead('Talentbaum', 'Der Talentbaum'),
    lockPanel(game));
}
