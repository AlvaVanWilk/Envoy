// Talentbaum: turns the list of a sport into a tree that can be drawn.
//
// A sport (see sportarten/) is a list of Zweige, each a list of talents. A
// talent names what it builds on (`nach`) and its Schranke, the standard in
// numbers that has to be reached. From `nach` alone the tree is laid out:
// how high a talent sits (its tier) and where it stands in its Zweig.
// A talent that several sports share is written once (gemeinsam.js) and only
// placed in a sport (`teil`), with what it builds on there.
//
// Nothing here touches the page, so the tests can check every tree.

// grundlage: something that is trained (strength, endurance, mobility);
// technik: something one learns to do; meilenstein: a test on the way;
// wipfel: the top of a line.
export const KINDS = {
  grundlage: 'Grundlage',
  technik: 'Technik',
  meilenstein: 'Meilenstein',
  wipfel: 'Wipfel',
};
export const STAT_IDS = ['kraft', 'ausdauer', 'beweglichkeit', 'gelassenheit'];

// The name of a talent under its shield: at most two short lines, about
// equally long, so that a number keeps its unit („Schwung“ / „16 kg“).
export const LABEL_LINE = 16;
export function wrapName(name) {
  // break at spaces and after hyphens
  const words = name.split(/(?<=-)|\s+/).filter(Boolean);
  const join = (list) => list.reduce((line, word) => (line && !line.endsWith('-') ? `${line} ${word}` : line + word), '');
  if (name.length <= LABEL_LINE || words.length === 1) return [join(words)];
  // two lines: the break that leaves the longer one as short as possible
  let best = null;
  for (let i = 1; i < words.length; i += 1) {
    const lines = [join(words.slice(0, i)), join(words.slice(i))];
    const longest = Math.max(lines[0].length, lines[1].length);
    if (!best || longest < best.longest) best = { lines, longest };
  }
  if (best.longest <= LABEL_LINE + 3) return best.lines;
  // longer than two lines hold: line by line
  const lines = [];
  for (const word of words) {
    const last = lines[lines.length - 1];
    const glue = last && !last.endsWith('-') ? ' ' : '';
    if (last !== undefined && (last + glue + word).length <= LABEL_LINE) lines[lines.length - 1] = last + glue + word;
    else lines.push(word);
  }
  return lines;
}

// All talents of a sport with their content filled in.
function resolve(sport, shared) {
  const nodes = [];
  for (const zweig of sport.zweige) {
    for (const entry of zweig.knoten) {
      const base = entry.teil ? shared[entry.teil] : entry;
      if (!base) throw new Error(`${sport.id}: „${entry.teil}“ steht nicht in gemeinsam.js`);
      nodes.push({
        id: entry.teil || entry.id,
        sport: sport.id,
        zweig: zweig.id,
        name: base.name,
        art: base.art,
        werte: base.werte,
        text: base.text,
        schranke: base.schranke,       // what has to be reached, in numbers (schranke.js)
        zusatz: base.zusatz || null,   // a few words that belong to the Schranke („je Seite“)
        // only where a talent differs from the rule of its kind (progress.js)
        mal: base.mal || null,
        abstand: base.abstand || null,
        halt: base.halt || null,
        koennen: Boolean(base.koennen),
        tageswerk: base.tageswerk || null,
        hier: entry.hier || null,
        shared: Boolean(entry.teil),
        nach: entry.nach || [],
        minTier: entry.stufe || 1,
      });
    }
  }
  return nodes;
}

// How high each talent sits: one tier above the highest it builds on.
function setTiers(nodes, byId, sportId) {
  const visiting = new Set();
  const visit = (node) => {
    if (node.tier) return node.tier;
    if (visiting.has(node.id)) throw new Error(`${sportId}: „${node.id}“ baut im Kreis auf sich selbst auf`);
    visiting.add(node.id);
    let tier = node.minTier;
    for (const id of node.nach) {
      const before = byId.get(id);
      if (!before) throw new Error(`${sportId}: „${node.id}“ baut auf „${id}“ auf, das es in dieser Sportart nicht gibt`);
      tier = Math.max(tier, visit(before) + 1);
    }
    visiting.delete(node.id);
    node.tier = tier;
    return tier;
  };
  nodes.forEach(visit);
}

// --- where a talent stands in its Zweig -----------------------------------
// A tidy tree: every talent stands in the middle under what grows out of it,
// and neighbouring parts move together as close as they can without touching.
// A shape is a part of the tree: where its talents stand (xs) and, per tier,
// its left and right edge (lo, hi).

function shiftShape(shape, dx) {
  for (const [id, x] of shape.xs) shape.xs.set(id, x + dx);
  for (const [tier, x] of shape.lo) shape.lo.set(tier, x + dx);
  for (const [tier, x] of shape.hi) shape.hi.set(tier, x + dx);
}

function mergeShapes(a, b) {
  for (const [id, x] of b.xs) a.xs.set(id, x);
  for (const [tier, x] of b.lo) a.lo.set(tier, Math.min(x, a.lo.get(tier) ?? x));
  for (const [tier, x] of b.hi) a.hi.set(tier, Math.max(x, a.hi.get(tier) ?? x));
  return a;
}

// How far b has to move to stand to the right of a.
function shiftBeside(a, b) {
  let dx = -Infinity;
  for (const [tier, left] of b.lo) {
    if (a.hi.has(tier)) dx = Math.max(dx, a.hi.get(tier) + 1 - left);
  }
  if (dx > -Infinity) return dx;
  // no tier in common: beside each other all the same
  return Math.max(...a.hi.values()) + 1 - Math.min(...b.lo.values());
}

function reserve(shape, tier, x) {
  shape.lo.set(tier, Math.min(x, shape.lo.get(tier) ?? x));
  shape.hi.set(tier, Math.max(x, shape.hi.get(tier) ?? x));
}

function layoutZweig(nodes) {
  const kids = new Map(nodes.map((n) => [n.id, []]));
  const roots = [];
  for (const node of nodes) (node.parent ? kids.get(node.parent.id) : roots).push(node);

  // The part of the tree that grows out of a talent, the talent itself at 0.
  const grow = (node) => {
    let all = null;
    const at = [];
    for (const kid of kids.get(node.id)) {
      const part = grow(kid);
      // a line that passes tiers on its way up keeps them free
      for (let tier = node.tier + 1; tier < kid.tier; tier += 1) reserve(part, tier, 0);
      const dx = all ? shiftBeside(all, part) : 0;
      shiftShape(part, dx);
      at.push(dx);
      all = all ? mergeShapes(all, part) : part;
    }
    const shape = all || { xs: new Map(), lo: new Map(), hi: new Map() };
    if (all) shiftShape(shape, -(at[0] + at[at.length - 1]) / 2);
    shape.xs.set(node.id, 0);
    reserve(shape, node.tier, 0);
    return shape;
  };

  let all = null;
  for (const root of roots) {
    const part = grow(root);
    // the twig from the foot of the Zweig up to the talent keeps its way free
    for (let tier = 1; tier < root.tier; tier += 1) reserve(part, tier, 0);
    if (all) shiftShape(part, shiftBeside(all, part));
    all = all ? mergeShapes(all, part) : part;
  }
  const left = Math.min(...all.xs.values());
  const right = Math.max(...all.xs.values());
  for (const node of nodes) node.x = all.xs.get(node.id) - left;
  return right - left + 1;
}

// Space between two Zweige, in columns.
const ZWEIG_GAP = 0.7;

// A sport as a tree: its talents with tier and x (in columns from the left),
// its Zweige with their place, and the lines between the talents.
export function buildTree(sport, shared = {}) {
  const nodes = resolve(sport, shared);
  const byId = new Map();
  for (const node of nodes) {
    if (byId.has(node.id)) throw new Error(`${sport.id}: „${node.id}“ steht zweimal im Baum`);
    byId.set(node.id, node);
  }
  setTiers(nodes, byId, sport.id);

  // Within its Zweig a talent hangs on the first talent it builds on there.
  for (const node of nodes) {
    node.parent = node.nach.map((id) => byId.get(id)).find((p) => p.zweig === node.zweig) || null;
  }

  let offset = 0;
  const zweige = sport.zweige.map((zweig) => {
    const own = nodes.filter((n) => n.zweig === zweig.id);
    let width = layoutZweig(own);
    // a slim Zweig still needs room for the plaque with its name
    const room = (zweig.name.length * 10.4 + 40) / 108 - ZWEIG_GAP;
    if (width < room) {
      for (const node of own) node.x += (room - width) / 2;
      width = room;
    }
    for (const node of own) node.x += offset;
    const placed = { id: zweig.id, name: zweig.name, x: offset, width, top: Math.max(...own.map((n) => n.tier)), count: own.length };
    offset += width + ZWEIG_GAP;
    return placed;
  });

  const edges = nodes.flatMap((node) => node.nach.map((id) => ({ from: byId.get(id), to: node })));
  for (const node of nodes) node.next = [];
  for (const edge of edges) edge.from.next.push(edge.to);

  return {
    sport,
    nodes,
    byId,
    zweige,
    edges,
    width: offset - ZWEIG_GAP,
    height: Math.max(...nodes.map((n) => n.tier)),
  };
}

// Everything a talent builds on, down to the roots (the talent itself included).
export function pathTo(node, byId) {
  const seen = new Set();
  const walk = (n) => {
    if (seen.has(n.id)) return;
    seen.add(n.id);
    n.nach.forEach((id) => walk(byId.get(id)));
  };
  walk(node);
  return seen;
}

// --- all sports together ---------------------------------------------------

// In which sports a shared talent stands.
export function sharedPlaces(trees) {
  const places = new Map();
  for (const tree of trees) {
    for (const node of tree.nodes) {
      if (!node.shared) continue;
      if (!places.has(node.id)) places.set(node.id, []);
      places.get(node.id).push({ tree, node });
    }
  }
  return places;
}

// The crown seen from above: every sport a sector of the circle, the tiers
// as rings from the trunk outwards. Angles in degrees, clockwise from the top;
// r from 0 (first tier) to 1 (the rim).
const SECTOR_BASE = 2.4;  // columns every sport gets on top, however slim its tree
const SECTOR_GAP = 1.3;   // columns of air between two sports

export function crownLayout(trees) {
  const total = trees.reduce((sum, tree) => sum + tree.width + SECTOR_BASE + SECTOR_GAP, 0);
  const tiers = Math.max(...trees.map((tree) => tree.height));
  const perColumn = 360 / total;
  let column = 0;
  const sectors = trees.map((tree) => {
    const from = (column + SECTOR_GAP / 2) * perColumn;
    const span = (tree.width + SECTOR_BASE) * perColumn;
    column += tree.width + SECTOR_BASE + SECTOR_GAP;
    // the tree keeps its proportions and stands in the middle of its sector
    const angleOf = (x) => from + ((x + 0.5 + SECTOR_BASE / 2) * perColumn);
    // every tree fills its sector almost to the rim, a taller one a little more
    const reach = 0.8 + (0.2 * tree.height) / tiers;
    const radiusOf = (tier) => (tree.height > 1 ? (reach * (tier - 1)) / (tree.height - 1) : 0);
    return {
      tree,
      from,
      to: from + span,
      mid: from + span / 2,
      reach: radiusOf(tree.height),
      zweige: tree.zweige.map((zweig) => ({ id: zweig.id, angle: angleOf(zweig.x + (zweig.width - 1) / 2) })),
      points: new Map(tree.nodes.map((n) => [n.id, { angle: angleOf(n.x), r: radiusOf(n.tier) }])),
    };
  });
  return { sectors, perColumn, tiers };
}
