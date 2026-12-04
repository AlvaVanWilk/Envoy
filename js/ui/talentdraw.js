// Talentbaum: draws the grove and its trees onto a canvas.
//
// Every sport is a tree of its own, and they stand side by side (so wished:
// nothing grows out of one middle). A tree shows only what is unlocked: the
// talents that can be worked at are buds, what is begun or mastered carries
// leaves, and what builds on a talent unfolds once it is reached. So a tree
// that is cared for grows taller and fuller, and one that is never touched
// stays a sprout.
//
// There are two pictures, and the one grows into the other:
//   the grove   all trees at once, in beds one behind the other, the untouched
//               ones as sprouts; drawn as large as the frame allows, so a
//               young grove is seen from close by and a grown one from afar
//   a tree      one sport filling the frame, its talents on a loose grid, the
//               first row above the trunk. When it is taller than the frame,
//               `climb` says how far up one looks (0: the foot, 1: the top).
// `s` says how far one has stepped up to a tree (0: the grove, 1: a tree),
// `at` which tree stands in the frame (its index; between two while wiping).
//
// Every talent has two places, one in the grove and one on the sheet of its
// tree; what is drawn lies between them, as far as `s` says.

import { sportIcon } from './sporticons.js';
import { talentSign } from './talentglyphs.js';
import { COLS, nameLines, plainName } from '../talents/tree.js';

// a sheet
const TOP_ROOM = 62;          // px above the talents, for the shield of the sport
const FOOT_ROOM = 66;         // px below them, for the trunk and the ground
const TRUNK = 48;             // px from the ground up to where the trunk forks
const PY_LEAST = 92;          // px a row needs at least, for a shield and two lines of its name
// the grove
const EARTH = 46;             // px of ground below a bed, for the shields and names of the sports
const SPROUT = 0.5;           // how small a tree stands there that nothing was done at yet
const UNIT_MOST = 44;         // px a row of a tree takes in the grove, at most
const UNIT_LEAST = 6;

const BIG = { talent: 1, gross: 1.16, meister: 1.3, pruefung: 1.36 };
const COLOURS = { kraft: '#f08a3e', ausdauer: '#a8c48a', beweglichkeit: '#74b5c4', gelassenheit: '#aaa4e2' };
// leaves in the colour of the value of their talent, a light and a dark one
const LEAVES = {
  kraft: ['#dc9450', '#b06e33'], ausdauer: ['#a3c283', '#74975a'],
  beweglichkeit: ['#7bb9c6', '#4f8d9b'], gelassenheit: ['#aca6e0', '#7f78b8'],
};
const WILTED = ['#8c9c9c', '#66777a'];
const SEPAL = '#8fb07a';
const PETAL = '#f6dcc6';
const BARK = '#96592c';
const BARK_DARK = '#3a2214';
const BARK_LIGHT = 'rgba(232,170,110,0.35)';
const GOLD = '#f2c14e';
const FROST = '#9fc3cc';      // the Etappen of a talent grown cold
const GOLD_BRIGHT = '#fff0b8';
const COPPER_BRIGHT = '#f6a152';
const WOOD = '#c9651b';
const IVORY = '#f3e9d8';
const SIGN = { ivory: '#e9dfcb', dim: '#8399a0', gold: '#fff0b8' };
const NAME_FONT = (px) => `${px}px -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif`;
const SPORT_FONT = '600 11px Cinzel, Optima, Palatino, Georgia, serif';
export const FLIGHT_MS = 1500;
export const GROW_MS = 1300;   // a bud unfolding: its twig first, then the bud

const smooth = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
// a number between 0 and 1 that belongs to a word, always the same
const chance = (text) => {
  let n = 2166136261;
  for (let i = 0; i < text.length; i += 1) n = Math.imul(n ^ text.charCodeAt(i), 16777619);
  return ((n >>> 0) % 10007) / 10007;
};

// --- the scene: everything that is drawn, prepared once ---------------------------

export function buildScene(all) {
  const places = new Map();        // talent id -> its places in the trees
  const sports = all.trees.map((tree, index) => {
    const byId = new Map();
    const nodes = tree.nodes.map((node) => {
      // nothing grows on a ruler: every talent stands a little off its place (a Prüfung stays in the middle)
      const loose = node.art === 'pruefung' ? 0 : 1;
      const item = {
        node,
        id: node.id,
        sport: tree.sport.id,
        gx: node.x - (COLS - 1) / 2 + loose * (chance(`${tree.sport.id}/${node.id}/x`) - 0.5) * 0.26,
        gy: node.y + loose * (chance(`${tree.sport.id}/${node.id}/y`) - 0.5) * 0.1,
        seed: chance(node.id),
        stem: null,
        x: 0, y: 0, size: 0, shown: false, open: false,
      };
      byId.set(node.id, item);
      if (!places.has(node.id)) places.set(node.id, []);
      places.get(node.id).push(item);
      return item;
    });
    // the branch of a talent grows out of one of the talents it builds on: the highest, then the nearest
    for (const item of nodes) {
      const drawn = item.node.needs.filter((need) => need.drawn).map((need) => byId.get(need.id));
      drawn.sort((a, b) => b.node.y - a.node.y || Math.abs(a.gx - item.gx) - Math.abs(b.gx - item.gx));
      item.stem = drawn[0] || null;
    }
    return {
      id: tree.sport.id,
      tree,
      index,
      nodes,
      byId,
      // what else a talent builds on: a tendril
      tendrils: tree.edges.map((edge) => ({ a: byId.get(edge.from.id), b: byId.get(edge.to.id), rang: edge.rang }))
        .filter((edge) => edge.b.stem !== edge.a),
      tip: null,
      slot: null,
    };
  });
  return { sports, places, byId: new Map(sports.map((sport) => [sport.id, sport])) };
}

// --- where things lie ----------------------------------------------------------------

// view: { w, h, s, at, lift, climb } → the same with what follows from it.
// lift: px the sheet is pushed up (on a phone, to keep a talent above its card)
export function frameOf(view) {
  return { ...view, e: smooth(0, 1, view.s) };
}

// The grove: where every tree stands. The trees fill beds from left to right,
// one bed behind (above) the other, as large as the frame lets them be.
// sizeOf(sport) → 1, or SPROUT for a tree nothing was done at; rowsOf(sport) → its rows that are grown
// → { unit, beds: [ground], slots: [{ mid, half, unit, ground }] }
export function groveOf(f, scene, sizeOf, rowsOf) {
  const shapes = scene.sports.map((sport) => {
    const z = sizeOf(sport);
    return { z, w: (COLS + 0.7) * z, h: (Math.max(1, rowsOf(sport)) + 1.7) * z };
  });
  const pack = (unit) => {
    const beds = [];
    for (const shape of shapes) {
      let bed = beds[beds.length - 1];
      if (!bed || bed.width + shape.w * unit > f.w - 12) { bed = { shapes: [], width: 0, height: 0 }; beds.push(bed); }
      bed.shapes.push(shape);
      bed.width += shape.w * unit;
      bed.height = Math.max(bed.height, shape.h * unit);
    }
    return { beds, total: beds.reduce((sum, bed) => sum + bed.height + EARTH, 0) };
  };
  // the largest size at which all beds fit
  let unit = UNIT_LEAST;
  let most = UNIT_MOST;
  if (pack(most).total <= f.h - 10) unit = most;
  else for (let i = 0; i < 16; i += 1) { const mid = (unit + most) / 2; if (pack(mid).total <= f.h - 10) unit = mid; else most = mid; }
  const { beds, total } = pack(unit);
  const spare = Math.max(0, f.h - 4 - total) / (beds.length + 1);
  const slots = [];
  let y = 0;
  for (const bed of beds) {
    y += spare + bed.height;
    let x = (f.w - bed.width) / 2;
    bed.ground = y;
    for (const shape of bed.shapes) {
      const half = (shape.w * unit) / 2;
      slots.push({ mid: x + half, half, unit: unit * shape.z, ground: y + (slots.length % 2 ? 3 : -2) });
      x += 2 * half;
    }
    y += EARTH;
  }
  return { unit, beds: beds.map((bed) => bed.ground), slots };
}

// The sheet of a tree: how large a place of its grid is and where it lies.
// rows: how many rows of it are grown (it may lie between two numbers while it grows).
// off: how many sheets to the right of the frame it lies (0: in it)
// over: px it is taller than the frame (0: it fits; then it stands on the ground of the frame)
export function sheetOf(f, sport, rows = 1) {
  const off = Math.max(-2, Math.min(2, sport.index - f.at));
  const avail = f.h - TOP_ROOM - FOOT_ROOM;
  const px = Math.min(160, (f.w - 12) / COLS);
  const py = Math.min(132, Math.max(Math.min(PY_LEAST, avail / 4), avail / rows));
  const over = Math.max(0, py * rows - avail);
  const climb = Math.max(0, Math.min(1, f.climb ?? 1));
  const top = TOP_ROOM + (over > 0 ? -over * (1 - climb) : avail - py * rows) - (f.lift || 0);
  // A place holds a shield with its ring of ranks and, below it, its name:
  // one line where the places are wide, two where they are narrow.
  const name = px >= 118 ? 17 : 28;
  const foot = top + py * rows;
  return {
    off, px, py, rows, top, over, foot,
    mid: f.w / 2 + off * f.w,
    ground: foot + TRUNK,
    R: Math.max(11, Math.min(23, px * 0.25, (py - name - 10) / 3.16)),
  };
}
const sheetAt = (sh, item) => [sh.mid + item.gx * sh.px, sh.top + (sh.rows - 1 - item.gy) * sh.py + sh.R * 1.58 + 5];
const groveAt = (slot, item) => [slot.mid + item.gx * slot.unit, slot.ground - slot.unit * (1.35 + item.gy)];

// Where a talent is drawn and how large: between its place in the grove
// (slot) and its place on the sheet of its tree (sh), as far as one has stepped up.
export function placeOf(f, slot, sh, item) {
  const big = BIG[item.node.art];
  const [x, y] = mix(groveAt(slot, item), sheetAt(sh, item), f.e);
  return [x, y, lerp(Math.max(1.6, slot.unit * 0.21 * big), sh.R * big, f.e)];
}

// --- emblems as small pictures ----------------------------------------------------

const pictures = new Map();
function picture(key, markup, colour, onLoad) {
  if (!pictures.has(key)) {
    const body = markup.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="96" height="96" fill="${colour}" color="${colour}">`
      + `<style>.eng{stroke:rgba(4,14,16,.75)}.eng-fill{fill:rgba(4,14,16,.75)}</style>${body}</svg>`;
    const img = new Image();
    img.onload = () => { img.ready = true; onLoad(); };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    pictures.set(key, img);
  }
  return pictures.get(key);
}
function emblem(ctx, img, x, y, half) {
  if (img.ready) ctx.drawImage(img, x - half, y - half, 2 * half, 2 * half);
}

// --- parts of the picture -----------------------------------------------------------

function disc(ctx, x, y, r) {
  ctx.moveTo(x + r, y);
  ctx.arc(x, y, r, 0, 2 * Math.PI);
}

// A branch from p up to q: the four points of its curve. It leaves and
// arrives upright and bows a little to one side on its way (bow: -1 to 1).
function branchOf(p, q, bow = 0) {
  const reach = 0.5 * (p[1] - q[1]);
  const side = bow * Math.min(Math.abs(reach) * 0.5, 22 + Math.abs(q[0] - p[0]) * 0.2);
  return [p, [p[0] + side, p[1] - reach], [q[0] + side * 0.6, q[1] + reach], q];
}
// A limb from where the trunk forks to a talent of the first row: it sets out
// upwards, leans out and reaches the talent from below.
function armOf(fork, to) {
  const dx = to[0] - fork[0];
  const dy = fork[1] - to[1];
  return [fork, [fork[0] + dx * 0.12, fork[1] - dy * 0.55], [to[0] - dx * 0.3, to[1] + dy * 0.55], to];
}
const bowOf = (item) => 2 * chance(`bow${item.id}`) - 1;
// Points along a curve, from its start as far as `upTo` (1: all of it).
function curvePoints([p, c1, c2, q], upTo = 1, points = []) {
  const steps = Math.max(2, Math.round(14 * upTo));
  for (let i = points.length ? 1 : 0; i <= steps; i += 1) {
    const s = (i / steps) * upTo;
    const t = 1 - s;
    points.push([
      t * t * t * p[0] + 3 * t * t * s * c1[0] + 3 * t * s * s * c2[0] + s * s * s * q[0],
      t * t * t * p[1] + 3 * t * t * s * c1[1] + 3 * t * s * s * c2[1] + s * s * s * q[1],
    ]);
  }
  return points;
}
function trace(ctx, points) {
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
}

// Bright strokes that wander along the line just drawn, like sap running through it.
function flow(ctx, time, width) {
  ctx.save();
  ctx.setLineDash([7, 21]);
  ctx.lineDashOffset = -(time / 28) % 28;
  ctx.strokeStyle = GOLD_BRIGHT;
  ctx.lineWidth = Math.max(0.8, width * 0.55);
  ctx.stroke();
  ctx.restore();
}

// One leaf: pointed at both ends, lying along `angle`.
function leaf(ctx, x, y, length, angle) {
  const dx = Math.cos(angle) * length;
  const dy = Math.sin(angle) * length;
  const nx = -dy * 0.36;
  const ny = dx * 0.36;
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + dx * 0.5 + nx, y + dy * 0.5 + ny, x + dx, y + dy);
  ctx.quadraticCurveTo(x + dx * 0.5 - nx, y + dy * 0.5 - ny, x, y);
}

// The leaves of a talent: the more of its Etappen are taken, the more of them.
// A talent grown cold lets them hang, pale.
function foliage(ctx, item, x, y, R, look) {
  const { share, kalt, time, grown, far } = look;
  const count = Math.round((kalt ? 3 : 4) + 6 * share * (kalt ? 0.4 : 1));
  const tones = kalt ? WILTED : LEAVES[item.node.wert];
  const size = R * (0.95 + 0.5 * far) * grown;
  for (const tone of [1, 0]) {
    ctx.beginPath();
    for (let i = tone; i < count; i += 2) {
      // around the talent, most of them above it
      const turn = item.seed * 6.283 + i * 2.39996;
      const away = R * (1.05 + 0.5 * chance(`${item.id}${i}`));
      const lx = x + Math.cos(turn) * away;
      const ly = y + Math.sin(turn) * away * 0.8 - R * 0.35;
      const sway = kalt ? 0 : 0.09 * Math.sin(time / 900 + item.seed * 40 + i);
      const angle = kalt ? Math.PI / 2 + (chance(`${i}${item.id}`) - 0.5) * 0.9 : turn + sway;
      leaf(ctx, lx, ly, size, angle);
    }
    ctx.fillStyle = tones[tone];
    ctx.fill();
  }
}

// A Prüfung passed: a blossom behind its shield.
function blossom(ctx, x, y, R, grown) {
  ctx.beginPath();
  for (let i = 0; i < 7; i += 1) {
    const a = -Math.PI / 2 + (i / 7) * 2 * Math.PI;
    leaf(ctx, x + Math.cos(a) * R * 0.7, y + Math.sin(a) * R * 0.7, R * 1.25 * grown, a);
  }
  ctx.fillStyle = PETAL;
  ctx.fill();
}

// A talent as a shield of stone with its sign. Around it its ranks: a ring in
// as many parts as it has ranks, the ones taken in gold.
function medal(ctx, item, x, y, R, look) {
  const { node } = item;
  const { rank, state, kann, kalt, time, images } = look;
  const max = node.raenge.length;
  const done = rank >= max;
  const closed = state === 'zu' && rank === 0;
  const u = R / 17;
  ctx.beginPath(); disc(ctx, x, y + 2 * u, R + 5.4 * u); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill();
  // the ranks
  const ringR = R + 4.6 * u;
  const part = (2 * Math.PI) / max;
  const gap = max > 1 ? Math.min(0.2, 5 / ringR) : 0;
  ctx.lineWidth = 3.1 * u;
  ctx.lineCap = 'butt';
  for (let i = 0; i < max; i += 1) {
    ctx.beginPath();
    ctx.arc(x, y, ringR, -Math.PI / 2 + i * part + gap / 2, -Math.PI / 2 + (i + 1) * part - gap / 2);
    if (i < rank) ctx.strokeStyle = kalt ? FROST : GOLD;
    else if (i === rank && kann) ctx.strokeStyle = `rgba(243,233,216,${0.5 + 0.4 * Math.sin(time / 380)})`;
    else ctx.strokeStyle = closed ? '#22343a' : '#5d3d22';
    ctx.stroke();
  }
  ctx.lineCap = 'round';
  // the rim
  const rim = ctx.createLinearGradient(x - R, y - R, x + R, y + R);
  if (done) { rim.addColorStop(0, '#fff3c4'); rim.addColorStop(0.4, GOLD); rim.addColorStop(1, '#7a5a12'); }
  else if (closed) { rim.addColorStop(0, '#6d5136'); rim.addColorStop(1, '#2c1f14'); }
  else { rim.addColorStop(0, '#fbc590'); rim.addColorStop(0.35, '#ec7d27'); rim.addColorStop(1, '#461805'); }
  ctx.beginPath(); disc(ctx, x, y, R); ctx.fillStyle = rim; ctx.fill();
  // the face of stone
  ctx.beginPath(); disc(ctx, x, y, R - 2.6 * u);
  const face = ctx.createRadialGradient(x - R * 0.3, y - R * 0.4, R * 0.1, x, y, R);
  face.addColorStop(0, done ? '#6b6a4a' : closed ? '#33484d' : '#557a80');
  face.addColorStop(0.6, done ? '#3d3f2c' : closed ? '#213237' : '#30494f');
  face.addColorStop(1, '#172a2f');
  ctx.fillStyle = face; ctx.fill();
  // its value: a fine ring in its colour
  ctx.beginPath(); disc(ctx, x, y, R - 4.3 * u);
  ctx.strokeStyle = COLOURS[node.wert]; ctx.lineWidth = 1.1 * u;
  ctx.globalAlpha *= closed ? 0.3 : 0.85; ctx.stroke(); ctx.globalAlpha /= closed ? 0.3 : 0.85;
  emblem(ctx, images.sign(node.zeichen, done ? 'gold' : closed ? 'dim' : 'ivory'), x, y, R * 0.56);
  // a masterpiece wears a second ring, a Prüfung a ring of beads
  if (node.art === 'meister') {
    ctx.beginPath(); disc(ctx, x, y, ringR + 4.4 * u);
    ctx.strokeStyle = done ? GOLD : closed ? '#3a2a1c' : WOOD; ctx.lineWidth = 1.2 * u; ctx.stroke();
  } else if (node.art === 'pruefung') {
    ctx.fillStyle = done ? GOLD : closed ? '#3a2a1c' : COPPER_BRIGHT;
    ctx.beginPath();
    for (let i = 0; i < 16; i += 1) {
      const a = (i / 16) * 2 * Math.PI;
      disc(ctx, x + Math.cos(a) * (ringR + 5 * u), y + Math.sin(a) * (ringR + 5 * u), 1.3 * u);
    }
    ctx.fill();
  }
  return ringR + (node.art === 'meister' || node.art === 'pruefung' ? 6 * u : 1.6 * u);
}

// The shield of a sport, with a ring that tells how much of it is mastered.
function crest(ctx, sport, x, y, R, share, on, images) {
  ctx.beginPath(); disc(ctx, x, y + 1.5, R); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fill();
  const rim = ctx.createLinearGradient(x - R, y - R, x + R, y + R);
  rim.addColorStop(0, '#fbc590'); rim.addColorStop(0.35, '#ec7d27'); rim.addColorStop(1, '#461805');
  ctx.beginPath(); disc(ctx, x, y, R); ctx.fillStyle = rim; ctx.fill();
  ctx.beginPath(); disc(ctx, x, y, R * 0.78);
  const face = ctx.createRadialGradient(x - R * 0.3, y - R * 0.4, R * 0.1, x, y, R);
  face.addColorStop(0, '#557a80'); face.addColorStop(0.6, '#30494f'); face.addColorStop(1, '#172a2f');
  ctx.fillStyle = face; ctx.fill();
  emblem(ctx, images.sport(sport.id), x, y, R * 0.46);
  if (R >= 11) {
    ctx.lineWidth = Math.max(1.6, R * 0.13);
    ctx.beginPath(); disc(ctx, x, y, R + 4); ctx.strokeStyle = 'rgba(93,61,34,0.9)'; ctx.stroke();
    if (share > 0) {
      ctx.beginPath(); ctx.arc(x, y, R + 4, -Math.PI / 2, -Math.PI / 2 + share * 2 * Math.PI);
      ctx.strokeStyle = GOLD; ctx.stroke();
    }
  }
  if (on) {
    ctx.beginPath(); disc(ctx, x, y, R + 8);
    ctx.strokeStyle = IVORY; ctx.lineWidth = 1.4; ctx.stroke();
  }
}

// --- one frame ----------------------------------------------------------------------

// draw: { ctx, scene, view, time, infoOf, rankShown, visible, rowsOf, rowsGrown, sizeOf, picked, flights, births, redraw }
//   infoOf(id) → { state, rang, max, kann, ziel, kalt }   rankShown(id) → the rank to draw
//   visible(item) → whether the talent has unfolded      rowsGrown(sport) → the rows of its tree that are grown
//   rowsOf(sport) → the rows its sheet has room for right now (it follows what is grown)
//   births: Map item → the time it began to unfold (may lie ahead)
// Sets draw.hits (the talents that can be tapped), every sport's slot and tip,
// and returns whether something moves.
export function drawFrame(draw) {
  const { ctx, scene, view, time, infoOf, rankShown, visible, rowsOf, rowsGrown, sizeOf, picked, flights, births } = draw;
  const f = frameOf(view);
  const grove = groveOf(f, scene, sizeOf, rowsGrown);
  const images = {
    sign: (id, tone) => picture(`sign-${id}-${tone}`, talentSign(id), SIGN[tone], draw.redraw),
    sport: (id) => picture(`sport-${id}`, sportIcon(id), '#e3d7c0', draw.redraw),
    mark: (id) => picture(`mark-${id}`, sportIcon(id), '#9fb7b9', draw.redraw),
  };
  const { e } = f;
  const far = 1 - e;
  let animated = flights.length > 0 || births.size > 0;
  ctx.clearRect(0, 0, f.w, f.h);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = 1;

  // how far a talent has unfolded (1: all the way)
  const grownOf = (item) => (births.has(item) ? Math.max(0, Math.min(1, (time - births.get(item)) / GROW_MS)) : 1);
  const sheets = scene.sports.map((sport) => sheetOf(f, sport, rowsOf(sport)));

  // the ground: a line under every bed of the grove; close to a tree, the ground it stands on
  const nearest = sheets.reduce((best, sh) => (Math.abs(sh.off) < Math.abs(best.off) ? sh : best));
  const ground = (y, alpha, depth) => {
    if (alpha <= 0.02 || y > f.h + 4) return;
    const wave = (x) => y + 2.5 * Math.sin(x / 53 + y) + 1.5 * Math.sin(x / 17 + y);
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(0, y + depth);
    for (let x = 0; x <= f.w + 12; x += 12) ctx.lineTo(x, wave(x));
    ctx.lineTo(f.w, y + depth);
    const earth = ctx.createLinearGradient(0, y - 4, 0, y + depth);
    earth.addColorStop(0, 'rgba(52,78,68,0.95)'); earth.addColorStop(0.3, 'rgba(24,43,44,0.9)'); earth.addColorStop(1, 'rgba(12,24,28,0)');
    ctx.fillStyle = earth; ctx.fill();
    // grass
    ctx.beginPath();
    for (let i = 0; i * 34 < f.w + 10; i += 1) {
      const x = i * 34 + 22 * chance(`g${i}/${Math.round(y)}`);
      const base = wave(x) + 1;
      const tall = 5 + 6 * chance(`t${i}/${Math.round(y)}`);
      ctx.moveTo(x - 3, base); ctx.quadraticCurveTo(x - 3, base - tall * 0.6, x - 5, base - tall);
      ctx.moveTo(x, base); ctx.quadraticCurveTo(x, base - tall * 0.8, x + 1, base - tall * 1.25);
      ctx.moveTo(x + 3, base); ctx.quadraticCurveTo(x + 4, base - tall * 0.5, x + 6, base - tall * 0.8);
    }
    ctx.strokeStyle = 'rgba(143,176,122,0.5)'; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.globalAlpha = 1;
  };
  for (const bed of grove.beds) ground(bed, far * far, EARTH + 6);
  ground(nearest.ground, e * e, 70);

  const labels = [];
  const hits = [];
  const places = new Map();          // item -> where it is drawn, for the lights
  const feet = new Map();            // sport -> { foot, fork }
  for (const sport of scene.sports) {
    const sh = sheets[sport.index];
    const slot = grove.slots[sport.index];
    sport.slot = slot;
    sport.tip = null;
    // close to a tree, only the sheet in the frame and its neighbours are there
    const fade = 1 - e * smooth(0.55, 1.35, Math.abs(sh.off));
    if (fade <= 0.01) continue;
    const near = e * (1 - smooth(0.5, 1, Math.abs(sh.off)));      // how much of a sheet in the frame it is
    const thin = lerp(slot.unit / 64, 1, e);                       // how thick wood is drawn
    for (const item of sport.nodes) {
      item.shown = false;
      item.open = visible(item);
      if (item.open) places.set(item, placeOf(f, slot, sh, item));
    }
    const open = sport.nodes.filter((item) => item.open);
    // what a talent grows out of: the nearest one below it that has unfolded, else the trunk
    const stemOf = (item) => { let stem = item.stem; while (stem && !stem.open) stem = stem.stem; return stem; };
    // how much hangs on a branch
    const load = new Map(open.map((item) => [item, 1]));
    for (const item of [...open].sort((a, b) => b.node.y - a.node.y)) {
      const stem = stemOf(item);
      if (stem) load.set(stem, load.get(stem) + load.get(item));
    }
    const ranks = open.reduce((sum, item) => sum + rankShown(item.id), 0);
    const foot = mix([slot.mid, slot.ground], [sh.mid, sh.ground], e);
    const fork = mix([slot.mid, slot.ground - slot.unit * 0.62], [sh.mid, sh.foot + 10], e);
    feet.set(sport, { foot, fork });
    ctx.globalAlpha = fade;

    // the sign of the sport, large and faint, behind its sheet
    if (near > 0.05) {
      ctx.globalAlpha = 0.045 * near;
      emblem(ctx, images.mark(sport.id), sh.mid, f.h * 0.42, Math.min(f.w, f.h) * 0.34);
      ctx.globalAlpha = fade;
    }

    // wood: the trunk, thicker the more was done at the tree
    const girth = Math.min(30, 9 + 2.4 * Math.sqrt(ranks)) * thin;
    ctx.beginPath();
    ctx.moveTo(foot[0] - girth * 1.25, foot[1] + 2);
    ctx.quadraticCurveTo(foot[0] - girth * 0.5, foot[1] - (foot[1] - fork[1]) * 0.25, fork[0] - girth * 0.36, fork[1]);
    ctx.lineTo(fork[0] + girth * 0.36, fork[1]);
    ctx.quadraticCurveTo(foot[0] + girth * 0.5, foot[1] - (foot[1] - fork[1]) * 0.25, foot[0] + girth * 1.25, foot[1] + 2);
    ctx.closePath();
    ctx.fillStyle = BARK; ctx.fill();
    ctx.strokeStyle = BARK_DARK; ctx.lineWidth = Math.max(0.6, 1.4 * thin); ctx.stroke();

    // branches: to every talent from what it grows out of
    const branches = open.map((item) => {
      const stem = stemOf(item);
      const curve = stem ? branchOf(places.get(stem), places.get(item), bowOf(item)) : armOf(fork, places.get(item));
      const grown = grownOf(item);
      return {
        item,
        grown,
        points: curvePoints(curve, smooth(0, 0.7, grown)),
        width: Math.min(16, 3.2 + 2.3 * Math.sqrt(load.get(item))) * thin,
        gold: rankShown(item.id) > 0,
      };
    }).filter((branch) => branch.grown > 0);
    branches.sort((a, b) => b.width - a.width);
    const edge = Math.max(0.5, 1.5 * thin);
    for (const branch of branches) {
      ctx.beginPath(); trace(ctx, branch.points);
      ctx.strokeStyle = BARK_DARK; ctx.lineWidth = branch.width + 2 * edge; ctx.stroke();
    }
    for (const branch of branches) {
      ctx.beginPath(); trace(ctx, branch.points);
      ctx.strokeStyle = BARK; ctx.lineWidth = branch.width; ctx.stroke();
    }
    // light on the trunk and the thick branches
    if (e > 0.4) {
      ctx.beginPath();
      for (const branch of branches) if (branch.width > 4) trace(ctx, branch.points.map(([x, y]) => [x - branch.width * 0.22, y]));
      ctx.strokeStyle = BARK_LIGHT; ctx.lineWidth = 1.2; ctx.stroke();
    }
    // what is reached is traced in gold, and the gold runs
    const veined = branches.filter((branch) => branch.gold);
    if (veined.length > 0) {
      ctx.beginPath();
      ctx.moveTo(foot[0], foot[1]); ctx.lineTo(fork[0], fork[1]);
      for (const branch of veined) trace(ctx, branch.points);
      const vein = Math.max(0.7, 1.5 * thin);
      ctx.strokeStyle = GOLD; ctx.lineWidth = vein; ctx.stroke();
      flow(ctx, time, vein);
      animated = true;
    }

    // tendrils: what else a talent builds on
    if (near > 0.2) {
      for (const gold of [false, true]) {
        ctx.beginPath();
        let any = false;
        for (const tendril of sport.tendrils) {
          if (!tendril.a.open || !tendril.b.open || grownOf(tendril.b) < 1 || (rankShown(tendril.a.id) >= tendril.rang) !== gold) continue;
          const [p, c1, c2, q] = branchOf(places.get(tendril.a), places.get(tendril.b), -bowOf(tendril.b));
          ctx.moveTo(p[0], p[1]); ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], q[0], q[1]);
          any = true;
        }
        if (!any) continue;
        ctx.globalAlpha = fade * near;
        ctx.strokeStyle = gold ? 'rgba(242,193,78,0.7)' : 'rgba(143,176,122,0.5)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.globalAlpha = fade;
      }
    }

    // leaves, behind the talents
    for (const item of open) {
      const [x, y, R] = places.get(item);
      const rank = rankShown(item.id);
      const max = item.node.raenge.length;
      const grown = smooth(0.5, 1, grownOf(item));
      if (grown <= 0) continue;
      if (rank > 0) foliage(ctx, item, x, y, R, { share: rank / max, kalt: infoOf(item.id).kalt, time, grown, far });
      else if (R >= 7.5) {
        // a bud: two sepals below it
        ctx.beginPath();
        leaf(ctx, x - R * 0.2, y + R * 0.9, R * 0.95 * grown, Math.PI * 0.8);
        leaf(ctx, x + R * 0.2, y + R * 0.9, R * 0.95 * grown, Math.PI * 0.2);
        ctx.fillStyle = SEPAL; ctx.fill();
      }
      if (item.node.art === 'pruefung' && rank >= max) blossom(ctx, x, y, R, grown);
    }

    // the talents
    for (const item of open) {
      const [x, y, full] = places.get(item);
      const grown = smooth(0.55, 1, grownOf(item));
      if (grown <= 0) continue;
      const info = infoOf(item.id);
      const rank = rankShown(item.id);
      const max = item.node.raenge.length;
      // a bud is a little smaller than a talent that has begun
      const R = full * grown * (rank === 0 ? 0.88 : 1);
      // (where it lies is kept even outside the frame: the map lifts the sheet by it)
      item.x = x; item.y = y; item.size = R;
      item.shown = x > -40 && x < f.w + 40 && y > -40 && y < f.h + 60;
      if (!item.shown) continue;
      ctx.globalAlpha = fade;
      let reach = R;
      if (R >= 7.5) {
        reach = medal(ctx, item, x, y, R, { rank, state: info.state, kann: info.kann, kalt: info.kalt, time, images });
        if (info.kann) animated = true;
      } else {
        // from afar: a bud is a pale dot, a talent begun one in the colour of its value, golden once mastered
        ctx.beginPath(); disc(ctx, x, y, R);
        ctx.fillStyle = rank >= max ? GOLD : rank > 0 ? COLOURS[item.node.wert] : IVORY;
        ctx.fill();
        ctx.strokeStyle = BARK_DARK; ctx.lineWidth = 0.6; ctx.stroke();
      }
      if (info.ziel && R >= 7.5) {
        // a goal: a ring that breathes
        animated = true;
        const breath = 0.5 + 0.5 * Math.sin(time / 420);
        ctx.beginPath(); disc(ctx, x, y, reach + 3.5 + 2.5 * breath);
        ctx.strokeStyle = `rgba(246,161,82,${0.4 + 0.45 * breath})`;
        ctx.lineWidth = Math.max(1, R * 0.11);
        ctx.stroke();
      }
      if (picked === item) {
        ctx.beginPath(); disc(ctx, x, y, reach + 5.5);
        ctx.strokeStyle = IVORY; ctx.lineWidth = 1.8; ctx.stroke();
      }
      if (near > 0.5 && grown >= 1) hits.push(item);
      if (near > 0.02 && R >= 9) labels.push({ item, info, rank, max, alpha: grown * smooth(0.75, 1, e) * (1 - smooth(0.45, 0.95, Math.abs(sh.off))), below: y + reach + 3, px: sh.px });
    }
    ctx.globalAlpha = fade;

    // the shield of the sport: in the ground below its tree, at the head of its sheet
    const mastered = sport.nodes.filter((item) => rankShown(item.id) >= item.node.raenge.length).length;
    const [tx, ty] = mix([slot.mid, slot.ground + 19], [sh.mid, 30 - (f.lift || 0)], e);
    const TR = lerp(Math.max(8, Math.min(12, slot.half * 0.34)), 18, e);
    crest(ctx, sport, tx, ty, TR, mastered / sport.nodes.length, false, images);
    sport.tip = { x: tx, y: ty, r: TR + 6 };
    // its name below it, where the bed leaves room
    if (far > 0.05) {
      ctx.font = SPORT_FONT; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
      const name = plainName(sport.tree.sport.name).toUpperCase();
      if (ctx.measureText(name).width <= slot.half * 2 - 8) {
        ctx.fillStyle = IVORY; ctx.globalAlpha = fade * far * 0.9;
        ctx.fillText(name, tx, ty + TR + 11);
      }
    }
  }
  ctx.globalAlpha = 1;

  // names below the shields
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  for (const label of labels) {
    if (label.alpha <= 0.02) continue;
    const { item } = label;
    const size = label.px < 74 ? 10 : label.px < 130 ? 11 : 12;
    const most = Math.max(9, Math.min(24, Math.floor((label.px - 4) / (size * 0.54))));
    const key = `${most}`;
    if (item.linesFor !== key) { item.lines = nameLines(item.node.name, most); item.linesFor = key; }
    ctx.font = NAME_FONT(size);
    const w = Math.max(...item.lines.map((line) => ctx.measureText(line).width)) + 10;
    const h = item.lines.length * (size + 1.5) + 4.5;
    ctx.globalAlpha = label.alpha;
    ctx.beginPath(); ctx.roundRect(item.x - w / 2, label.below, w, h, 3);
    ctx.fillStyle = picked === item ? '#1d3137' : 'rgba(16,29,33,0.88)'; ctx.fill();
    if (picked === item) { ctx.strokeStyle = COPPER_BRIGHT; ctx.lineWidth = 0.8; ctx.stroke(); }
    ctx.fillStyle = label.rank >= label.max ? GOLD_BRIGHT : IVORY;
    item.lines.forEach((line, i) => ctx.fillText(line, item.x, label.below + size + 1 + i * (size + 1.5)));
  }
  ctx.globalAlpha = 1;

  // an Etappe was just taken: a light rises from the ground up to the talent
  for (const flight of flights) {
    const sport = scene.byId.get(flight.item.sport);
    const base = feet.get(sport);
    if (!base) continue;
    const points = [base.foot, base.fork];
    let from = null;
    for (const step of flight.way) {
      const to = places.get(step);
      if (!to) continue;
      curvePoints(from ? branchOf(from, to, bowOf(step)) : armOf(base.fork, to), 1, points);
      from = to;
    }
    if (points.length > 2) light(ctx, points, Math.min(1, (time - flight.start) / FLIGHT_MS));
  }

  draw.hits = hits;
  draw.grove = grove;
  return animated;
}

// A light on its way along a line, and a ring that spreads where it arrives.
function light(ctx, points, t) {
  let total = 0;
  const lengths = points.map((p, i) => (i === 0 ? 0 : (total += Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]))));
  const head = total * (1 - (1 - Math.min(1, t / 0.8)) ** 2);
  const tail = Math.max(0, head - Math.max(70, total * 0.3));
  ctx.save();
  ctx.shadowColor = GOLD; ctx.shadowBlur = 14;
  ctx.strokeStyle = GOLD_BRIGHT; ctx.lineWidth = 3.2;
  ctx.beginPath();
  let begun = false;
  let tip = points[0];
  for (let i = 1; i < points.length; i += 1) {
    if (lengths[i] < tail || lengths[i - 1] > head) continue;
    if (!begun) { ctx.moveTo(points[i - 1][0], points[i - 1][1]); begun = true; }
    ctx.lineTo(points[i][0], points[i][1]);
    tip = points[i];
  }
  ctx.stroke();
  if (t < 0.8) { ctx.beginPath(); disc(ctx, tip[0], tip[1], 4.2); ctx.fillStyle = '#ffffff'; ctx.fill(); }
  if (t > 0.8) {
    const last = points[points.length - 1];
    const s = (t - 0.8) / 0.2;
    ctx.beginPath(); disc(ctx, last[0], last[1], 14 + 44 * s);
    ctx.strokeStyle = `rgba(255,240,184,${1 - s})`; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.restore();
}

export { TOP_ROOM, FOOT_ROOM, SPROUT };
