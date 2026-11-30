// Talentbaum: the frame of the map. It holds the canvas (drawn by
// talentdraw.js), listens to the fingers and moves the camera.
//
// There are two places to be, and nothing to rest at in between:
//   the crown    seen from afar, the trunk in the middle. One finger turns
//                it; a tap on a sport, spreading two fingers or the plus
//                button flies into the sport.
//   in a sport   one finger wanders, two fingers or the wheel zoom between
//                the whole sport and reading size. Zooming out further flies
//                back to the crown.
// The trunk has no use of its own, so nothing zooms into it.
//
// Inside a sport the frame cannot leave the trees:
//   below     the feet of the Zweige stay at the lower edge
//   above     it goes no higher than the highest of what lies in its width;
//             beside a tall Zweig it is led down to the short one (`outline`)
//   at rest   where nothing would be in the frame (the gap between two
//             sports, a hole in a tree) it glides to the nearest talent (`settle`)

import { h } from './dom.js';
import { pathTo } from '../talents/tree.js';
import { talentStates } from '../talents/stand.js';
import { dayNumber, dayOfNumber } from '../talents/progress.js';
import { dayKey } from '../days.js';
import {
  buildScene, makeCamera, setCamera, project, unproject, radiusOf, nearOf, farOf, footOf, footOfZweig, tipOf, tipAt, readZoom, drawFrame,
  FLIGHT_MS, R_TRUNK, R_RIM,
} from './talentdraw.js';

const DRAG_START = 6;
const FLY_MS = 850;
const TOP_ROOM = 64;      // px from the upper edge down to the shield of a sport, at the most
const TALENT_ROOM = 52;   // the same for a talent
const NAME_ROOM = 70;     // px below a talent for its name
const BELOW_FOOT = 10;    // how far below the feet of the Zweige the frame may reach (in units of the crown)
const BOTTOM_ROOM = 14;   // px left below that
const SIDE = (35 * Math.PI) / 180;
const BLEND = 1.5;        // degrees over which the top of one sport leads over to the next
const SIDE_IN = 80;       // px from a side of the frame: further inside, a thing counts fully for how high one may go
const SLOPE = 3;          // nearer to the side it counts less: px lower for every px further out
const SLOPE_OUT = 10;     // and beyond the side of the frame soon not at all
const EDGE = 24;          // px from the edges: nearer than that, a talent does not count as seen
const EDGE_BELOW = 56;    // (below it stands its name)
const RAD = Math.PI / 180;
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const wrap = (deg) => deg - 360 * Math.round(deg / 360);
const smooth = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

// all: from talentTrees(). on: { pick(item|null), sport(sport|null), focus(sport|null) }
export function talentMap(all, on) {
  const scene = buildScene(all);
  const cam = makeCamera(scene);
  const canvas = h('canvas', { class: 'tm-canvas' });
  const ctx = canvas.getContext('2d');
  const card = h('aside', { class: 'tt-card', hidden: true });
  const zoom = h('div', { class: 'tt-zoom' },
    h('button', { class: 'icon-btn', 'aria-label': 'Näher', onclick: () => zoomStep(1) }, '+'),
    h('button', { class: 'icon-btn', 'aria-label': 'Weiter weg', onclick: () => zoomStep(-1) }, '−'));
  const stage = h('div', { class: 'tm-stage' }, canvas, zoom, card);

  let stand = null;                 // what every talent is right now (stand.js)
  let states = new Map();
  let picked = null;                // a talent (an item of the scene)
  let pickedSport = null;           // the id of a sport whose card lies open
  let path = new Set();
  let focus = null;
  let flights = [];
  const pending = new Set();        // done, but the light has not arrived yet
  let running = false;
  let fly = null;
  const draw = { ctx, scene, cam, hits: [], redraw: () => start() };

  const stateOf = (id) => states.get(id) || 'zu';

  // --- drawing -----------------------------------------------------------------
  function frame(now) {
    running = false;
    if (!canvas.isConnected || cam.w < 40) return;
    if (fly) stepFly(now);
    flights = flights.filter((flight) => {
      if (now - flight.start < FLIGHT_MS) return true;
      pending.delete(flight.id);
      return false;
    });
    // the card opens or closes: where the frame may be follows it, not at a jump
    const covered = coverNow();
    const follows = Math.abs(covered - cam.cover) > 0.5 && !still();
    cam.cover = follows ? cam.cover + (covered - cam.cover) * 0.22 : covered;
    setCamera(cam);
    const animated = drawFrame(Object.assign(draw, { time: now, stateOf, picked, path, pickedSport, flights, pending }));
    if (!fly) tellFocus();
    if ((animated && !still()) || fly || flights.length > 0 || follows) start();
  }
  function start() {
    if (!running) { running = true; requestAnimationFrame(frame); }
  }
  const redraw = start;

  // --- where the camera may be ----------------------------------------------------
  // The sport in whose sector a direction lies (or the nearest one).
  const sportAt = (theta) => scene.sports.reduce((best, s) => (Math.abs(wrap(s.mid - theta)) - (s.to - s.from) / 2 < Math.abs(wrap(best.mid - theta)) - (best.to - best.from) / 2 ? s : best));

  // How far out the sport reaches one looks at; between two sports the one leads over to the other.
  function ownTip(c) {
    let sum = 0;
    let weight = 0;
    for (const s of scene.sports) {
      const off = Math.abs(wrap(s.mid - c.phi)) - (s.to - s.from) / 2;
      const w = 1 - smooth(-BLEND, BLEND, off);
      if (w > 0) { sum += w * tipOf(c, s); weight += w; }
    }
    return weight > 0 ? sum / weight : tipOf(c, sportAt(c.phi));
  }

  // The highest and the lowest of what lies in the width of the frame, with the
  // room it needs, as radii in the middle of the frame: talents, the shields of
  // the sports and the feet of the Zweige (a Zweig that builds on another
  // begins higher up). What lies near a side or beyond it counts less the
  // further out it is, so the frame is led gently along the outline of the trees.
  function outline(c) {
    const inner = Math.max(30, c.w / 2 - SIDE_IN);
    let top = -Infinity;
    let ground = Infinity;
    const see = (theta, r, above, below) => {
      const ang = wrap(theta - c.phi) * c.a * RAD;
      if (Math.abs(ang) > 1.5) return;                       // (on the far side of the crown)
      const beyond = Math.max(0, Math.abs(r * c.k * Math.sin(ang)) - inner);
      const less = (SLOPE * Math.min(beyond, SIDE_IN) + SLOPE_OUT * Math.max(0, beyond - SIDE_IN)) / c.k;
      const y = r * Math.cos(ang);
      if (above !== null) top = Math.max(top, y + above / c.k - less);
      if (below !== null) ground = Math.min(ground, y - below / c.k + less);
    };
    for (const s of scene.sports) {
      see(...tipAt(c, s), TOP_ROOM, null);
      for (const zweig of s.zweige) see(zweig.theta, footOfZweig(c, zweig), null, BELOW_FOOT * c.k + BOTTOM_ROOM);
      for (const item of s.nodes) see(item.theta, radiusOf(c, item), TALENT_ROOM, NAME_ROOM);
    }
    return { top, ground };
  }

  // The lower limit, and how far up the sport reaches one looks at (both for the middle of the frame).
  function bounds(c) {
    const half = c.h / 2;
    // px from the middle of the frame down to where it ends, or to where the card begins
    const below = half - c.cover;
    const ring = footOf(c) * c.k;
    // Below, the feet of the Zweige stay at the lower edge. At the sides of the
    // frame they lie lower than in the middle, the ring is round (counted as
    // far to the side as the frame reaches, but not further than a sport is wide).
    const droop = ring * (1 - Math.cos(Math.min(SIDE, Math.asin(Math.min(1, c.w / 2 / ring)))));
    return {
      low: footOf(c) - BELOW_FOOT + (below - droop - BOTTOM_ROOM) / c.k,
      own: ownTip(c) - (half - TOP_ROOM) / c.k,
      below,
    };
  }

  // Between which radii the middle of the frame may lie inside a sport.
  function range(c) {
    const { low: floor, own, below } = bounds(c);
    // a sport smaller than the frame stands in its middle
    if (own < floor) return [(floor + own) / 2, (floor + own) / 2];
    // otherwise no higher and no lower than there is something to see
    const { top, ground } = outline(c);
    if (top === -Infinity || ground === Infinity) return [floor, floor];
    const high = top - c.h / 2 / c.k;
    const low = ground + below / c.k;
    // (less to see than the frame is tall: it stands in the middle)
    if (low > high) return [Math.max(floor, (low + high) / 2), Math.max(floor, (low + high) / 2)];
    return [Math.max(floor, low), Math.max(floor, high)];
  }

  // The whole of a sport in the frame: the camera for it. The zoom of the
  // tallest sport is the furthest out one can be inside (`innerZoom`).
  let fits = new Map();
  function overview(sport) {
    const key = `${sport.id} ${cam.w} ${cam.h}`;
    if (fits.has(key)) return fits.get(key);
    const c = { ...cam, limit: null, phi: sport.mid, m: 0 };
    for (let t = readZoom(cam); ; t -= 0.02) {
      c.t = Math.max(0.3, t);
      c.m = 0; setCamera(c);                      // (works out k, u and a for this zoom)
      const { low, own } = bounds(c);
      // smaller than the frame it stands in the middle; taller, one enters at its foot
      c.m = own < low ? (low + own) / 2 : low;
      c.cy = c.h / 2 + c.m * c.k;
      const xs = sport.nodes.map((item) => project(c, item.theta, radiusOf(c, item))[0]);
      // it fits once it is smaller than the frame, upwards and sideways
      if ((own <= low && Math.min(...xs) > 36 && Math.max(...xs) < c.w - 36) || c.t <= 0.3) break;
    }
    const found = { phi: c.phi, m: c.m, t: c.t };
    fits.set(key, found);
    return found;
  }
  let inner = null;
  const innerZoom = () => {
    if (inner === null || inner.w !== cam.w || inner.h !== cam.h) {
      inner = { w: cam.w, h: cam.h, t: 1 };       // (while it is worked out, nothing asks for it)
      inner.t = Math.min(...scene.sports.map((sport) => overview(sport).t));
    }
    return inner.t;
  };
  const isHome = () => cam.t < 0.02;

  // From afar the crown sits in the middle; flying in, the frame is led to where it may be.
  cam.limit = (c) => {
    if (c.w < 40) return [0, 0];
    const inside = smooth(0, innerZoom(), c.t);
    if (inside <= 0) return [0, 0];
    const [least, most] = range(c);
    return [least * inside, most * inside];
  };

  // Is there a talent or the shield of a sport in the free part of the frame, far enough from its edges?
  function somethingSeen(c, free) {
    const right = free.x + free.w;
    const bottom = free.y + free.h;
    for (const s of scene.sports) {
      const [tx, ty, td] = project(c, ...tipAt(c, s));
      if (Math.abs(td) < 85 && tx > free.x + EDGE && tx < right - EDGE && ty > free.y + EDGE + 16 && ty < bottom - EDGE) return true;
      for (const item of s.nodes) {
        const [x, y, d] = project(c, item.theta, radiusOf(c, item));
        if (Math.abs(d) < 85 && x > free.x + EDGE && x < right - EDGE && y > free.y + EDGE && y < bottom - EDGE_BELOW) return true;
      }
    }
    return false;
  }

  // At rest nothing would be in the frame: the map glides to the nearest
  // talent and brings it well inside.
  function settle() {
    if (fly || isHome() || cam.w < 40) return;
    const free = freeBox();
    cam.cover = cam.h - free.h;
    setCamera(cam);
    if (somethingSeen(cam, free)) return;
    const box = { x0: free.x + free.w * 0.22, x1: free.x + free.w * 0.78, y0: free.y + free.h * 0.2, y1: free.y + free.h * 0.62 };
    let best = null;
    for (const s of scene.sports) {
      for (const item of s.nodes) {
        const [x, y, d] = project(cam, item.theta, radiusOf(cam, item));
        if (Math.abs(d) > 85) continue;
        const tx = Math.min(box.x1, Math.max(box.x0, x));
        const ty = Math.min(box.y1, Math.max(box.y0, y));
        const far = Math.hypot(x - tx, y - ty);
        if (!best || far < best.far) best = { item, tx, ty, far };
      }
    }
    if (!best) return;
    const to = { ...cam };
    keepAt(to, fixed(best.item.theta, radiusOf(cam, best.item)), best.tx, best.ty);
    // (where it cannot be brought any nearer, the map stays as it is)
    if (Math.abs(wrap(to.phi - cam.phi)) < 0.01 && Math.abs(to.m - cam.m) * cam.k < 1) return;
    flyTo(to, 360);
  }

  function tellFocus(c = cam) {
    const sport = c.t > innerZoom() - 0.05 ? sportAt(c.phi) : null;
    if (sport !== focus) { focus = sport; on.focus(sport); }
  }

  // --- moving the camera -----------------------------------------------------------
  // The point of the crown under a point of the screen, so that it can be held
  // there while the zoom changes: its direction and its radius from afar and from near.
  const anchorAt = (x, y) => {
    const p = unproject(cam, x, y);
    const sport = sportAt(p.theta);
    const far = farOf(cam, sport, p.r);
    return { theta: p.theta, far, near: nearOf(cam, sport, far) };
  };
  // (a point given by its radius as it is now; it does not change with the zoom)
  const fixed = (theta, r) => ({ theta, far: r, near: r });

  // Turns and shifts the camera until the point w lies at (px, py). Where the
  // frame may go no further up or down, w still follows the finger sideways.
  function keepAt(c, w, px, py) {
    setCamera(c);                                   // (k, u and a for this zoom)
    const r = w.far + (w.near - w.far) * c.u;
    if (c.t < 0.02) {
      // the crown from afar only turns: w takes the direction of the finger
      const dx = px - c.cx;
      const dy = py - c.cy;
      if (dx * dx + dy * dy > 400) c.phi = w.theta - Math.atan2(dx, -dy) / RAD / c.a;
    } else {
      // sideways the turn decides alone, the height then gives how far out the frame lies
      const ang = Math.asin(Math.max(-1, Math.min(1, (px - c.cx) / (r * c.k))));
      c.phi = w.theta - ang / RAD / c.a;
      c.m = (py - c.h / 2 + r * c.k * Math.cos(ang)) / c.k;
    }
    setCamera(c);
  }

  function flyTo(to, ms = FLY_MS) {
    const from = { phi: cam.phi, m: cam.m, t: cam.t };
    to.cover = coverNow();
    setCamera(to);
    // the name above the map says where it goes, not what passes by on the way
    tellFocus(to);
    if (still()) { Object.assign(cam, { phi: to.phi, m: to.m, t: to.t }); fly = null; redraw(); return; }
    const turn = wrap(to.phi - from.phi);
    // a long way round the crown: out of it, turn, and in again
    const far = from.t > 0.05 && to.t > 0.05 ? smooth(12, 80, Math.abs(turn)) : 0;
    fly = { from, to: { phi: from.phi + turn, m: to.m, t: to.t }, start: performance.now(), ms: ms * (1 + 0.9 * far), far };
    start();
  }
  function stepFly(now) {
    const s = Math.min(1, (now - fly.start) / fly.ms);
    const e = s < 0.5 ? 4 * s * s * s : 1 - ((-2 * s + 2) ** 3) / 2;
    const out = fly.far * Math.sin(Math.PI * e);                  // how far out of the crown, 0..1
    const turned = e + (smooth(0.15, 0.85, e) - e) * fly.far;     // it turns while it is out
    const t = fly.from.t + (fly.to.t - fly.from.t) * e;
    cam.t = t - out * Math.max(0, t - 0.06);
    cam.phi = fly.from.phi + (fly.to.phi - fly.from.phi) * turned;
    setCamera(cam);
    cam.m = (fly.from.m + (fly.to.m - fly.from.m) * e) * (1 - out);
    if (s >= 1) { fly = null; settle(); }
  }

  // The part of the frame the card leaves free: on a phone the card lies over
  // the lower part as a sheet, on a wide screen it stands at the right.
  function freeBox() {
    const box = { x: 0, y: 0, w: cam.w, h: cam.h };
    if (card.hidden) return box;
    const frameBox = stage.getBoundingClientRect();
    const cardBox = card.getBoundingClientRect();
    if (cardBox.width > frameBox.width * 0.7) box.h = Math.max(120, cardBox.top - frameBox.top - 4);
    else box.w = Math.max(160, cardBox.left - frameBox.left - 4);
    return box;
  }
  // How much of the lower part of the frame the card covers.
  const coverNow = () => cam.h - freeBox().h;

  const closeCards = () => { if (picked || pickedSport) pickSport(null); };

  function flyHome() {
    closeCards();
    flyTo({ ...cam, t: 0, m: 0 });
  }
  // Into a sport: whatever card lies open gives the view free.
  function flyToSport(sport) {
    closeCards();
    flyTo({ ...cam, ...overview(sport) });
  }
  // To a Zweig, at reading size. Is it taller than the frame, the part of it
  // that holds the most talents (the lower one, if two hold as many).
  function flyToZweig(sport, zweigId) {
    const zweig = sport.zweige.find((z) => z.id === zweigId);
    closeCards();
    const c = { ...cam, phi: zweig.theta, t: readZoom(cam) };
    setCamera(c);
    const rs = zweig.nodes.map((item) => radiusOf(c, item)).sort((a, b) => a - b);
    const reach = (c.h - 96 - 40) / c.k;
    const held = (from) => zweig.nodes.filter((item) => radiusOf(c, item) >= from - 0.5 && radiusOf(c, item) <= from + reach);
    const from = rs.reduce((best, r) => (held(r).length > held(best).length ? r : best), rs[0]);
    const inView = held(from);
    const thetas = inView.map((item) => item.theta);
    const top = Math.max(...inView.map((item) => radiusOf(c, item)));
    c.phi = (Math.min(...thetas) + Math.max(...thetas)) / 2;
    // what is held stands in the middle; a tall part stands on the lower edge
    c.m = top - from < reach * 0.6 ? (from + top) / 2 + 10 / c.k : from + (c.h / 2 - 96) / c.k;
    flyTo(c);
  }
  function flyToItem(item) {
    const box = freeBox();
    const c = { ...cam, cover: cam.h - box.h, t: Math.max(cam.t, readZoom(cam)) };
    setCamera(c);
    c.phi = item.theta; c.m = radiusOf(c, item);
    keepAt(c, fixed(item.theta, radiusOf(c, item)), box.x + box.w / 2, box.y + box.h / 2 - 16);
    flyTo(c);
  }

  // The buttons: one step nearer or further away; from the crown into the
  // sport that stands at the top, from the whole sport back to the crown.
  function zoomStep(dir) {
    if (fly) return;
    if (isHome()) { if (dir > 0) flyToSport(sportAt(cam.phi)); return; }
    const least = innerZoom();
    // where a whole step further out is not possible any more, it goes back to the crown
    if (dir < 0 && cam.t - 0.16 < least - 0.02) { flyHome(); return; }
    const to = { ...cam, t: Math.min(1, Math.max(least, cam.t + dir * 0.16)) };
    keepAt(to, anchorAt(cam.w / 2, cam.h / 2), cam.w / 2, cam.h / 2);
    flyTo(to, 320);
  }
  // Two fingers or the wheel: nearer or further at the point (x, y).
  // Returns false once it has flown off to the crown or into a sport.
  function zoomAt(w, x, y, t) {
    if (isHome()) {
      if (t > cam.t + 0.03) { flyToSport(sportAt(w.theta)); return false; }
      return true;
    }
    const least = innerZoom();
    if (t < least - 0.07) { flyHome(); return false; }
    cam.t = Math.min(1, Math.max(least, t));
    keepAt(cam, w, x, y);
    redraw();
    return true;
  }

  // --- picking ---------------------------------------------------------------------
  function pick(item, { show = true } = {}) {
    picked = item;
    pickedSport = null;
    path = item ? pathTo(item.node, scene.byId.get(item.sport).tree.byId) : new Set();
    on.pick(item);
    if (item && show) requestAnimationFrame(() => flyToItem(item));
    redraw();
  }
  function pickSport(sport) {
    picked = null;
    path = new Set();
    pickedSport = sport ? sport.id : null;
    on.sport(sport);
    redraw();
  }

  function tap(x, y) {
    // a talent, if they are large enough to be meant
    let best = null;
    let bestD = Infinity;
    for (const item of draw.hits) {
      const d = Math.hypot(item.x - x, item.y - y);
      if (d < Math.max(item.size + 9, 15) && d < bestD && item.size >= 5) { best = item; bestD = d; }
    }
    if (best) { pick(best); return; }
    const tip = scene.sports.find((s) => s.tip && Math.hypot(s.tip.x - x, s.tip.y - y) < s.tip.r + 8) || null;
    if (isHome()) {
      // from afar: straight into the sport that was touched
      const p = unproject(cam, x, y);
      const far = anchorAt(x, y).far;
      const sport = tip || (far > R_TRUNK && far < R_RIM + 40 && scene.sports.find((s) => Math.abs(wrap(s.mid - p.theta)) <= (s.to - s.from) / 2 + 0.6)) || null;
      if (sport) flyToSport(sport);
      return;
    }
    // inside: the shield of a sport shows its card, a tap beside everything closes what lies open
    if (tip) pickSport(tip.id === pickedSport ? null : tip);
    else closeCards();
  }

  // --- fingers ---------------------------------------------------------------------
  const fingers = new Map();
  let wheelRest = 0;
  let grab = null;          // what one finger holds
  let pinch = null;
  let moved = false;
  const local = (e) => {
    const box = canvas.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (fly) return;        // a flight is short; it lands first
    const p = local(e);
    fingers.set(e.pointerId, p);
    canvas.setPointerCapture?.(e.pointerId);
    if (fingers.size === 1) { moved = false; grab = { start: p, w: null }; pinch = null; }
    if (fingers.size === 2) {
      const [a, b] = [...fingers.values()];
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y), t: cam.t, w: anchorAt(mid.x, mid.y) };
      grab = null;
      moved = true;
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!fingers.has(e.pointerId)) return;
    const p = local(e);
    fingers.set(e.pointerId, p);
    if (fly) return;
    if (pinch && fingers.size === 2) {
      const [a, b] = [...fingers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch.dist > 0 && dist > 0) {
        const t = pinch.t + Math.log(dist / pinch.dist) / Math.log(cam.k1 / cam.k0);
        if (!zoomAt(pinch.w, (a.x + b.x) / 2, (a.y + b.y) / 2, t)) pinch = null;
      }
    } else if (grab && fingers.size === 1) {
      if (!moved && Math.hypot(p.x - grab.start.x, p.y - grab.start.y) > DRAG_START) {
        moved = true;
        grab.w = anchorAt(grab.start.x, grab.start.y);
        stage.classList.add('is-dragging');
      }
      if (moved && grab.w) { keepAt(cam, grab.w, p.x, p.y); redraw(); }
    }
  });
  const lift = (e) => {
    if (!fingers.has(e.pointerId)) return;
    const p = fingers.get(e.pointerId);
    fingers.delete(e.pointerId);
    stage.classList.remove('is-dragging');
    if (fingers.size === 0 && !moved && !fly && e.type === 'pointerup') tap(p.x, p.y);
    if (fingers.size === 1 && !fly) {
      // one finger stays after two: it holds the map where it is
      const [rest] = [...fingers.values()];
      grab = { start: rest, w: anchorAt(rest.x, rest.y) };
      pinch = null;
    }
    if (fingers.size === 0) {
      grab = null; pinch = null;
      if (moved && !fly) settle();
    }
  };
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (fly) return;
    const p = local(e);
    zoomAt(anchorAt(p.x, p.y), p.x, p.y, cam.t - e.deltaY * (e.ctrlKey ? 0.006 : 0.0011));
    // once the wheel rests
    clearTimeout(wheelRest);
    wheelRest = setTimeout(settle, 220);
  }, { passive: false });
  // the card and the buttons belong to themselves
  for (const el of [card, zoom]) el.addEventListener('pointerdown', (e) => e.stopPropagation());

  new ResizeObserver(() => {
    const w = stage.clientWidth;
    const hgt = stage.clientHeight;
    if (w === 0 || hgt === 0) return;
    const ratio = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(hgt * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    cam.w = w; cam.h = hgt;
    fits = new Map();
    // the frame has another shape: what was inside stays inside
    if (!isHome() && !fly && cam.t < innerZoom()) cam.t = innerZoom();
    if (!fly && fingers.size === 0) settle();
    redraw();
  }).observe(stage);
  document.fonts?.ready.then(redraw);

  // --- what is done ------------------------------------------------------------------
  // The way of the light: from a talent the Zweig begins with up to the one just done.
  function wayTo(item, sport) {
    const way = [item];
    let cur = item;
    while (cur.node.nach.length > 0) {
      const before = cur.node.nach.map((id) => sport.byId.get(id)).filter((it) => it && stateOf(it.id) === 'fertig');
      const next = before.find((it) => it.node === cur.node.parent) || before[0];
      if (!next || way.includes(next)) break;
      way.unshift(next);
      cur = next;
    }
    return way;
  }

  // talents: world.talente. later: days from today, to look at what fades (only for trying out)
  let today = dayKey();
  function refresh(talents, later = 0) {
    const before = states;
    today = dayOfNumber(dayNumber(dayKey()) + later);
    stand = talentStates(all, talents, today);
    states = new Map([...stand.byId].map(([id, info]) => [id, info.state]));
    if (before.size > 0 && !still()) {
      for (const [id, state] of states) {
        if (state !== 'fertig' || before.get(id) === 'fertig') continue;
        // just done (or brought back): the light runs in the sport one is looking at
        const list = scene.places.get(id);
        const item = (picked && picked.id === id && picked) || list.find((it) => it.sport === focus?.id) || list[0];
        const sport = scene.byId.get(item.sport);
        const way = wayTo(item, sport);
        pending.add(id);
        flights.push({ id, sport, zweig: sport.zweige.find((z) => z.id === way[0].node.zweig), way, start: performance.now() });
      }
    }
    redraw();
  }

  const api = {
    el: stage,
    camera: cam,
    card,
    scene,
    refresh,
    redraw,
    stateOf,
    infoOf: (id) => stand.byId.get(id),
    today: () => today,
    missing: (id, sportId) => stand.missing(id, sportId),
    pick,
    pickSport,
    picked: () => picked,
    pickedSport: () => (pickedSport ? scene.byId.get(pickedSport) : null),
    flyToSport,
    flyToZweig,
    flyHome,
    isHome,
    innerZoom,
    settle,
    // a talent by its id, in a sport if it is given
    find: (id, sportId = null) => (scene.places.get(id) || []).find((item) => !sportId || item.sport === sportId) || null,
  };
  stage.talentMap = api;      // for trying things out from outside (tests)
  return api;
}
