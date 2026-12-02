// Talentbaum: draws the crown and the sports onto a canvas.
//
// There are two pictures, and the one unrolls into the other:
//   the crown   all sports around the trunk, seen from above, in three rings:
//               the Grundstufe inside, the Aufbaustufe, the Leistungsstufe outside
//   a sport     its talents on a small grid, Stufe above Stufe; what is not
//               open yet is hidden. When it is taller than the frame, `climb`
//               says how far up one looks (0: the foot, 1: the top).
// `s` says how far the crown has unrolled (0: the crown, 1: a sport), `phi`
// which direction stands at the top, and so which sport one looks at.
// Unrolled, the sports lie side by side like the leaves of a fan laid flat,
// so turning the crown leads from one sport to the next.
//
// Every talent has two places, one in the crown and one on the sheet of its
// sport; what is drawn lies between them, as far as `s` says.

import { STATS } from '../config.js';
import { NAV_ICONS } from './icons.js';
import { sportIcon } from './sporticons.js';
import { talentSign } from './talentglyphs.js';
import { COLS, STUFEN, nameLines, plainName } from '../talents/tree.js';

// the crown, in its own units
const R_TRUNK = 64;
const R_FORK = 118;
const R_FIRST = 154;
const R_LAST = 404;
const R_RIM = 456;
const COL_DEG = 5.3;          // degrees between two columns of a sport
const NAME_ROOM = 86;         // px at the sides of the crown for the names of the sports
// a sheet
const TOP_ROOM = 62;          // px above the talents, for the shield of the sport
const FOOT_ROOM = 34;         // px below them, for the fork of the bough
const PY_LEAST = 92;          // px a row needs at least, for a shield and two lines of its name
const BAND = (R_LAST - R_FIRST) / STUFEN.length;   // the width of a ring of the crown

const RAD = Math.PI / 180;
const BIG = { talent: 1, gross: 1.16, meister: 1.3, pruefung: 1.36 };
const COLOURS = { kraft: '#f08a3e', ausdauer: '#a8c48a', beweglichkeit: '#74b5c4', gelassenheit: '#aaa4e2' };
const GOLD = '#f2c14e';
const FROST = '#9fc3cc';      // the Etappen of a talent grown cold
const GOLD_BRIGHT = '#fff0b8';
const COPPER = '#e8791f';
const COPPER_BRIGHT = '#f6a152';
const WOOD = '#c9651b';
const IVORY = '#f3e9d8';
const SIGN = { ivory: '#e9dfcb', dim: '#8399a0', gold: '#fff0b8' };
const NAME_FONT = (px) => `${px}px -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif`;
const SPORT_FONT = '600 12px Cinzel, Optima, Palatino, Georgia, serif';
export const FLIGHT_MS = 1500;

const smooth = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
export const wrap = (deg) => deg - 360 * Math.round(deg / 360);

// --- the scene: everything that is drawn, prepared once ---------------------------

export function buildScene(all) {
  const span = 360 / all.trees.length;
  const colDeg = Math.min(COL_DEG, span * 0.18);
  const places = new Map();        // talent id -> its places in the sports
  const sports = all.trees.map((tree, index) => {
    const mid = index * span;
    const byId = new Map();
    const nodes = tree.nodes.map((node) => {
      const item = {
        node,
        id: node.id,
        sport: tree.sport.id,
        theta: mid + (node.x - (COLS - 1) / 2) * colDeg,
        // in the ring of its Stufe, further out the higher it stands
        r: R_FIRST + BAND * (node.stufe + (0.84 * node.ly) / Math.max(1, tree.tiers[node.stufe].rows - 1)),
        x: 0, y: 0, size: 0, shown: false,
      };
      byId.set(node.id, item);
      if (!places.has(node.id)) places.set(node.id, []);
      places.get(node.id).push(item);
      return item;
    });
    return {
      id: tree.sport.id,
      tree,
      index,
      mid,
      nodes,
      byId,
      edges: tree.edges.map((edge) => ({ a: byId.get(edge.from.id), b: byId.get(edge.to.id), rang: edge.rang })),
      roots: nodes.filter((item) => item.node.needs.length === 0),
      tip: null,
    };
  });
  // bands: the places of a shared talent, neighbour to neighbour around the crown
  const bands = [];
  for (const list of places.values()) {
    const sorted = [...list].sort((a, b) => a.theta - b.theta);
    for (let i = 0; i + 1 < sorted.length; i += 1) bands.push({ a: sorted[i], b: sorted[i + 1] });
  }
  return { sports, bands, places, span, byId: new Map(sports.map((sport) => [sport.id, sport])) };
}

// --- where things lie ----------------------------------------------------------------

// view: { w, h, phi, s, lift, climb } → the same with what follows from it.
// lift: px the sheet is pushed up (on a phone, to keep a talent above its card)
// climb: how far up a sport that is taller than the frame is seen (0 to 1)
export function frameOf(view) {
  const e = smooth(0, 1, view.s);
  const names = view.w >= 560;
  const room = names ? [2 * NAME_ROOM, 44] : [0, 0];
  const k0 = Math.max(0.05, (Math.min(view.w - room[0], view.h - room[1]) - 8) / (2 * (R_RIM + 30)));
  return { ...view, e, names, k0, k: k0 * (1 + 1.3 * e), cx: view.w / 2, cy: view.h / 2 + e * view.h * 0.9 };
}

const crownAt = (f, theta, r) => {
  const d = (theta - f.phi) * RAD;
  return [f.cx + r * f.k * Math.sin(d), f.cy - r * f.k * Math.cos(d)];
};

// The sheet of a sport: how large a place of its grid is and where it lies.
// tiers: how many Stufen of it are shown.
// off: how many sheets to the right of the frame it lies (0: in it)
// over: px it is taller than the frame (0: it fits)
export function sheetOf(f, scene, sport, tiers = 1) {
  const off = Math.max(-2, Math.min(2, wrap(sport.mid - f.phi) / scene.span));
  const rows = sport.tree.tiers.slice(0, tiers).reduce((sum, tier) => sum + tier.rows, 0);
  const avail = f.h - TOP_ROOM - FOOT_ROOM;
  const px = Math.min(160, (f.w - 12) / COLS);
  const py = Math.min(132, Math.max(Math.min(PY_LEAST, avail / 4), avail / rows));
  const over = Math.max(0, py * rows - avail);
  const climb = Math.max(0, Math.min(1, f.climb ?? 1));
  const top = TOP_ROOM + (over > 0 ? -over * (1 - climb) : (avail - py * rows) / 2) - f.lift;
  // A place holds a shield with its ring of ranks and, below it, its name:
  // one line where the places are wide, two where they are narrow.
  const name = px >= 118 ? 17 : 28;
  return {
    off, px, py, rows, top, over, tiers,
    mid: f.w / 2 + off * f.w,
    foot: top + py * rows,
    R: Math.max(11, Math.min(23, px * 0.25, (py - name - 10) / 3.16)),
  };
}
const sheetAt = (sh, node) => [
  sh.mid + (node.x - (COLS - 1) / 2) * sh.px,
  sh.top + (sh.rows - 1 - node.y) * sh.py + sh.R * 1.58 + 5,
];

// Where a talent is drawn and how large: between its place in the crown and
// its place on the sheet (sh, of its sport), as far as the crown has unrolled.
export function placeOf(f, sh, item) {
  // (a sheet only knows the rows of the Stufen it shows)
  const big = BIG[item.node.art];
  const [x, y] = mix(crownAt(f, item.theta, item.r), sheetAt(sh, item.node), f.e);
  return [x, y, lerp(Math.max(2.3, Math.min(8.5, 7.4 * f.k0 * big)), sh.R * big, f.e)];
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

// A line from p up to q that leaves and arrives along `dir`: the four points of its curve.
function linkOf(p, q, dir) {
  const reach = 0.5 * ((q[0] - p[0]) * dir[0] + (q[1] - p[1]) * dir[1]);
  return [p, [p[0] + dir[0] * reach, p[1] + dir[1] * reach], [q[0] - dir[0] * reach, q[1] - dir[1] * reach], q];
}
// A twig from the fork of the bough to a talent. In the crown it runs like
// any line; on a sheet it sets out sideways and then rises, like the arm of a
// candlestick, so that it reaches the talent from below.
function twigOf(fork, to, dir, e) {
  const [p, c1, c2, q] = linkOf(fork, to, dir);
  return [p, mix(c1, [lerp(fork[0], to[0], 0.92), fork[1]], e), mix(c2, [to[0], fork[1] - 4], e), q];
}
function link(ctx, [p, c1, c2, q]) {
  ctx.moveTo(p[0], p[1]);
  ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], q[0], q[1]);
}
function linkPoints([p, c1, c2, q], points) {
  for (let i = points.length ? 1 : 0; i <= 12; i += 1) {
    const s = i / 12;
    const t = 1 - s;
    points.push([
      t * t * t * p[0] + 3 * t * t * s * c1[0] + 3 * t * s * s * c2[0] + s * s * s * q[0],
      t * t * t * p[1] + 3 * t * t * s * c1[1] + 3 * t * s * s * c2[1] + s * s * s * q[1],
    ]);
  }
}

// Bright strokes that wander along the line just drawn, like sap running through it.
function flow(ctx, time, width) {
  ctx.save();
  ctx.setLineDash([7, 21]);
  ctx.lineDashOffset = -(time / 28) % 28;
  ctx.strokeStyle = GOLD_BRIGHT;
  ctx.lineWidth = Math.max(1, width * 0.55);
  ctx.stroke();
  ctx.restore();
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

// draw: { ctx, scene, view, time, infoOf, rankShown, shownOf, picked, flights, redraw }
//   infoOf(id) → { state, rang, max, kann, ziel }   rankShown(id) → the rank to draw
//   shownOf(sportId) → { tiers, near }: how many Stufen are open, how far the highest is
// Sets draw.hits (the talents that can be tapped) and returns whether something moves.
export function drawFrame(draw) {
  const { ctx, scene, view, time, infoOf, rankShown, shownOf, picked, flights } = draw;
  const f = frameOf(view);
  const images = {
    sign: (id, tone) => picture(`sign-${id}-${tone}`, talentSign(id), SIGN[tone], draw.redraw),
    sport: (id) => picture(`sport-${id}`, sportIcon(id), '#e3d7c0', draw.redraw),
    mark: (id) => picture(`mark-${id}`, sportIcon(id), '#9fb7b9', draw.redraw),
    tree: () => picture('tree', NAV_ICONS.talente, '#e3d7c0', draw.redraw),
  };
  const { e } = f;
  const far = 1 - e;
  let animated = flights.length > 0;
  ctx.clearRect(0, 0, f.w, f.h);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = 1;

  // what is open: the Stufen up to the first Prüfung not yet mastered
  for (const sport of scene.sports) {
    const { tiers } = shownOf(sport.id);
    for (const item of sport.nodes) item.open = item.node.stufe < tiers;
  }

  // the rings of the Stufen and the bands between shared talents: only in the crown
  if (far > 0.02) {
    // the three rings of the Stufen
    ctx.lineWidth = 1;
    for (let i = 1; i <= STUFEN.length; i += 1) {
      ctx.strokeStyle = `rgba(214,222,214,${(i === STUFEN.length ? 0.05 : 0.1) * far})`;
      ctx.beginPath(); disc(ctx, f.cx, f.cy, (R_FIRST + BAND * i - BAND * 0.08) * f.k); ctx.stroke();
    }
    for (const band of scene.bands) {
      if (!band.a.open || !band.b.open) continue;
      const [ax, ay] = crownAt(f, band.a.theta, band.a.r);
      const [bx, by] = crownAt(f, band.b.theta, band.b.r);
      const apart = Math.abs(wrap(band.b.theta - band.a.theta)) / 180;
      const pull = 0.5 * (1 - apart) ** 1.5;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(f.cx + (ax + bx - 2 * f.cx) * pull, f.cy + (ay + by - 2 * f.cy) * pull, bx, by);
      ctx.strokeStyle = `rgba(246,161,82,${0.28 * far * far})`;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  }

  const labels = [];
  const hits = [];
  const places = new Map();          // item -> where it is drawn, for the flights
  for (const sport of scene.sports) {
    const { tiers, near: ripe } = shownOf(sport.id);
    const sh = sheetOf(f, scene, sport, tiers);
    // unrolled, only the sheet in the frame and its neighbours are there
    const fade = 1 - e * smooth(0.55, 1.35, Math.abs(sh.off));
    sport.tip = null;
    if (fade <= 0.01) continue;
    const near = e * (1 - smooth(0.5, 1, Math.abs(sh.off)));      // how much of a sheet in the frame it is
    const dm = (sport.mid - f.phi) * RAD;
    const out = [Math.sin(dm), -Math.cos(dm)];
    const dir = (() => { const v = mix(out, [0, -1], e); const n = Math.hypot(v[0], v[1]) || 1; return [v[0] / n, v[1] / n]; })();
    for (const item of sport.nodes) if (item.open) places.set(item, placeOf(f, sh, item));
    const isDone = (item) => rankShown(item.id) >= item.node.raenge.length;
    const hasRank = (item) => rankShown(item.id) > 0;
    ctx.globalAlpha = fade;

    // the sign of the sport, large and faint, behind its sheet
    if (near > 0.05) {
      ctx.globalAlpha = 0.05 * near;
      emblem(ctx, images.mark(sport.id), sh.mid, sh.top + (sh.foot - sh.top) * 0.45, Math.min(f.w, sh.foot - sh.top) * 0.36);
      ctx.globalAlpha = fade;
    }

    // wood: the bough from the trunk to where it forks, and a twig to every talent that builds on nothing
    const trunk = mix(crownAt(f, sport.mid, R_TRUNK), [sh.mid, Math.max(f.h, sh.foot) + 60], e);
    const fork = mix(crownAt(f, sport.mid, R_FORK), [sh.mid, sh.foot + 20], e);
    const wood = lerp(Math.max(1, 2.2 * f.k0), 3.4, e);
    for (const gold of [false, true]) {
      ctx.beginPath();
      if (sport.roots.some(hasRank) === gold) { ctx.moveTo(trunk[0], trunk[1]); ctx.lineTo(fork[0], fork[1]); }
      for (const item of sport.roots) if (hasRank(item) === gold) link(ctx, twigOf(fork, places.get(item), dir, e));
      ctx.strokeStyle = gold ? GOLD : WOOD;
      ctx.lineWidth = gold ? wood + 0.6 : wood;
      ctx.stroke();
      if (gold) { flow(ctx, time, wood); animated = true; }
    }

    // veins: from a talent to what builds on it; golden once the rank that is asked for is there
    const vein = lerp(0.7, 1.8, e);
    for (const gold of [false, true]) {
      ctx.beginPath();
      let any = false;
      for (const edge of sport.edges) {
        if (!edge.a.open || !edge.b.open || (rankShown(edge.a.id) >= edge.rang) !== gold) continue;
        link(ctx, linkOf(places.get(edge.a), places.get(edge.b), dir));
        any = true;
      }
      if (!any) continue;
      ctx.strokeStyle = gold ? GOLD : `rgba(228,211,185,${lerp(0.24, 0.34, e)})`;
      ctx.lineWidth = gold ? vein + 0.8 : vein;
      ctx.stroke();
      if (gold) { flow(ctx, time, vein + 0.8); animated = true; }
    }

    // where a Stufe begins, on the sheet: a faint line (its name stands on the cards)
    if (near > 0.3 && tiers > 1) {
      ctx.save();
      ctx.globalAlpha = fade * Math.min(1, near);
      ctx.setLineDash([3, 6]);
      ctx.strokeStyle = 'rgba(228,211,185,0.2)'; ctx.lineWidth = 1;
      for (let i = 1; i < tiers; i += 1) {
        const line = sh.top + (sh.rows - sport.tree.tiers[i].offset) * sh.py;
        ctx.beginPath(); ctx.moveTo(sh.mid - f.w / 2 + 6, line); ctx.lineTo(sh.mid + f.w / 2 - 6, line); ctx.stroke();
      }
      ctx.restore();
      ctx.globalAlpha = fade;
    }

    // above a Prüfung that comes near, branches can be made out that go on
    const exam = sport.tree.tiers[tiers - 1].exam;
    if (exam && ripe >= 0.5 && near > 0.3) {
      const [x, y, R] = places.get(sport.byId.get(exam.id));
      ctx.save();
      for (const side of [-1, 0, 1]) {
        const tipX = x + side * sh.px * 1.1;
        const tipY = y - sh.py * 0.95;
        const grad = ctx.createLinearGradient(x, y - R, tipX, tipY);
        grad.addColorStop(0, `rgba(228,211,185,${0.42 * (ripe - 0.4) * near})`);
        grad.addColorStop(1, 'rgba(228,211,185,0)');
        ctx.strokeStyle = grad; ctx.lineWidth = vein;
        ctx.beginPath(); ctx.moveTo(x, y - R - 4);
        ctx.bezierCurveTo(x, y - R - sh.py * 0.4, tipX, y - sh.py * 0.5, tipX, tipY);
        ctx.stroke();
      }
      ctx.restore();
    }

    // the talents
    for (const item of sport.nodes) {
      item.shown = false;
      if (!item.open) continue;
      const [x, y, R] = places.get(item);
      item.shown = x > -40 && x < f.w + 40 && y > -40 && y < f.h + 60;
      if (!item.shown) continue;
      item.x = x; item.y = y; item.size = R;
      const info = infoOf(item.id);
      const rank = rankShown(item.id);
      const max = item.node.raenge.length;
      ctx.globalAlpha = fade;
      let reach = R;
      if (R >= 7.5) {
        reach = medal(ctx, item, x, y, R, { rank, state: info.state, kann: info.kann, kalt: info.kalt, time, images });
        if (info.kann) animated = true;
      } else {
        // from afar: a dot in the colour of its value, golden once mastered
        ctx.beginPath(); disc(ctx, x, y, R);
        ctx.fillStyle = rank >= max ? GOLD : COLOURS[item.node.wert];
        if (info.state === 'zu' && rank === 0) ctx.globalAlpha = fade * 0.5;
        ctx.fill();
        ctx.globalAlpha = fade;
        if (rank > 0 || item.node.art !== 'talent') {
          ctx.beginPath(); disc(ctx, x, y, R + 1.3);
          ctx.strokeStyle = rank > 0 ? GOLD_BRIGHT : COPPER_BRIGHT; ctx.lineWidth = 0.7; ctx.stroke();
        }
      }
      if (info.ziel) {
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
      if (near > 0.5) hits.push(item);
      if (near > 0.02 && R >= 9) labels.push({ item, info, rank, max, alpha: smooth(0.75, 1, e) * (1 - smooth(0.45, 0.95, Math.abs(sh.off))), below: y + reach + 3, px: sh.px });
    }
    ctx.globalAlpha = fade;

    // the shield of the sport: at the rim of the crown, at the head of its sheet
    const mastered = sport.nodes.filter(isDone).length;
    const [tx, ty] = mix(crownAt(f, sport.mid, R_RIM), [sh.mid, Math.max(28 - f.lift, sh.top - 32)], e);
    const TR = lerp(Math.min(20, Math.max(9, 23 * f.k0)), 18, e);
    crest(ctx, sport, tx, ty, TR, mastered / sport.nodes.length, false, images);
    sport.tip = { x: tx, y: ty, r: TR + 6 };
    // its name beside it, where the crown leaves room
    if (f.names && far > 0.05) {
      const side = Math.sin(dm);
      ctx.font = SPORT_FONT; ctx.textBaseline = 'middle';
      ctx.fillStyle = IVORY; ctx.globalAlpha = fade * far * 0.92;
      const name = plainName(sport.tree.sport.name).toUpperCase();
      if (side > 0.3) { ctx.textAlign = 'left'; ctx.fillText(name, tx + TR + 9, ty + 1); }
      else if (side < -0.3) { ctx.textAlign = 'right'; ctx.fillText(name, tx - TR - 9, ty + 1); }
      else { ctx.textAlign = 'center'; ctx.fillText(name, tx, ty + (Math.cos(dm) > 0 ? -TR - 13 : TR + 15)); }
    }
  }
  ctx.globalAlpha = 1;

  // names below the shields
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  for (const label of labels) {
    if (label.alpha <= 0.02) continue;
    const { item, info } = label;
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
    const closed = info.state === 'zu' && label.rank === 0;
    ctx.fillStyle = label.rank >= label.max ? GOLD_BRIGHT : closed ? '#8fa09f' : IVORY;
    item.lines.forEach((line, i) => ctx.fillText(line, item.x, label.below + size + 1 + i * (size + 1.5)));
  }
  ctx.globalAlpha = 1;

  // the trunk: bark, four rings for the four values, the sign of the tree
  const R = R_TRUNK * f.k;
  if (f.cy - R < f.h + 40) {
    const glow = ctx.createRadialGradient(f.cx, f.cy, R * 0.8, f.cx, f.cy, R * 1.4);
    glow.addColorStop(0, 'rgba(232,121,31,0.3)'); glow.addColorStop(1, 'rgba(232,121,31,0)');
    ctx.beginPath(); disc(ctx, f.cx, f.cy, R * 1.4); ctx.fillStyle = glow; ctx.fill();
    ctx.beginPath(); disc(ctx, f.cx, f.cy, R); ctx.fillStyle = '#101d21'; ctx.fill();
    ctx.strokeStyle = COPPER; ctx.lineWidth = Math.max(2, 5 * f.k); ctx.stroke();
    STATS.forEach((st, i) => {
      ctx.beginPath(); disc(ctx, f.cx, f.cy, R * (1 - (9 + i * 9.5) / R_TRUNK));
      ctx.strokeStyle = COLOURS[st.id]; ctx.lineWidth = Math.max(1.2, 4.2 * f.k); ctx.stroke();
    });
    emblem(ctx, images.tree(), f.cx, f.cy, Math.max(5, R * 0.17));
  }

  // a rank was just taken: a light runs up from the foot to the talent
  for (const flight of flights) {
    const sport = scene.byId.get(flight.item.sport);
    const sh = sheetOf(f, scene, sport, shownOf(sport.id).tiers);
    const dm = (sport.mid - f.phi) * RAD;
    const v = mix([Math.sin(dm), -Math.cos(dm)], [0, -1], e);
    const n = Math.hypot(v[0], v[1]) || 1;
    const dir = [v[0] / n, v[1] / n];
    const fork = mix(crownAt(f, sport.mid, R_FORK), [sh.mid, sh.foot + 20], e);
    const points = [];
    let from = null;
    for (const step of flight.way) {
      const to = places.get(step);
      if (!to) break;
      linkPoints(from ? linkOf(from, to, dir) : twigOf(fork, to, dir, e), points);
      from = to;
    }
    if (points.length > 1) light(ctx, points, Math.min(1, (time - flight.start) / FLIGHT_MS));
  }

  draw.hits = hits;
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

export { R_TRUNK, R_RIM, TOP_ROOM, FOOT_ROOM };
