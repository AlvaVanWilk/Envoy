// Talentbaum: draws the one map of all talents onto a canvas.
//
// The map is the crown seen from above: the trunk in the middle, every sport
// a sector, the tiers as rings. Zooming in does not switch to another
// picture; the same crown opens like a fan: the angles around the direction
// one looks at spread (a), the rings move apart (k), until the talents are
// shields with their names. What stands at the top of the screen is the
// direction `phi`; `m` is how far out from the trunk the middle of the
// screen lies.
//
//   screen = C + r * k * (sin(d * a), -cos(d * a)),  d = theta - phi,  C = middle + (0, m * k)

import { STATS } from '../config.js';
import { STAT_ICONS, NAV_ICONS } from './icons.js';
import { sportIcon } from './sporticons.js';
import { wrapName } from '../talents/tree.js';
import { gateText } from '../talents/schranke.js';

// the crown from afar, in its own units
export const R_TRUNK = 64;
const R_FOOT = 124;
const R_FIRST = 152;
const R_LAST = 400;
export const R_RIM = 452;
// seen from near: the rings lie further out and evenly apart, so the fan is flat
export const N_STEP = 26;     // from one tier to the next
const FOOT_BELOW = 26;        // the foot of a Zweig below its first tier
const TIP_ABOVE = 32;         // the shield of a sport above its highest talent, when near
const FAN = 2.2;              // how far the angles spread when near
const PITCH = 100;            // px between two neighbours on the first tier, at reading size
const READ_GAP = 118;         // px between two tiers at reading size
// Behind this angle (after spreading) nothing is drawn: the back of the fan.
// From afar there is no back; the whole circle is there.
const seamOf = (cam) => 180 - 8 * smooth(1, 1.3, cam.a);
const RAD = Math.PI / 180;

const RMAX = { grundlage: 17, technik: 17, meilenstein: 21, wipfel: 25 };
const BIG = { meilenstein: 1.35, wipfel: 1.75 };
const RING = { meilenstein: 4.6, wipfel: 5.6 };     // the copper ring around the large ones
// How far a shield of the size R reaches from its middle, its ring included.
const reachOf = (node, R) => R + (RING[node.art] || 0) * (R / RMAX[node.art]);
const COLOURS = { kraft: '#f08a3e', ausdauer: '#a8c48a', beweglichkeit: '#74b5c4', gelassenheit: '#aaa4e2' };
const GOLD = '#f2c14e';
const GOLD_BRIGHT = '#fff0b8';
const FADED = '#8d8259';      // gold that has not been kept alive
const COPPER = '#e8791f';
const COPPER_BRIGHT = '#f6a152';
const IVORY = '#f3e9d8';
const NAME_FONT = '11px -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif';
const GATE_FONT = '600 11px -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif';
const PLAQUE_FONT = '600 12px Cinzel, Optima, Palatino, Georgia, serif';
const SPORT_FONT = '600 16px Cinzel, Optima, Palatino, Georgia, serif';

const smooth = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;
const wrap = (deg) => deg - 360 * Math.round(deg / 360);

// --- the scene: everything that is drawn, prepared once ------------------------

export function buildScene(all) {
  const { sectors, perColumn } = all.crown;
  const colRad = perColumn * RAD;
  // how far out the first tier lies when near: so far that neighbours have room for their names
  const first = Math.max(320, Math.min(900, PITCH / ((READ_GAP / N_STEP) * FAN * colRad)));
  const places = new Map();        // talent id -> its places in the sports
  const sports = sectors.map((sector) => {
    const { tree } = sector;
    const byId = new Map();
    const nodes = tree.nodes.map((node) => {
      const p = sector.points.get(node.id);
      const item = {
        node,
        id: node.id,
        sport: tree.sport.id,
        theta: p.angle,
        far: R_FIRST + (R_LAST - R_FIRST) * p.r,
        near: first + (node.tier - 1) * N_STEP,
        lines: wrapName(node.name),
        gate: gateText(node.schranke, ' ').trim().replace(/^(\d+)$/, '$1 ×'),     // its Schranke in short, for under the name
        x: 0, y: 0, size: 0, shown: false,
      };
      byId.set(node.id, item);
      if (!places.has(node.id)) places.set(node.id, []);
      places.get(node.id).push(item);
      return item;
    });
    // how far one tier is from the next, seen from afar (a short tree is stretched more)
    const step = ((R_LAST - R_FIRST) * sector.reach) / Math.max(1, tree.height - 1);
    const zweige = sector.zweige.map((z) => {
      const own = nodes.filter((item) => item.node.zweig === z.id);
      // What the Zweig begins with: its talents that build on nothing. Where
      // every one builds on another Zweig, the lowest of them; such a Zweig
      // begins higher up, and so does its foot.
      const free = own.filter((item) => item.node.nach.length === 0);
      const lowest = Math.min(...own.map((item) => item.node.tier));
      const roots = free.length > 0 ? free : own.filter((item) => item.node.tier === lowest);
      return {
        id: z.id,
        name: tree.zweige.find((zw) => zw.id === z.id).name,
        theta: z.angle,
        roots,
        nodes: own,
        // (the foot lies below everything of the Zweig)
        footFar: R_FOOT + (lowest - 1) * step,
        footNear: first - FOOT_BELOW + (lowest - 1) * N_STEP,
      };
    });
    // the highest talent of the sport (the one nearest to its middle, if there are several)
    const summit = nodes.filter((item) => item.node.tier === tree.height)
      .reduce((best, item) => (Math.abs(item.theta - sector.mid) < Math.abs(best.theta - sector.mid) ? item : best));
    return {
      id: tree.sport.id,
      tree,
      from: sector.from,
      to: sector.to,
      mid: sector.mid,
      nodes,
      byId,
      zweige,
      edges: tree.edges.map((edge) => ({ a: byId.get(edge.from.id), b: byId.get(edge.to.id) })),
      step,
      topNear: first + (tree.height - 1) * N_STEP,
      tipNear: first + (tree.height - 1) * N_STEP + TIP_ABOVE,
      tipTheta: summit.theta,
    };
  });
  // bands: the places of a shared talent, neighbour to neighbour around the crown
  const bands = [];
  for (const list of places.values()) {
    const sorted = [...list].sort((a, b) => a.theta - b.theta);
    for (let i = 0; i + 1 < sorted.length; i += 1) bands.push({ a: sorted[i], b: sorted[i + 1] });
  }
  return {
    sports,
    bands,
    places,
    colRad,
    first,
    byId: new Map(sports.map((sport) => [sport.id, sport])),
    // how far out the tallest sport reaches when near
    reach: Math.max(...sports.map((sport) => sport.tipNear)),
  };
}

// --- the camera ---------------------------------------------------------------

// A camera for a scene. `limit(cam)` may say between which two radii the
// middle of the frame may lie (see talentmap.js); without it only the reach
// of the scene counts. `cover`: px at the lower edge of the frame that
// something lies over (on a phone the card of a talent).
export function makeCamera(scene) {
  return { phi: 0, m: 0, t: 0, w: 1, h: 1, k: 1, a: 1, u: 0, cx: 0, cy: 0, k0: 1, k1: 1, seam: 180, reach: scene.reach, first: scene.first, limit: null, cover: 0 };
}

// Works out the rest of the camera from phi, m, t and the size of the frame.
export function setCamera(cam) {
  cam.k0 = Math.max(0.05, (Math.min(cam.w, cam.h) - 8) / (2 * (R_RIM + 34)));
  cam.k1 = 136 / N_STEP;
  cam.t = Math.min(1, Math.max(0, cam.t));
  cam.k = cam.k0 * (cam.k1 / cam.k0) ** cam.t;
  cam.u = smooth(0.08, 0.6, cam.t);
  cam.a = 1 + (FAN - 1) * smooth(0.1, 0.7, cam.t);
  cam.phi = ((cam.phi % 360) + 360) % 360;
  // from afar the crown stays in the middle; the nearer, the further one can wander
  const [least, most] = cam.limit ? cam.limit(cam) : [0, cam.reach * smooth(0, 0.18, cam.t)];
  cam.m = Math.min(most, Math.max(least, cam.m));
  cam.cx = cam.w / 2;
  cam.cy = cam.h / 2 + cam.m * cam.k;
  cam.seam = seamOf(cam);
}

// The zoom at which names are comfortable to read.
export const readZoom = (cam) => Math.log(READ_GAP / N_STEP / cam.k0) / Math.log(cam.k1 / cam.k0);

export const radiusOf = (cam, item) => lerp(item.far, item.near, cam.u);

// Any point of a sport, not only a talent: its radius from afar and from near
// belong together like the tiers of that sport do.
export const nearOf = (cam, sport, far) => cam.first + ((far - R_FIRST) / sport.step) * N_STEP;
export function farOf(cam, sport, r) {
  const q = N_STEP / sport.step;
  return (r - cam.u * (cam.first - R_FIRST * q)) / (1 - cam.u + cam.u * q);
}
// The radius of the first tier and of the feet of the Zweige, as the camera sees them.
export const firstOf = (cam) => lerp(R_FIRST, cam.first, cam.u);
export const footOf = (cam) => lerp(R_FOOT, cam.first - FOOT_BELOW, cam.u);
// The foot of one Zweig: there, or higher up where it builds on another Zweig.
export const footOfZweig = (cam, zweig) => lerp(zweig.footFar, zweig.footNear, cam.u);
// How far out a sport reaches: its highest talent and the shield above it.
export const topOf = (cam, sport) => lerp(R_FIRST + (sport.tree.height - 1) * sport.step, sport.topNear, cam.u);
export const tipOf = (cam, sport) => lerp(R_RIM, sport.tipNear, cam.u);
// Where the shield of a sport stands: at the rim in the middle of its sector
// from afar, above its highest talent when near. → [direction, radius]
export const tipAt = (cam, sport) => [lerp(sport.mid, sport.tipTheta, cam.u), tipOf(cam, sport)];

// Where a point of the crown lies on the screen: [x, y, spread angle].
export function project(cam, theta, r) {
  const d = wrap(theta - cam.phi) * cam.a;
  const ang = d * RAD;
  return [cam.cx + r * cam.k * Math.sin(ang), cam.cy - r * cam.k * Math.cos(ang), d];
}

// The other way round: which direction and how far out lies under a point.
export function unproject(cam, x, y) {
  const dx = x - cam.cx;
  const dy = y - cam.cy;
  return { theta: cam.phi + Math.atan2(dx, -dy) / RAD / cam.a, r: Math.hypot(dx, dy) / cam.k };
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

// --- one frame ----------------------------------------------------------------------

function curve(ctx, cam, t1, r1, t2, r2) {
  const half = (r1 + r2) / 2;
  const [x1, y1, d1] = project(cam, t1, r1);
  const [x2, y2, d2] = project(cam, t2, r2);
  if (Math.abs(d1) > cam.seam || Math.abs(d2) > cam.seam) return false;
  const [ax, ay] = project(cam, t1, half);
  const [bx, by] = project(cam, t2, half);
  ctx.moveTo(x1, y1);
  ctx.bezierCurveTo(ax, ay, bx, by, x2, y2);
  return true;
}

// The way of the wood from the trunk to a talent a Zweig begins with: the
// bough to where the Zweige part, straight on to the foot of a Zweig that
// begins higher up, and from the foot a twig to the talent.
function boughPath(ctx, cam, sport, zweig, foot) {
  if (!curve(ctx, cam, sport.mid, R_TRUNK, zweig.theta, foot)) return;
  const own = footOfZweig(cam, zweig);
  if (own > foot + 0.5) { const [x, y] = project(cam, zweig.theta, own); ctx.lineTo(x, y); }
}
function twigPath(ctx, cam, zweig, item) {
  curve(ctx, cam, zweig.theta, footOfZweig(cam, zweig), item.theta, radiusOf(cam, item));
}

function disc(ctx, x, y, r) {
  ctx.moveTo(x + r, y);
  ctx.arc(x, y, r, 0, 2 * Math.PI);
}

function plate(ctx, x, y, w, h, r = 3) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

// A talent as a shield: rim in the colours of its values, a face of stone, its sign.
// Done it is golden; done once and not kept alive, the gold has gone pale.
function shield(ctx, item, x, y, R, state, images) {
  const { node } = item;
  const ring = RING[node.art] || 0;
  const s = R / RMAX[node.art];
  const done = state === 'fertig';
  const faded = state === 'verblasst';
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath(); disc(ctx, x, y + 2 * s, R + ring * s); ctx.fill();
  if (ring) {
    ctx.beginPath(); disc(ctx, x, y, R + ring * s);
    ctx.fillStyle = done ? GOLD : faded ? FADED : COPPER; ctx.fill();
    ctx.beginPath(); disc(ctx, x, y, R + 1.3 * s);
    ctx.fillStyle = '#0a0f10'; ctx.fill();
  }
  // the rim: one colour per value
  const colours = done ? [GOLD] : faded ? [FADED] : node.werte.map((id) => COLOURS[id]);
  const step = (2 * Math.PI) / colours.length;
  colours.forEach((colour, i) => {
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.arc(x, y, R, Math.PI / 2 + i * step, Math.PI / 2 + (i + 1) * step);
    ctx.closePath(); ctx.fillStyle = colour; ctx.fill();
  });
  ctx.beginPath(); disc(ctx, x, y, R - 3.4 * s);
  const face = ctx.createRadialGradient(x - R * 0.3, y - R * 0.4, R * 0.1, x, y, R);
  face.addColorStop(0, done ? '#6b6a4a' : faded ? '#4f5346' : '#557a80');
  face.addColorStop(0.6, done ? '#3d3f2c' : faded ? '#2f352f' : '#30494f');
  face.addColorStop(1, '#172a2f');
  ctx.fillStyle = face; ctx.fill();
  ctx.lineWidth = 0.8; ctx.strokeStyle = '#0a0d11'; ctx.stroke();
  const sign = node.art === 'wipfel' ? images.sport(item.sport) : images.stat(node.werte[0]);
  ctx.save();
  if (faded) ctx.globalAlpha *= 0.6;
  emblem(ctx, sign, x, y, R * (node.art === 'wipfel' ? 0.56 : 0.5));
  ctx.restore();
}

// draw: { ctx, scene, cam, time, stateOf, picked, path, pickedSport, flights, pending, redraw }
export function drawFrame(draw) {
  const { ctx, scene, cam, time, stateOf, picked, path, pickedSport, flights, pending } = draw;
  const images = {
    stat: (id) => picture(`stat-${id}`, STAT_ICONS[id], '#e3d7c0', draw.redraw),
    sport: (id) => picture(`sport-${id}`, sportIcon(id), '#e3d7c0', draw.redraw),
    tree: () => picture('tree', NAV_ICONS.talente, '#e3d7c0', draw.redraw),
  };
  const far = 1 - cam.u;
  const foot = footOf(cam);
  const isDone = (item) => stateOf(item.id) === 'fertig' && !pending.has(item.id);
  let animated = flights.length > 0;
  ctx.clearRect(0, 0, cam.w, cam.h);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // growth rings and the bands between shared talents: only from afar
  if (far > 0.02) {
    ctx.strokeStyle = `rgba(214,222,214,${0.06 * far})`;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i += 1) {
      ctx.beginPath(); disc(ctx, cam.cx, cam.cy, lerp(R_FIRST, R_LAST, i / 4) * cam.k); ctx.stroke();
    }
    for (const band of scene.bands) {
      const on = pickedSport && (band.a.sport === pickedSport || band.b.sport === pickedSport);
      const [ax, ay, da] = project(cam, band.a.theta, radiusOf(cam, band.a));
      const [bx, by, db] = project(cam, band.b.theta, radiusOf(cam, band.b));
      if (Math.abs(da) > cam.seam || Math.abs(db) > cam.seam) continue;
      const apart = Math.abs(wrap(band.b.theta - band.a.theta)) / 180;
      const pull = 0.5 * (1 - apart) ** 1.5;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(cam.cx + (ax + bx - 2 * cam.cx) * pull, cam.cy + (ay + by - 2 * cam.cy) * pull, bx, by);
      ctx.strokeStyle = `rgba(246,161,82,${(on ? 0.95 : pickedSport ? 0.05 : 0.3) * far * far})`;
      ctx.lineWidth = on ? 1.4 : 0.8;
      ctx.stroke();
    }
  }

  const labels = [];
  const hits = [];
  for (const sport of scene.sports) {
    const dMid = Math.abs(wrap(sport.mid - cam.phi));
    const halfSpan = (sport.to - sport.from) / 2;
    if ((dMid - halfSpan) * cam.a > cam.seam) continue;
    const dim = pickedSport && pickedSport !== sport.id && cam.u < 0.5 ? 0.3 : 1;
    // px between two tiers of this sport (from afar a short tree is stretched more)
    const rowGap = lerp(sport.step, N_STEP, cam.u) * cam.k;
    // towards the seam at the back the sport fades out
    const fade = (cam.a < 1.01 ? 1 : Math.min(1, Math.max(0, (cam.seam - (dMid - halfSpan) * cam.a) / 22))) * dim;
    ctx.globalAlpha = fade;

    // from afar: the sector of the picked sport
    if (pickedSport === sport.id && far > 0.05) {
      const a0 = (wrap(sport.from - 0.6 - cam.phi) * cam.a - 90) * RAD;
      const a1 = (wrap(sport.to + 0.6 - cam.phi) * cam.a - 90) * RAD;
      ctx.beginPath();
      ctx.arc(cam.cx, cam.cy, (R_TRUNK + 4) * cam.k, a0, a1);
      ctx.arc(cam.cx, cam.cy, (R_RIM + 34) * cam.k, a1, a0, true);
      ctx.closePath();
      ctx.fillStyle = `rgba(246,161,82,${0.07 * far})`;
      ctx.fill();
    }

    // wood: boughs and twigs, the ones that lead to something done in gold
    const wood = Math.max(1, Math.min(4.6, 1.5 * cam.k / cam.k0 * 0.5 + 0.6));
    for (const gold of [false, true]) {
      ctx.beginPath();
      for (const zweig of sport.zweige) {
        const fed = zweig.roots.some(isDone);
        if (fed === gold) boughPath(ctx, cam, sport, zweig, foot);
        for (const item of zweig.roots) if (isDone(item) === gold) twigPath(ctx, cam, zweig, item);
      }
      ctx.strokeStyle = gold ? GOLD : '#c9651b';
      ctx.lineWidth = gold ? wood + 0.6 : wood;
      ctx.stroke();
      if (gold) animated = flow(ctx, time, wood) || animated;
    }

    // veins: the lines between the talents
    const vein = Math.min(1.8, 0.6 + cam.u * 1.2);
    ctx.beginPath();
    for (const edge of sport.edges) if (!(isDone(edge.a) && isDone(edge.b))) curve(ctx, cam, edge.a.theta, radiusOf(cam, edge.a), edge.b.theta, radiusOf(cam, edge.b));
    ctx.strokeStyle = `rgba(228,211,185,${picked ? 0.14 : lerp(0.22, 0.4, cam.u)})`;
    ctx.lineWidth = vein;
    ctx.stroke();
    ctx.beginPath();
    let any = false;
    for (const edge of sport.edges) if (isDone(edge.a) && isDone(edge.b)) any = curve(ctx, cam, edge.a.theta, radiusOf(cam, edge.a), edge.b.theta, radiusOf(cam, edge.b)) || any;
    if (any) {
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = vein + 1;
      ctx.stroke();
      animated = flow(ctx, time, vein + 1) || animated;
    }
    // the way to the picked talent
    if (picked && picked.sport === sport.id) {
      ctx.beginPath();
      for (const edge of sport.edges) if (path.has(edge.a.id) && path.has(edge.b.id)) curve(ctx, cam, edge.a.theta, radiusOf(cam, edge.a), edge.b.theta, radiusOf(cam, edge.b));
      ctx.strokeStyle = COPPER_BRIGHT;
      ctx.lineWidth = vein + 1.4;
      ctx.stroke();
    }

    // the talents
    for (const item of sport.nodes) {
      const r = radiusOf(cam, item);
      const [x, y, d] = project(cam, item.theta, r);
      item.shown = Math.abs(d) <= cam.seam && x > -60 && x < cam.w + 60 && y > -60 && y < cam.h + 90;
      if (!item.shown) continue;
      const pitch = r * cam.k * cam.a * scene.colRad;
      const big = BIG[item.node.art] || 1;
      const R = Math.min(RMAX[item.node.art], Math.max(1.15 * big, 0.42 * pitch * big), Math.max(1.15 * big, 0.4 * rowGap * big));
      item.x = x; item.y = y; item.size = R;
      const state = pending.has(item.id) ? 'arbeit' : stateOf(item.id);
      const off = picked && picked.sport === sport.id && !path.has(item.id) && !picked.node.next.includes(item.node);
      ctx.globalAlpha = fade * (off ? 0.4 : 1);
      const reach = reachOf(item.node, R);
      if (state === 'arbeit') {
        // in work: a ring that breathes
        animated = true;
        const breath = 0.5 + 0.5 * Math.sin(time / 420);
        ctx.beginPath(); disc(ctx, x, y, reach + 3 + 2.5 * breath);
        ctx.strokeStyle = `rgba(246,161,82,${0.45 + 0.4 * breath})`;
        ctx.lineWidth = Math.max(1, R * 0.12);
        ctx.stroke();
      }
      if (R >= 8) {
        shield(ctx, item, x, y, R, state, images);
      } else {
        ctx.beginPath(); disc(ctx, x, y, R);
        ctx.fillStyle = state === 'fertig' ? GOLD : state === 'verblasst' ? FADED : COLOURS[item.node.werte[0]];
        ctx.fill();
        if (big > 1 || state === 'fertig') {
          ctx.beginPath(); disc(ctx, x, y, R + 1.2);
          ctx.strokeStyle = state === 'fertig' ? GOLD_BRIGHT : COPPER_BRIGHT;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
      if (state === 'offen' && R >= 3) {
        // open: a fine bright ring, here one can begin
        ctx.beginPath(); disc(ctx, x, y, R >= 8 ? reach + 2.8 : R + (big > 1 ? 2.8 : 1.8));
        ctx.strokeStyle = 'rgba(243,233,216,0.8)';
        ctx.lineWidth = R >= 8 ? 1.3 : 0.8;
        ctx.stroke();
      }
      if (picked === item) {
        ctx.beginPath(); disc(ctx, x, y, reach + 6);
        ctx.strokeStyle = COPPER_BRIGHT; ctx.lineWidth = 2.2; ctx.stroke();
      }
      hits.push(item);
      // its name, and with more room its Schranke below
      if (R >= 12 && rowGap >= 64) labels.push({ item, state, gate: rowGap >= 100, alpha: ctx.globalAlpha, weight: (picked === item ? 100 : 0) + (path.has(item.id) ? 20 : 0) + (state === 'arbeit' ? 10 : 0) + (state === 'offen' ? 3 : 0) + big });
    }
    ctx.globalAlpha = fade;

    // the names of the Zweige at their feet, once there is room for them
    if (rowGap >= 52) {
      ctx.font = PLAQUE_FONT;
      for (const zweig of sport.zweige) {
        const [x, y, d] = project(cam, zweig.theta, footOfZweig(cam, zweig));
        if (Math.abs(d) > cam.seam || x < -120 || x > cam.w + 120 || y < -30 || y > cam.h + 30) continue;
        const text = zweig.name.toUpperCase();
        const w = ctx.measureText(text).width + 22;
        plate(ctx, x - w / 2, y - 12, w, 24);
        ctx.fillStyle = '#14262b'; ctx.fill();
        ctx.strokeStyle = 'rgba(232,121,31,0.65)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = '#e4d3b9'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(text, x, y + 0.5);
        zweig.x = x; zweig.y = y;
      }
    }

    // the shield of the sport: at the rim from afar, above its highest talent when near
    const [tx, ty, td] = project(cam, ...tipAt(cam, sport));
    sport.tip = null;
    if (Math.abs(td) <= cam.seam && tx > -80 && tx < cam.w + 80 && ty > -80 && ty < cam.h + 80) {
      const R = Math.min(26, Math.max(10, 27 * cam.k));
      const on = pickedSport === sport.id;
      ctx.beginPath(); disc(ctx, tx, ty + 1.5, R); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fill();
      const rim = ctx.createLinearGradient(tx - R, ty - R, tx + R, ty + R);
      rim.addColorStop(0, '#fbc590'); rim.addColorStop(0.35, '#ec7d27'); rim.addColorStop(1, '#461805');
      ctx.beginPath(); disc(ctx, tx, ty, R); ctx.fillStyle = rim; ctx.fill();
      ctx.beginPath(); disc(ctx, tx, ty, R * 0.76);
      const face = ctx.createRadialGradient(tx - R * 0.3, ty - R * 0.4, R * 0.1, tx, ty, R);
      face.addColorStop(0, '#557a80'); face.addColorStop(0.6, '#30494f'); face.addColorStop(1, '#172a2f');
      ctx.fillStyle = face; ctx.fill();
      emblem(ctx, images.sport(sport.id), tx, ty, R * 0.46);
      if (on) {
        ctx.beginPath(); disc(ctx, tx, ty, R + 3.5);
        ctx.strokeStyle = IVORY; ctx.lineWidth = 1.6; ctx.stroke();
      }
      sport.tip = { x: tx, y: ty, r: R };
      if (cam.u > 0.45) {
        ctx.font = SPORT_FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = IVORY; ctx.globalAlpha = fade * smooth(0.45, 0.75, cam.u);
        ctx.fillText(sport.tree.sport.name, tx, ty - R - 14);
      }
    }
  }
  ctx.globalAlpha = 1;

  // names: the important ones first, none over another
  labels.sort((a, b) => b.weight - a.weight);
  const taken = [];
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  for (const label of labels) {
    const { item } = label;
    ctx.font = NAME_FONT;
    let w = Math.max(...item.lines.map((line) => ctx.measureText(line).width));
    if (label.gate) { ctx.font = GATE_FONT; w = Math.max(w, ctx.measureText(item.gate).width); }
    w += 14;
    const rows = item.lines.length + (label.gate ? 1 : 0);
    const h = rows * 13 + 6;
    const box = { x: item.x - w / 2, y: item.y + item.size + (RING[item.node.art] || 0) + 5, w, h };
    if (taken.some((o) => box.x < o.x + o.w + 3 && o.x < box.x + box.w + 3 && box.y < o.y + o.h + 2 && o.y < box.y + box.h + 2)) continue;
    taken.push(box);
    ctx.globalAlpha = label.alpha;
    plate(ctx, box.x, box.y, box.w, box.h);
    ctx.fillStyle = picked === item ? '#1d3137' : '#101d21'; ctx.fill();
    ctx.strokeStyle = picked === item ? COPPER_BRIGHT : label.state === 'fertig' ? 'rgba(242,193,78,0.6)' : 'rgba(214,222,214,0.12)';
    ctx.lineWidth = 0.8; ctx.stroke();
    // what is done in gold, what is open or on the way bright, what is still closed quiet
    const bright = picked === item || path.has(item.id) || label.state === 'offen' || label.state === 'arbeit';
    ctx.font = NAME_FONT;
    ctx.fillStyle = label.state === 'fertig' ? GOLD_BRIGHT : bright ? IVORY : '#8fa09f';
    item.lines.forEach((line, i) => ctx.fillText(line, item.x, box.y + 14 + i * 13));
    if (label.gate) {
      ctx.font = GATE_FONT;
      ctx.fillStyle = label.state === 'fertig' ? GOLD : label.state === 'zu' || label.state === 'verblasst' ? '#a8845c' : COPPER_BRIGHT;
      ctx.fillText(item.gate, item.x, box.y + 14 + item.lines.length * 13);
    }
  }
  ctx.globalAlpha = 1;

  // the trunk: bark, four rings for the four values, the sign of the tree
  const R = R_TRUNK * cam.k;
  if (cam.cy - R < cam.h + 40) {
    const glow = ctx.createRadialGradient(cam.cx, cam.cy, R * 0.8, cam.cx, cam.cy, R * 1.4);
    glow.addColorStop(0, 'rgba(232,121,31,0.3)'); glow.addColorStop(1, 'rgba(232,121,31,0)');
    ctx.beginPath(); disc(ctx, cam.cx, cam.cy, R * 1.4); ctx.fillStyle = glow; ctx.fill();
    ctx.beginPath(); disc(ctx, cam.cx, cam.cy, R); ctx.fillStyle = '#101d21'; ctx.fill();
    ctx.strokeStyle = COPPER; ctx.lineWidth = Math.max(2, 5 * cam.k); ctx.stroke();
    STATS.forEach((st, i) => {
      ctx.beginPath(); disc(ctx, cam.cx, cam.cy, R * (1 - (9 + i * 9.5) / R_TRUNK));
      ctx.strokeStyle = COLOURS[st.id]; ctx.lineWidth = Math.max(1.2, 4.2 * cam.k); ctx.stroke();
    });
    emblem(ctx, images.tree(), cam.cx, cam.cy, Math.max(5, R * 0.17));
  }

  // something was just done: a light runs from the trunk to the talent
  for (const flight of flights) drawFlight(ctx, cam, flight, time, foot);

  draw.hits = hits;
  return animated;
}

// Bright strokes that wander along the line just drawn, like water running through it.
function flow(ctx, time, width) {
  ctx.save();
  ctx.setLineDash([7, 21]);
  ctx.lineDashOffset = -(time / 28) % 28;
  ctx.strokeStyle = GOLD_BRIGHT;
  ctx.lineWidth = Math.max(1, width * 0.55);
  ctx.stroke();
  ctx.restore();
  return true;
}

// flight: { sport, zweig, way: [items from the root to the talent], start }
export const FLIGHT_MS = 1900;
function drawFlight(ctx, cam, flight, time, foot) {
  const t = Math.min(1, (time - flight.start) / FLIGHT_MS);
  // the whole way as points on the screen
  const points = [];
  const add = (t1, r1, t2, r2) => {
    const half = (r1 + r2) / 2;
    const p0 = project(cam, t1, r1); const p1 = project(cam, t1, half); const p2 = project(cam, t2, half); const p3 = project(cam, t2, r2);
    for (let i = points.length ? 1 : 0; i <= 14; i += 1) {
      const s = i / 14; const q = 1 - s;
      points.push([q * q * q * p0[0] + 3 * q * q * s * p1[0] + 3 * q * s * s * p2[0] + s * s * s * p3[0], q * q * q * p0[1] + 3 * q * q * s * p1[1] + 3 * q * s * s * p2[1] + s * s * s * p3[1]]);
    }
  };
  const [first] = flight.way;
  const own = footOfZweig(cam, flight.zweig);
  add(flight.sport.mid, R_TRUNK, flight.zweig.theta, foot);
  if (own > foot + 0.5) add(flight.zweig.theta, foot, flight.zweig.theta, own);
  add(flight.zweig.theta, own, first.theta, radiusOf(cam, first));
  for (let i = 0; i + 1 < flight.way.length; i += 1) add(flight.way[i].theta, radiusOf(cam, flight.way[i]), flight.way[i + 1].theta, radiusOf(cam, flight.way[i + 1]));
  let total = 0;
  const lengths = points.map((p, i) => (i === 0 ? 0 : (total += Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]))));
  const head = total * (1 - (1 - Math.min(1, t / 0.85)) ** 2);
  const tail = Math.max(0, head - Math.max(90, total * 0.3));
  ctx.save();
  ctx.shadowColor = GOLD; ctx.shadowBlur = 14;
  ctx.strokeStyle = GOLD_BRIGHT; ctx.lineWidth = 3.4;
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
  ctx.beginPath(); disc(ctx, tip[0], tip[1], 4.5); ctx.fillStyle = '#ffffff'; ctx.fill();
  // arrived: a ring spreads from the talent
  if (t > 0.85) {
    const last = points[points.length - 1];
    const s = (t - 0.85) / 0.15;
    ctx.beginPath(); disc(ctx, last[0], last[1], 10 + 46 * s);
    ctx.strokeStyle = `rgba(255,240,184,${1 - s})`; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.restore();
}
