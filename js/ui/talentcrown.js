// Talentbaum: the crown seen from above (first draft: a list).

import { h } from './dom.js';
import { viewHead } from './parts.js';
import { shield } from './shield.js';
import { sportIcon } from './sporticons.js';

export function renderCrown(all, lock) {
  return h('section', { class: 'view talent-view tc-view' },
    viewHead('Talentbaum', 'Die Krone'),
    h('div', { class: 'tc-list' }, all.trees.map((tree) => h('a', { class: 'tc-sport panel', href: `#talente/${tree.sport.id}` },
      shield(sportIcon(tree.sport.id)),
      h('span', { class: 'tc-sport-name' }, tree.sport.name),
      h('span', { class: 'tc-sport-motto' }, tree.sport.motto)))),
    lock);
}
