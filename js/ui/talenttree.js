// Talentbaum: one sport drawn as a tree. The trunk stands at the bottom and
// grows out of the Tageswerk (the values a sport draws on are its roots).
// From the trunk a bough rises to every Zweig, the talents sit on it as small
// shields with their names, the lines between them are veins. A tap on a
// talent shows its card and lights up everything it builds on.
//
// The drawing is one SVG that can be moved and zoomed (panzoom.js). Seen
// from afar the names are hidden and only the shape of the tree remains.

import { h, icon } from './dom.js';
import { STATS } from '../config.js';
import { STAT_ICONS, UI_ICONS } from './icons.js';
import { SHIELD_INNER } from './shield.js';
import { sportIcon } from './sporticons.js';
import { KINDS, wrapName, pathTo } from '../talents/tree.js';
import { panZoom } from './panzoom.js';
import { viewHead } from './parts.js';

const COL = 108;      // from one talent to the next, sideways
const ROW = 118;      // from one tier to the next
const SIDE = 110;     // air left and right of the tree
const TOP = 64;
const RADIUS = { grundlage: 17, technik: 17, wissen: 16, meilenstein: 21, wipfel: 25 };
const RING = { meilenstein: 4.6, wipfel: 5.6 };   // the copper ring around the bigger ones
const LINE_H = 13;
const FAR = 0.6;      // seen from further away than this, the names are hidden
const READ = 0.95;    // a zoom at which a talent is easy to read
const READ_LEAST = 0.8;   // the smallest zoom at which the names can still be read
const NAME_FONT = '11px -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif';
const PLAQUE_FONT = '600 12px Cinzel, Optima, Palatino, Georgia, serif';

const statName = (id) => STATS.find((s) => s.id === id).name;
const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inner = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
const n = (value) => Math.round(value * 10) / 10;

let ruler = null;
function textWidth(text, font) {
  ruler = ruler || document.createElement('canvas').getContext('2d');
  ruler.font = font;
  return ruler.measureText(text).width;
}

// Where everything stands, in the units of the drawing.
function geometry(tree) {
  const firstRow = TOP + (tree.height - 1) * ROW;
  const plaqueY = firstRow + 112;
  const forkY = plaqueY + 124;
  const baseY = forkY + 92;
  return {
    w: 2 * SIDE + (tree.width - 1) * COL,
    h: baseY + 226,
    cx: SIDE + ((tree.width - 1) * COL) / 2,
    plaqueY,
    forkY,
    baseY,
    x: (node) => SIDE + node.x * COL,
    y: (node) => TOP + (tree.height - node.tier) * ROW,
    rowY: (tier) => TOP + (tree.height - tier) * ROW,
  };
}

// The name tag under a talent.
function tagOf(node) {
  const lines = wrapName(node.name);
  const width = Math.max(...lines.map((line) => textWidth(line, NAME_FONT))) + 14;
  const top = RADIUS[node.art] + (RING[node.art] || 0) + 5;
  return { lines, width, top, height: lines.length * LINE_H + 6 };
}

// A slice of a disc, for a rim in the colours of two or three values.
function slice(r, from, to) {
  const point = (deg) => `${n(r * Math.sin((deg * Math.PI) / 180))} ${n(-r * Math.cos((deg * Math.PI) / 180))}`;
  return `M0 0L${point(from)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${point(to)}Z`;
}

function rim(node, r) {
  const colours = node.werte.map((id) => `var(--${id})`);
  if (node.art === 'wissen') {
    const half = `M0 ${-r}H${r - 4}a4 4 0 0 1 4 4V${r - 4}a4 4 0 0 1 -4 4H0Z`;
    return `<rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" rx="4" class="tt-rim" style="fill:${colours[0]}"/>`
      + (colours[1] ? `<path d="${half}" class="tt-rim" style="fill:${colours[1]}"/>` : '');
  }
  if (colours.length === 1) return `<circle r="${r}" class="tt-rim" style="fill:${colours[0]}"/>`;
  const step = 360 / colours.length;
  // the first value on the left, where the eye begins
  return colours.map((colour, i) => `<path d="${slice(r, 180 + i * step, 180 + (i + 1) * step)}" class="tt-rim" style="fill:${colour}"/>`).join('')
    + `<circle r="${r}" class="tt-rim-edge"/>`;
}

function body(node) {
  const r = RADIUS[node.art];
  const ring = RING[node.art];
  let out = '';
  if (node.art === 'wipfel') out += `<circle r="${r + 20}" class="tt-glow"/>`;
  out += node.art === 'wissen'
    ? `<rect x="${-r}" y="${-r + 2}" width="${2 * r}" height="${2 * r}" rx="4" class="tt-shadow"/>`
    : `<circle cy="2" r="${r + (ring || 0)}" class="tt-shadow"/>`;
  if (ring) {
    out += `<circle r="${r + ring}" class="tt-copper"/><circle r="${r + 1.3}" class="tt-gap"/>`;
    if (node.art === 'wipfel') {
      for (let i = 0; i < 8; i += 1) {
        const a = (i * Math.PI) / 4 + Math.PI / 8;
        out += `<circle cx="${n((r + 3.5) * Math.cos(a))}" cy="${n((r + 3.5) * Math.sin(a))}" r="1.25" class="sh-rivet"/>`;
      }
    }
  }
  out += rim(node, r);
  out += node.art === 'wissen'
    ? `<rect x="${-r + 3.2}" y="${-r + 3.2}" width="${2 * r - 6.4}" height="${2 * r - 6.4}" rx="2" class="tt-face"/>`
    : `<circle r="${r - 3.4}" class="tt-face"/><circle r="${r - 5.6}" class="tt-ring"/>`;
  const e = node.art === 'wipfel' ? r * 0.56 : r * 0.5;
  const ref = node.art === 'wipfel' ? 'tt-sport' : `tt-stat-${node.werte[0]}`;
  out += `<use href="#${ref}" x="${n(-e)}" y="${n(-e)}" width="${n(2 * e)}" height="${n(2 * e)}" class="tt-emblem"/>`;
  return out;
}

function nodeMarkup(node, g, tag) {
  const lines = tag.lines.map((line, i) => `<tspan x="0" dy="${i === 0 ? 0 : LINE_H}">${esc(line)}</tspan>`).join('');
  return `<g class="tt-node${node.shared ? ' is-shared' : ''}" data-id="${node.id}" data-art="${node.art}" transform="translate(${n(g.x(node))} ${n(g.y(node))})" tabindex="0" role="button" aria-label="${esc(node.name)}">`
    + `<circle r="${RADIUS[node.art] + 15}" class="tt-hit"/>`
    + `<circle r="${RADIUS[node.art] + (RING[node.art] || 0) + 5.5}" class="tt-halo"/>`
    + `<g class="tt-body">${body(node)}</g>`
    + `<g class="tt-tag"><rect x="${n(-tag.width / 2)}" y="${tag.top}" width="${n(tag.width)}" height="${tag.height}" rx="3"/>`
    + `<text y="${tag.top + 13.2}" text-anchor="middle">${lines}</text></g>`
    + '</g>';
}

// A line from a talent up to the one that builds on it: it leaves at the
// top, arrives at the foot of the name tag. A line that passes tiers on its
// way swings over first and then climbs straight in its own lane.
function riseTo(x1, y1, x2, y2, laneFrom, yShield) {
  const end = laneFrom && laneFrom > y2 + 24 ? laneFrom : y2;
  const bend = Math.max(16, (y1 - end) * 0.55);
  // behind the name tag the line runs on up to the shield
  return `M${n(x1)} ${n(y1)}C${n(x1)} ${n(y1 - bend)} ${n(x2)} ${n(end + bend)} ${n(x2)} ${n(end)}L${n(x2)} ${n(yShield)}`;
}

function plaqueOf(zweig, g) {
  const label = zweig.name.toUpperCase();
  const width = textWidth(label, PLAQUE_FONT) + label.length * 1.5 + 26;
  return { x: SIDE + (zweig.x + (zweig.width - 1) / 2) * COL, y: g.plaqueY, width, label };
}

function drawing(tree) {
  const g = geometry(tree);
  const tags = new Map(tree.nodes.map((node) => [node.id, tagOf(node)]));
  const top = (node) => RADIUS[node.art] + (RING[node.art] || 0);
  const foot = (node) => tags.get(node.id).top + tags.get(node.id).height;

  const edges = tree.edges.map((edge, i) => {
    const lane = edge.to.parent === edge.from && edge.to.tier - edge.from.tier > 1 ? g.rowY(edge.from.tier + 1) + 58 : 0;
    const d = riseTo(g.x(edge.from), g.y(edge.from) - top(edge.from), g.x(edge.to), g.y(edge.to) + foot(edge.to), lane, g.y(edge.to) + top(edge.to));
    return `<path class="tt-edge${edge.from.zweig === edge.to.zweig ? '' : ' is-cross'}" data-edge="${i}" d="${d}"/>`;
  }).join('');

  // From the fork of the trunk a bough to the plaque of every Zweig, from
  // there twigs to the talents the Zweig begins with.
  let shade = '';
  let wood = '';
  let plaques = '';
  for (const zweig of tree.zweige) {
    const plaque = plaqueOf(zweig, g);
    const bough = `M${n(g.cx)} ${g.forkY}C${n(g.cx)} ${g.forkY - 78} ${n(plaque.x)} ${plaque.y + 96} ${n(plaque.x)} ${plaque.y + 13}`;
    shade += `<path class="tt-bough-shade" d="${bough}"/>`;
    wood += `<path class="tt-bough" d="${bough}"/>`;
    for (const node of tree.nodes.filter((nd) => nd.zweig === zweig.id && !nd.parent)) {
      const lane = node.tier > 1 ? g.rowY(1) + 58 : 0;
      const d = riseTo(plaque.x, plaque.y - 13, g.x(node), g.y(node) + foot(node), lane, g.y(node) + top(node));
      wood += `<path class="tt-twig${node.nach.length ? ' is-loose' : ''}" data-twig="${node.id}" d="${d}"/>`;
    }
    plaques += `<g class="tt-plaque" transform="translate(${n(plaque.x)} ${plaque.y})">`
      + `<rect x="${n(-plaque.width / 2)}" y="-13" width="${n(plaque.width)}" height="26" rx="3"/>`
      + `<path d="M0 -17l3.6 4l-3.6 4l-3.6 -4Z" class="tt-knot"/>`
      + `<text y="4.4" text-anchor="middle">${esc(plaque.label)}</text></g>`;
  }

  const { cx, forkY, baseY } = g;
  const trunk = `<path class="tt-trunk" d="M${cx - 5} ${forkY - 4}C${cx - 6} ${forkY + 44} ${cx - 11} ${baseY - 60} ${cx - 20} ${baseY - 18}L${cx + 20} ${baseY - 18}C${cx + 11} ${baseY - 60} ${cx + 6} ${forkY + 44} ${cx + 5} ${forkY - 4}Z"/>`
    + `<path class="tt-trunk-light" d="M${cx - 1.5} ${forkY + 6}C${cx - 2} ${forkY + 50} ${cx - 4} ${baseY - 64} ${cx - 8} ${baseY - 36}"/>`;

  // The roots: the values of the Tageswerk this sport draws on.
  const roots = tree.sport.wurzeln;
  const rootY = baseY + 158;
  let rootArt = '';
  roots.forEach((id, i) => {
    const x = cx + (i - (roots.length - 1) / 2) * 124;
    rootArt += `<path class="tt-root" style="stroke:var(--${id})" d="M${n(cx + (i - (roots.length - 1) / 2) * 10)} ${baseY + 100}C${n(cx + (i - (roots.length - 1) / 2) * 12)} ${baseY + 126} ${n(x)} ${baseY + 112} ${n(x)} ${rootY - 19}"/>`
      + `<g class="tt-rootstat" transform="translate(${n(x)} ${rootY})">`
      + `<circle cy="2" r="19" class="tt-shadow"/><circle r="19" class="tt-rim" style="fill:var(--${id})"/><circle r="15.4" class="tt-face"/>`
      + `<use href="#tt-stat-${id}" x="-9.5" y="-9.5" width="19" height="19" class="tt-emblem"/>`
      + `<text y="36" text-anchor="middle" style="fill:var(--${id})">${esc(statName(id).toUpperCase())}</text></g>`;
  });

  const base = `<ellipse cx="${cx}" cy="${baseY + 8}" rx="250" ry="118" class="tt-ember"/>`
    + trunk
    + `<svg x="${cx - 44}" y="${baseY - 44}" width="88" height="88" viewBox="0 0 56 56" overflow="visible" class="tt-rootshield">${SHIELD_INNER}</svg>`
    + `<use href="#tt-sport" x="${cx - 20}" y="${baseY - 20}" width="40" height="40" class="tt-root-emblem"/>`
    + `<text x="${cx}" y="${baseY + 68}" text-anchor="middle" class="tt-sportname">${esc(tree.sport.name)}</text>`
    + `<text x="${cx}" y="${baseY + 88}" text-anchor="middle" class="tt-motto">${esc(tree.sport.motto)}</text>`
    + rootArt
    + `<text x="${cx}" y="${rootY + 60}" text-anchor="middle" class="tt-daily">TAGESWERK</text>`;

  const symbols = STATS.map((st) => `<symbol id="tt-stat-${st.id}" viewBox="0 0 24 24">${inner(STAT_ICONS[st.id])}</symbol>`).join('')
    + `<symbol id="tt-sport" viewBox="0 0 24 24">${inner(sportIcon(tree.sport.id))}</symbol>`;
  const defs = `<defs>${symbols}`
    + '<radialGradient id="tt-ember" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#e8791f" stop-opacity="0.2"/><stop offset="1" stop-color="#e8791f" stop-opacity="0"/></radialGradient>'
    + '<radialGradient id="tt-glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0.45" stop-color="#f6a152" stop-opacity="0.34"/><stop offset="1" stop-color="#f6a152" stop-opacity="0"/></radialGradient>'
    + `<linearGradient id="tt-wood" gradientUnits="userSpaceOnUse" x1="0" y1="${baseY}" x2="0" y2="${g.plaqueY - 40}"><stop offset="0" stop-color="#a84a14"/><stop offset="0.5" stop-color="#e8791f"/><stop offset="1" stop-color="#f6a152"/></linearGradient>`
    + '</defs>';

  const nodes = tree.nodes.map((node) => nodeMarkup(node, g, tags.get(node.id))).join('');
  const markup = `${defs}<g class="tt-layer">${base}<g class="tt-wood">${shade}${wood}</g><g class="tt-edges">${edges}</g>${plaques}<g class="tt-nodes">${nodes}</g></g>`;
  return { g, markup, top };
}

// The card of a talent.
function cardOf(node, tree, places, { onPick, onClose }) {
  const zweig = tree.zweige.find((z) => z.id === node.zweig);
  const elsewhere = (places.get(node.id) || []).filter((place) => place.tree !== tree);
  const links = (title, list) => (list.length === 0 ? null : h('div', { class: 'tt-links' },
    h('p', { class: 'label' }, title),
    h('div', { class: 'tt-link-row' }, list.map((other) => h('button', {
      class: 'tt-link', 'data-stat': other.werte[0], onclick: () => onPick(other.id),
    }, other.name)))));
  return h('div', { class: 'tt-card-inner', 'data-art': node.art },
    h('button', { class: 'icon-btn tt-card-close', 'aria-label': 'Schließen', onclick: onClose }, icon(UI_ICONS.close)),
    h('p', { class: 'eyebrow' }, `${KINDS[node.art]} · ${zweig.name}`),
    h('h2', { class: 'tt-card-title' }, node.name),
    h('div', { class: 'tt-card-stats' }, node.werte.map((id) => h('span', { class: 'tt-stat', 'data-stat': id }, icon(STAT_ICONS[id]), statName(id)))),
    h('p', { class: 'tt-card-text' }, node.text),
    node.hier ? h('p', { class: 'tt-card-text' }, node.hier) : null,
    h('div', { class: 'tt-card-mark' },
      h('p', { class: 'label' }, 'Woran du es merkst'),
      h('p', {}, node.merkmal)),
    node.tageswerk ? h('p', { class: 'tt-card-daily' }, `Aus dem Tageswerk: ${node.tageswerk}`) : null,
    links('Baut auf', node.nach.map((id) => tree.byId.get(id))),
    links('Führt zu', node.next),
    elsewhere.length === 0 ? null : h('div', { class: 'tt-links' },
      h('p', { class: 'label' }, 'Auch in'),
      h('div', { class: 'tt-link-row' }, elsewhere.map((place) => h('a', {
        class: 'tt-link tt-jump', href: `#talente/${place.tree.sport.id}/${node.id}`,
      }, icon(sportIcon(place.tree.sport.id)), place.tree.sport.name)))));
}

// tree: from buildTree. places: where the shared talents stand (sharedPlaces).
// Returns the page and a way to pick a talent from outside.
export function renderTree(tree, places, { pick = null } = {}) {
  const { g, markup } = drawing(tree);
  const world = { x: 0, y: 0, w: g.w, h: g.h };

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'tt-svg');
  svg.innerHTML = markup;
  const layer = svg.querySelector('.tt-layer');
  const nodeEls = new Map([...svg.querySelectorAll('.tt-node')].map((el) => [el.dataset.id, el]));
  const edgeEls = [...svg.querySelectorAll('.tt-edge')].map((el) => ({ el, edge: tree.edges[Number(el.dataset.edge)] }));
  const twigEls = [...svg.querySelectorAll('.tt-twig')];

  const card = h('aside', { class: 'tt-card', hidden: true });
  const zoom = h('div', { class: 'tt-zoom' },
    h('button', { class: 'icon-btn', 'aria-label': 'Näher', onclick: () => { fitted = null; pz.zoomBy(1.4); } }, '+'),
    h('button', { class: 'icon-btn', 'aria-label': 'Weiter weg', onclick: () => { fitted = null; pz.zoomBy(1 / 1.4); } }, '−'));
  const stage = h('div', { class: 'tt-stage' }, svg, zoom, card);

  let fitted = 'start';   // what the frame was last fitted to, until a finger moves it
  let selected = null;

  const pz = panZoom(stage, {
    minScale: 0.08,
    maxScale: 1.8,
    onChange: (view) => {
      layer.setAttribute('transform', `translate(${n(view.x)} ${n(view.y)}) scale(${Math.round(view.k * 1000) / 1000})`);
      svg.classList.toggle('is-far', view.k < FAR);
    },
    onMove: () => { fitted = null; },
  });
  pz.setBounds(world);

  // The part of the frame the card leaves free.
  function freeArea() {
    if (card.hidden) return {};
    const frame = stage.getBoundingClientRect();
    const box = card.getBoundingClientRect();
    return box.width > frame.width * 0.7 ? { bottom: frame.bottom - box.top + 4 } : { right: frame.right - box.left + 4 };
  }

  function boxOf(zweigId) {
    if (zweigId === 'all') return world;
    if (zweigId === 'start') {
      // the tree in its full height around the trunk; on a slim screen the
      // outer Zweige lie to the left and right of the frame
      const { w, h: height } = pz.size();
      const wide = Math.min(world.w, (world.h * w) / Math.max(1, height));
      return { x: g.cx - wide / 2, y: 0, w: wide, h: world.h };
    }
    const zweig = tree.zweige.find((z) => z.id === zweigId);
    const x = SIDE + zweig.x * COL - 70;
    const y = g.rowY(zweig.top) - 56;
    return { x, y, w: (zweig.width - 1) * COL + 140, h: g.plaqueY + 34 - y };
  }

  function fit(what, animate = true) {
    fitted = what;
    const whole = what === 'all' || what === 'start';
    const box = boxOf(what);
    const free = freeArea();
    const { w, h: height } = pz.size();
    const wide = w - (free.right || 0);
    const high = height - (free.bottom || 0);
    // A Zweig is shown large enough to read; if it is taller than the frame,
    // its foot stands at the lower edge and the rest is a swipe away.
    if (!whole && Math.min((wide - 12) / box.w, (high - 12) / box.h) < READ_LEAST) {
      pz.bring({ x: box.x + box.w / 2, y: box.y + box.h }, { x: wide / 2, y: high - 8 }, READ_LEAST, animate);
      return;
    }
    pz.fit(box, { pad: whole ? 10 : 6, most: whole ? 1 : 1.05, least: 0.08, animate, free });
  }

  // Bring a talent into the free part of the frame, near enough to read.
  function reveal(node) {
    const { w, h: height } = pz.size();
    const free = freeArea();
    const area = { left: 0, top: 0, right: w - (free.right || 0), bottom: height - (free.bottom || 0) };
    const point = { x: g.x(node), y: g.y(node) + 14 };
    const at = pz.toScreen(point);
    const k = pz.view.k < 0.7 ? READ : pz.view.k;
    const inside = at.x > area.left + 70 && at.x < area.right - 70 && at.y > area.top + 60 && at.y < area.bottom - 80;
    if (inside && k === pz.view.k) return;
    fitted = null;
    pz.bring(point, { x: (area.left + area.right) / 2, y: (area.top + area.bottom) / 2 }, k);
  }

  function select(id, { show = true } = {}) {
    selected = id ? tree.byId.get(id) || null : null;
    const path = selected ? pathTo(selected, tree.byId) : new Set();
    svg.classList.toggle('has-pick', Boolean(selected));
    for (const [nodeId, el] of nodeEls) {
      el.classList.toggle('is-picked', selected?.id === nodeId);
      el.classList.toggle('on-path', path.has(nodeId));
      el.classList.toggle('is-next', Boolean(selected?.next.some((next) => next.id === nodeId)));
    }
    for (const { el, edge } of edgeEls) el.classList.toggle('on-path', path.has(edge.from.id) && path.has(edge.to.id));
    for (const el of twigEls) el.classList.toggle('on-path', path.has(el.dataset.twig) && tree.byId.get(el.dataset.twig).nach.length === 0);
    card.hidden = !selected;
    card.replaceChildren();
    if (!selected) return;
    card.append(cardOf(selected, tree, places, { onPick: (other) => select(other), onClose: () => select(null) }));
    card.scrollTop = 0;
    if (show) requestAnimationFrame(() => reveal(selected));
  }

  svg.addEventListener('click', (e) => {
    if (pz.wasDragged()) return;
    const el = e.target.closest?.('.tt-node');
    if (el) select(el.dataset.id);
    else if (selected) select(null);
  });
  svg.addEventListener('keydown', (e) => {
    const el = e.target.closest?.('.tt-node');
    if (!el || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    select(el.dataset.id);
  });
  // moving and zooming begins on the drawing, not on the card or the buttons
  for (const el of [card, zoom]) el.addEventListener('pointerdown', (e) => e.stopPropagation());
  card.addEventListener('wheel', (e) => e.stopPropagation());

  // The frame gets its size once it is on the page; it is fitted then, and
  // again whenever its size changes (turning the iPad) while nothing was moved.
  let sized = false;
  new ResizeObserver(() => {
    if (stage.clientWidth === 0) return;
    if (!sized) {
      sized = true;
      fit('start', false);
      if (pick && tree.byId.has(pick)) select(pick);
    } else if (fitted) fit(fitted, false);
  }).observe(stage);

  const chips = h('div', { class: 'chips tt-chips' },
    h('a', { class: 'chip tt-back', href: '#talente' }, icon(UI_ICONS.chevron), 'Krone'),
    h('button', { class: 'chip', onclick: () => fit('all') }, 'Ganzer Baum'),
    tree.zweige.map((zweig) => h('button', { class: 'chip', onclick: () => fit(zweig.id) }, zweig.name)));

  const el = h('section', { class: 'view talent-view tt-view' },
    viewHead('Talentbaum', tree.sport.name),
    chips,
    stage);
  return { el, select };
}
