// Talentbaum: a page of its own, locked in the menu. It opens once all four
// stats reach level 10; until then it tells how far away that is.
//
// What grows in it is being worked out: one map of all talents, the crown
// seen from above (talentmap.js). Zooming in opens it like a fan until the
// talents can be read; a talent can be taken up and worked on. All of this
// is only shown in the test copy of the app (see stage.js). The real app
// keeps the page with the lock and loads none of it.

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

  // what is being worked on, and how much is done
  const showWork = (talente) => {
    const active = Object.keys(talente).filter((id) => talente[id].aktiv && map.find(id));
    const done = Object.keys(talente).filter((id) => talente[id].fertig && map.find(id)).length;
    replaceChildren(work,
      sectionTitle('In Arbeit', done > 0 ? h('span', { class: 'title-note' }, `${done} geschafft`) : null),
      active.length === 0
        ? h('p', { class: 'tm-working-none' }, 'Noch nichts. Ein Talent antippen und „Daran arbeiten“ wählen.')
        : h('div', { class: 'tm-working-list' }, active.map((id) => {
          const item = map.find(id);
          return h('button', { class: 'tm-working-row', onclick: () => map.pick(item) },
            icon(sportIcons.sportIcon(item.sport)),
            h('span', { class: 'tm-working-name' }, item.node.name),
            cards.pips(talente[id].tage.length, progress.daysNeeded(item.node)));
        })));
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
    h('div', { class: 'tm-states' }, [['offen', 'offen'], ['arbeit', 'in Arbeit'], ['fertig', 'geschafft']].map(([state, text]) => h('span', { class: 'tm-state', 'data-state': state }, h('i', {}), text))));

  const lock = h('div', {});
  const el = h('section', { class: 'view talent-view tm-view' },
    h('header', { class: 'view-head' }, h('div', {}, h('p', { class: 'eyebrow' }, 'Talentbaum · Vorschau'), title)),
    chips,
    h('div', { class: 'tm-grid' },
      map.el,
      h('div', { class: 'tm-side' }, work, legend, list)),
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

  return {
    el,
    update(g) {
      const talente = g.state.world.talente || {};
      map.refresh(talente);
      showWork(talente);
      showCard();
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
