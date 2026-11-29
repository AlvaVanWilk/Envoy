// Talentbaum: the crown seen from above. The trunk stands in the middle,
// its rings are the four values of the Tageswerk. Every sport is a bough
// that grows outwards in its own sector, tier by tier; every talent is a
// light in the colour of its value. Copper bands join the places where two
// sports share a talent. A tap on a bough picks the sport, its card leads to
// its tree.

import { h, icon, replaceChildren } from './dom.js';
import { STATS } from '../config.js';
import { STAT_ICONS, NAV_ICONS } from './icons.js';
import { SHIELD_INNER, shield } from './shield.js';
import { sportIcon } from './sporticons.js';
import { viewHead } from './parts.js';

const SIZE = 1000;
const MID = SIZE / 2;
const R_TRUNK = 64;     // the trunk
const R_FOOT = 124;     // where a Zweig begins
const R_FIRST = 152;    // the first tier
const R_LAST = 400;     // the highest tier of all
const R_RIM = 452;      // the shields of the sports

const statName = (id) => STATS.find((s) => s.id === id).name;
const inner = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
const n = (value) => Math.round(value * 10) / 10;
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// A point of the circle: the angle in degrees, clockwise from the top.
function at(angle, r) {
  const a = (angle * Math.PI) / 180;
  return [n(MID + r * Math.sin(a)), n(MID - r * Math.cos(a))];
}
const dot = (x, y, r) => `M${n(x - r)} ${y}a${r} ${r} 0 1 0 ${n(2 * r)} 0a${r} ${r} 0 1 0 ${n(-2 * r)} 0Z`;

function wedge(from, to, r0, r1) {
  const [a, b, c, d] = [at(from, r0), at(to, r0), at(to, r1), at(from, r1)];
  const large = to - from > 180 ? 1 : 0;
  return `M${a}A${r0} ${r0} 0 ${large} 1 ${b}L${c}A${r1} ${r1} 0 ${large} 0 ${d}Z`;
}

function drawing(all) {
  const { sectors, perColumn } = all.crown;
  const radius = (r) => R_FIRST + (R_LAST - R_FIRST) * r;
  const arc = (r) => (radius(r) * perColumn * Math.PI) / 180;   // one column at this height

  let sports = '';
  for (const sector of sectors) {
    const { tree } = sector;
    const point = (node) => {
      const p = sector.points.get(node.id);
      return { xy: at(p.angle, radius(p.r)), angle: p.angle, r: radius(p.r), size: Math.min(4, Math.max(1.9, 0.6 * arc(p.r))) };
    };

    // veins: one path for all lines of the sport
    let veins = '';
    for (const edge of tree.edges) {
      const a = point(edge.from);
      const b = point(edge.to);
      const half = (a.r + b.r) / 2;
      veins += `M${a.xy}C${at(a.angle, half)} ${at(b.angle, half)} ${b.xy}`;
    }

    // wood: from the trunk to the foot of every Zweig, from there to its first talents
    let wood = '';
    for (const zweig of sector.zweige) {
      const foot = at(zweig.angle, R_FOOT);
      wood += `M${at(sector.mid, R_TRUNK)}C${at(sector.mid, R_TRUNK + 30)} ${at(zweig.angle, R_FOOT - 26)} ${foot}`;
      for (const node of tree.nodes.filter((nd) => nd.zweig === zweig.id && nd.nach.length === 0)) {
        const p = point(node);
        wood += `M${foot}Q${at(p.angle, R_FOOT + 8)} ${p.xy}`;
      }
    }

    // lights: one path per value; the bigger talents get a ring of copper
    const lights = Object.fromEntries(STATS.map((st) => [st.id, '']));
    let rings = '';
    for (const node of tree.nodes) {
      const p = point(node);
      const big = node.art === 'wipfel' ? 1.75 : node.art === 'meilenstein' ? 1.35 : 1;
      lights[node.werte[0]] += dot(p.xy[0], p.xy[1], n(p.size * big));
      if (big > 1) rings += dot(p.xy[0], p.xy[1], n(p.size * big + 1.5));
    }

    const rim = at(sector.mid, R_RIM);
    const rs = 27;
    sports += `<g class="tc-sport" data-sport="${tree.sport.id}" tabindex="0" role="button" aria-label="${tree.sport.name}">`
      + `<path class="tc-wedge" d="${wedge(sector.from - 0.6, sector.to + 0.6, R_TRUNK + 4, R_RIM + rs + 6)}"/>`
      + `<path class="tc-wood" d="${wood}"/><path class="tc-veins" d="${veins}"/>`
      + `<path class="tc-rings" d="${rings}"/>`
      + STATS.map((st) => (lights[st.id] ? `<path class="tc-lights" style="fill:var(--${st.id})" d="${lights[st.id]}"/>` : '')).join('')
      + `<path class="tc-stem" d="M${at(sector.mid, radius(sector.reach) + 12)}L${at(sector.mid, R_RIM - rs)}"/>`
      + `<svg x="${n(rim[0] - rs)}" y="${n(rim[1] - rs)}" width="${2 * rs}" height="${2 * rs}" viewBox="0 0 56 56" overflow="visible" class="tc-shield">${SHIELD_INNER}</svg>`
      + `<svg x="${n(rim[0] - rs * 0.46)}" y="${n(rim[1] - rs * 0.46)}" width="${n(rs * 0.92)}" height="${n(rs * 0.92)}" viewBox="0 0 24 24" class="tc-emblem" fill="currentColor">${inner(sportIcon(tree.sport.id))}</svg>`
      + '</g>';
  }

  // bands: where two sports share a talent
  const byId = new Map(sectors.map((sector) => [sector.tree.sport.id, sector]));
  let bands = '';
  for (const places of all.places.values()) {
    const spots = places.map((place) => {
      const sector = byId.get(place.tree.sport.id);
      const p = sector.points.get(place.node.id);
      return { sport: place.tree.sport.id, angle: p.angle, r: radius(p.r) };
    }).sort((a, b) => a.angle - b.angle);
    for (let i = 0; i + 1 < spots.length; i += 1) {
      const [a, b] = [spots[i], spots[i + 1]];
      // the further apart, the more the band bows towards the trunk
      const apart = Math.min(b.angle - a.angle, 360 - (b.angle - a.angle)) / 180;
      const pull = 0.5 * (1 - apart) ** 1.5;
      const [ax, ay] = at(a.angle, a.r);
      const [bx, by] = at(b.angle, b.r);
      const cx = MID + (ax + bx - 2 * MID) * pull;
      const cy = MID + (ay + by - 2 * MID) * pull;
      bands += `<path class="tc-band" data-a="${a.sport}" data-b="${b.sport}" d="M${ax} ${ay}Q${n(cx)} ${n(cy)} ${bx} ${by}"/>`;
    }
  }

  // growth rings behind everything, and the trunk: four rings, four values
  let ground = '';
  for (let i = 0; i <= 4; i += 1) ground += `<circle cx="${MID}" cy="${MID}" r="${n(radius(i / 4))}" class="tc-ring"/>`;
  const trunk = `<circle cx="${MID}" cy="${MID}" r="${R_TRUNK + 22}" class="tc-ember"/><circle cx="${MID}" cy="${MID}" r="${R_TRUNK}" class="tc-bark"/>`
    + STATS.map((st, i) => `<circle cx="${MID}" cy="${MID}" r="${R_TRUNK - 9 - i * 9.5}" class="tc-stat-ring" style="stroke:var(--${st.id})"/>`).join('')
    + `<svg x="${MID - 22}" y="${MID - 22}" width="44" height="44" viewBox="0 0 56 56" overflow="visible">${SHIELD_INNER}</svg>`
    + `<svg x="${MID - 10}" y="${MID - 10}" width="20" height="20" viewBox="0 0 24 24" class="tc-emblem" fill="currentColor">${inner(NAV_ICONS.talente)}</svg>`;

  return '<defs><radialGradient id="tc-ember" cx="0.5" cy="0.5" r="0.5"><stop offset="0.6" stop-color="#e8791f" stop-opacity="0.3"/><stop offset="1" stop-color="#e8791f" stop-opacity="0"/></radialGradient>'
    + `<clipPath id="tc-reveal"><circle cx="${MID}" cy="${MID}" r="${SIZE}"/></clipPath></defs>`
    + `<g class="tc-ground">${ground}</g><g class="tc-grown" clip-path="url(#tc-reveal)"><g class="tc-bands">${bands}</g>${sports}</g>${trunk}`;
}

// The sports a sport shares talents with, the ones it shares most with first.
function neighbours(tree, all) {
  const counts = new Map();
  for (const places of all.places.values()) {
    if (!places.some((place) => place.tree === tree)) continue;
    for (const place of places) if (place.tree !== tree) counts.set(place.tree, (counts.get(place.tree) || 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1]).map(([other]) => other);
}

export function renderCrown(all, lock) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'tc-svg');
  svg.setAttribute('viewBox', `0 0 ${SIZE} ${SIZE}`);
  svg.innerHTML = drawing(all);
  const groups = new Map([...svg.querySelectorAll('.tc-sport')].map((el) => [el.dataset.sport, el]));
  const bands = [...svg.querySelectorAll('.tc-band')];
  const card = h('div', { class: 'panel tc-card' });
  const talents = new Set(all.trees.flatMap((tree) => tree.nodes.map((node) => node.id))).size;

  function showCard(tree) {
    if (!tree) {
      replaceChildren(card,
        h('p', { class: 'eyebrow' }, 'Von oben gesehen'),
        h('h2', { class: 'tc-card-title' }, `${all.trees.length} Sportarten`),
        h('p', { class: 'tc-card-text' }, `${talents} Talente. ${all.places.size} davon gehören zu mehr als einer Sportart: Dort verbinden Bänder die Äste.`),
        h('p', { class: 'tc-card-hint' }, 'Einen Ast antippen.'));
      return;
    }
    const others = neighbours(tree, all);
    replaceChildren(card,
      h('div', { class: 'tc-card-head' },
        shield(sportIcon(tree.sport.id)),
        h('div', {},
          h('p', { class: 'eyebrow' }, `${tree.nodes.length} Talente · ${tree.zweige.length} Zweige`),
          h('h2', { class: 'tc-card-title' }, tree.sport.name))),
      h('p', { class: 'tc-card-text' }, tree.sport.motto),
      h('div', { class: 'tc-card-row' },
        h('p', { class: 'label' }, 'Wächst aus'),
        h('div', { class: 'tt-card-stats' }, tree.sport.wurzeln.map((id) => h('span', { class: 'tt-stat', 'data-stat': id }, icon(STAT_ICONS[id]), statName(id))))),
      others.length === 0 ? null : h('div', { class: 'tc-card-row' },
        h('p', { class: 'label' }, 'Trifft sich mit'),
        h('div', { class: 'tt-link-row' }, others.map((other) => h('button', { class: 'tt-link tt-jump', onclick: () => pick(other.sport.id) }, icon(sportIcon(other.sport.id)), other.sport.name)))),
      h('a', { class: 'btn primary tc-open', href: `#talente/${tree.sport.id}` }, 'Baum ansehen'));
  }

  let picked = null;
  function pick(id) {
    picked = id === picked ? null : id;
    svg.classList.toggle('has-pick', Boolean(picked));
    for (const [sportId, el] of groups) el.classList.toggle('is-on', sportId === picked);
    for (const el of bands) el.classList.toggle('is-on', el.dataset.a === picked || el.dataset.b === picked);
    showCard(picked ? all.byId.get(picked) : null);
  }
  svg.addEventListener('click', (e) => {
    const el = e.target.closest?.('.tc-sport');
    if (el) pick(el.dataset.sport);
    else if (picked) pick(picked);
  });
  svg.addEventListener('keydown', (e) => {
    const el = e.target.closest?.('.tc-sport');
    if (!el || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    pick(el.dataset.sport);
  });
  showCard(null);

  // The crown grows from the trunk outwards.
  const reveal = svg.querySelector('#tc-reveal circle');
  if (!still()) {
    reveal.setAttribute('r', R_TRUNK);
    const start = performance.now();
    const grow = (now) => {
      const t = Math.min(1, (now - start) / 1500);
      reveal.setAttribute('r', n(R_TRUNK + (R_RIM + 60 - R_TRUNK) * (1 - (1 - t) ** 2.4)));
      if (t < 1) requestAnimationFrame(grow);
    };
    requestAnimationFrame(grow);
  }

  const legend = h('div', { class: 'tc-legend' }, STATS.map((st) => h('span', { class: 'tt-stat', 'data-stat': st.id }, icon(STAT_ICONS[st.id]), st.name)));
  const list = h('div', { class: 'tc-list' }, all.trees.map((tree) => h('a', { class: 'tc-sport-card', href: `#talente/${tree.sport.id}` },
    shield(sportIcon(tree.sport.id)),
    h('span', { class: 'tc-sport-name' }, tree.sport.name),
    h('span', { class: 'tc-sport-count' }, `${tree.nodes.length} Talente`))));

  return h('section', { class: 'view talent-view tc-view' },
    viewHead('Talentbaum', 'Die Krone'),
    h('p', { class: 'tc-note' }, 'Vorschau, nur in der Testfassung.'),
    h('div', { class: 'tc-grid' },
      h('div', { class: 'tc-crown' }, svg, legend),
      h('div', { class: 'tc-side' }, card, list)),
    lock);
}
