// Talentbaum: the frame of the map. It holds the canvas (drawn by
// talentdraw.js), listens to the fingers and moves the camera: one finger
// turns the crown or wanders over it, two fingers or the wheel zoom, a tap
// picks a sport or a talent. It also flies to a sport, a Zweig or a talent
// and lets a light run from the trunk to a talent that was just done.

import { h } from './dom.js';
import { pathTo } from '../talents/tree.js';
import { talentState } from '../talents/progress.js';
import { buildScene, makeCamera, setCamera, project, unproject, radiusOf, nearOf, farOf, readZoom, drawFrame, FLIGHT_MS, R_TRUNK, R_RIM } from './talentdraw.js';

const DRAG_START = 6;
const FLY_MS = 850;
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const wrap = (deg) => deg - 360 * Math.round(deg / 360);
const smooth = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

// all: from talentTrees(). on: { pick(item|null), sport(sport|null), focus(sport|null) }
export function talentMap(all, on) {
  const scene = buildScene(all);
  const cam = makeCamera(scene.reach);
  const canvas = h('canvas', { class: 'tm-canvas' });
  const ctx = canvas.getContext('2d');
  const card = h('aside', { class: 'tt-card', hidden: true });
  const zoom = h('div', { class: 'tt-zoom' },
    h('button', { class: 'icon-btn', 'aria-label': 'Näher', onclick: () => zoomBy(0.14) }, '+'),
    h('button', { class: 'icon-btn', 'aria-label': 'Weiter weg', onclick: () => zoomBy(-0.14) }, '−'));
  const stage = h('div', { class: 'tm-stage' }, canvas, zoom, card);

  let talents = {};                 // world.talente
  let states = new Map();
  let picked = null;                // a talent (an item of the scene)
  let pickedSport = null;           // the id of a sport, picked from afar
  let path = new Set();
  let focus = null;
  let flights = [];
  const pending = new Set();        // done, but the light has not arrived yet
  let dirty = true;
  let running = false;
  let fly = null;
  const draw = { ctx, scene, cam, hits: [], redraw: () => { dirty = true; start(); } };

  const stateOf = (id) => states.get(id) || 'zu';
  const placesOf = (id) => scene.places.get(id).map((item) => item.node);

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
    setCamera(cam);
    const animated = drawFrame(Object.assign(draw, { time: now, stateOf, picked, path, pickedSport, flights, pending }));
    dirty = false;
    if (!fly) tellFocus();
    if ((animated && !still()) || fly || flights.length > 0) start();
  }
  function start() {
    if (!running) { running = true; requestAnimationFrame(frame); }
  }
  const redraw = () => { dirty = true; start(); };

  // The sport one looks into, once one is near enough (c: where the camera is, or where it flies to).
  function tellFocus(c = cam) {
    let sport = null;
    if (c.t > 0.24) {
      sport = scene.sports.find((s) => Math.abs(wrap(s.mid - c.phi)) <= (s.to - s.from) / 2 + 1.2) || null;
    }
    if (sport !== focus) { focus = sport; on.focus(sport); }
  }

  // --- the camera ---------------------------------------------------------------
  // The sport in whose sector a direction lies (or the nearest one).
  const sportAt = (theta) => scene.sports.reduce((best, s) => (Math.abs(wrap(s.mid - theta)) - (s.to - s.from) / 2 < Math.abs(wrap(best.mid - theta)) - (best.to - best.from) / 2 ? s : best));
  // The point of the crown under a point of the screen, so that it can be held
  // there while the zoom changes: its direction and its radius from afar and from near.
  const anchorAt = (x, y) => {
    const p = unproject(cam, x, y);
    const sport = sportAt(p.theta);
    const far = farOf(cam, sport, p.r);
    return { theta: p.theta, far, near: nearOf(sport, far) };
  };
  const place = (c, w) => project(c, w.theta, w.far + (w.near - w.far) * c.u);

  // Turns and shifts the camera until the point w lies at (px, py).
  function keepAt(c, w, px, py) {
    for (let i = 0; i < 6; i += 1) {
      setCamera(c);
      const [x, y] = place(c, w);
      const ex = px - x;
      const ey = py - y;
      if (ex * ex + ey * ey < 0.04) break;
      const d = 0.02;
      const { phi, m } = c;
      c.phi = phi + d; setCamera(c);
      const [x1, y1] = place(c, w);
      c.phi = phi; c.m = m + d; setCamera(c);
      const [x2, y2] = place(c, w);
      c.m = m;
      const a = (x1 - x) / d; const b = (x2 - x) / d; const e = (y1 - y) / d; const f = (y2 - y) / d;
      const det = a * f - b * e;
      if (Math.abs(b) + Math.abs(f) < 1e-6 || Math.abs(det) < 1e-6) {
        // the crown is held in the middle: it can only turn
        if (a * a + e * e > 1e-9) c.phi = phi + Math.max(-30, Math.min(30, (ex * a + ey * e) / (a * a + e * e)));
      } else {
        c.phi = phi + Math.max(-30, Math.min(30, (ex * f - b * ey) / det));
        c.m = m + (a * ey - e * ex) / det;
      }
    }
    setCamera(c);
  }

  function zoomAt(x, y, dt) {
    fly = null;
    const w = anchorAt(x, y);
    cam.t += dt;
    keepAt(cam, w, x, y);
    redraw();
  }
  function zoomBy(dt) {
    const from = { ...cam };
    const to = { ...cam, t: cam.t + dt };
    keepAt(to, anchorAt(cam.w / 2, cam.h / 2), cam.w / 2, cam.h / 2);
    flyTo(to, from, 320);
  }

  function flyTo(to, from = { ...cam }, ms = FLY_MS) {
    setCamera(to);
    // the name above the map says where it goes, not what passes by on the way
    tellFocus(to);
    if (still()) { Object.assign(cam, { phi: to.phi, m: to.m, t: to.t }); fly = null; redraw(); return; }
    const turn = wrap(to.phi - from.phi);
    // a long way round the crown: out of it, turn, and in again
    const far = smooth(12, 80, Math.abs(turn));
    fly = { from: { phi: from.phi, m: from.m, t: from.t }, to: { phi: from.phi + turn, m: to.m, t: to.t }, start: performance.now(), ms: ms * (1 + 0.9 * far), far };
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
    if (s >= 1) fly = null;
  }

  // The part of the frame the card leaves free.
  function freeBox() {
    const box = { x: 0, y: 0, w: cam.w, h: cam.h };
    if (card.hidden) return box;
    const frameBox = stage.getBoundingClientRect();
    const cardBox = card.getBoundingClientRect();
    if (cardBox.width > frameBox.width * 0.7) box.h = Math.max(120, cardBox.top - frameBox.top - 4);
    else box.w = Math.max(160, cardBox.left - frameBox.left - 4);
    return box;
  }

  // A camera that shows the given talents as large as they fit, at most readable.
  function cameraFor(items, phi, least) {
    const box = freeBox();
    const most = readZoom(cam);
    const c = { ...cam, phi };
    for (let t = most; t >= least - 0.001; t -= 0.03) {
      c.t = t; setCamera(c);
      const rs = items.map((item) => radiusOf(c, item));
      c.m = (Math.min(...rs) + Math.max(...rs)) / 2;
      setCamera(c);
      // the middle of the talents into the middle of the free part
      keepAt(c, fixed(phi, c.m), box.x + box.w / 2, box.y + box.h / 2);
      const points = items.map((item) => project(c, item.theta, radiusOf(c, item)));
      const fits = points.every(([x, y]) => x > box.x + 50 && x < box.x + box.w - 50 && y > box.y + 40 && y < box.y + box.h - 60);
      if (fits || t - 0.03 < least) return c;
    }
    return c;
  }
  // keepAt for a point given by its blended radius (it does not change with the zoom here)
  const fixed = (theta, r) => ({ theta, far: r, near: r });

  // Into a sport: whatever card lies open gives the view free.
  function flyToSport(sport) {
    if (picked || pickedSport) pickSport(null);
    flyTo(cameraFor(sport.nodes, sport.mid, 0.3));
  }
  function flyToZweig(sport, zweigId) {
    const zweig = sport.zweige.find((z) => z.id === zweigId);
    if (picked || pickedSport) pickSport(null);
    const box = freeBox();
    const c = cameraFor(zweig.nodes, zweig.theta, readZoom(cam) - 0.06);
    const whole = zweig.nodes.every((item) => {
      const [, y] = project(c, item.theta, radiusOf(c, item));
      return y > box.y + 36 && y < box.y + box.h - 60;
    });
    if (!whole) {
      // taller than the frame: the part of it that holds the most talents
      // (the lower one, if two hold as many) stands on the lower edge
      const reach = (box.h - 86 - 36) / c.k;
      const rs = zweig.nodes.map((item) => radiusOf(c, item)).sort((a, b) => a - b);
      const held = (from) => zweig.nodes.filter((item) => radiusOf(c, item) >= from - 0.5 && radiusOf(c, item) <= from + reach);
      const from = rs.reduce((best, r) => (held(r).length > held(best).length ? r : best), rs[0]);
      const thetas = held(from).map((item) => item.theta);
      keepAt(c, fixed((Math.min(...thetas) + Math.max(...thetas)) / 2, from), box.x + box.w / 2, box.y + box.h - 86);
    }
    flyTo(c);
  }
  function flyToItem(item) {
    const box = freeBox();
    const c = { ...cam, t: Math.max(cam.t, readZoom(cam)) };
    setCamera(c);
    c.phi = item.theta; c.m = radiusOf(c, item);
    keepAt(c, fixed(item.theta, radiusOf(c, item)), box.x + box.w / 2, box.y + box.h / 2 - 10);
    flyTo(c);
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
      if (d < Math.max(item.size + 9, 15) && d < bestD && item.size >= 4) { best = item; bestD = d; }
    }
    if (best) { pick(best); return; }
    // a sport: its shield, or from afar anywhere in its sector
    let sport = scene.sports.find((s) => s.tip && Math.hypot(s.tip.x - x, s.tip.y - y) < s.tip.r + 8) || null;
    if (!sport && cam.u < 0.5) {
      const p = unproject(cam, x, y);
      const far = anchorAt(x, y).far;
      if (far > R_TRUNK && far < R_RIM + 40) sport = scene.sports.find((s) => Math.abs(wrap(s.mid - p.theta)) <= (s.to - s.from) / 2 + 0.6) || null;
    }
    // the first tap shows its card, the second one flies in
    if (sport && sport.id === pickedSport) flyToSport(sport);
    else if (sport || picked || pickedSport) pickSport(sport);
  }

  // --- fingers ---------------------------------------------------------------------
  const fingers = new Map();
  let grab = null;          // what one finger holds
  let pinch = null;
  let moved = false;
  const local = (e) => {
    const box = canvas.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    fly = null;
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
    if (pinch && fingers.size === 2) {
      const [a, b] = [...fingers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch.dist > 0 && dist > 0) {
        cam.t = pinch.t + Math.log(dist / pinch.dist) / Math.log(cam.k1 / cam.k0);
        keepAt(cam, pinch.w, (a.x + b.x) / 2, (a.y + b.y) / 2);
        redraw();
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
    if (fingers.size === 0 && !moved && e.type === 'pointerup') tap(p.x, p.y);
    if (fingers.size === 1) {
      // one finger stays after a pinch: it holds the crown where it is
      const [rest] = [...fingers.values()];
      grab = { start: rest, w: anchorAt(rest.x, rest.y) };
      pinch = null;
    }
    if (fingers.size === 0) { grab = null; pinch = null; }
  };
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const p = local(e);
    zoomAt(p.x, p.y, -e.deltaY * (e.ctrlKey ? 0.006 : 0.0011));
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

  function refresh(world) {
    const before = states;
    talents = world;
    states = new Map();
    for (const [id, list] of scene.places) states.set(id, talentState(talents, list[0].node, placesOf));
    if (before.size > 0) {
      for (const [id, state] of states) {
        if (state !== 'fertig' || before.get(id) === 'fertig') continue;
        // just done: the light runs in the sport one is looking at
        const list = scene.places.get(id);
        const item = (picked && picked.id === id && picked) || list.find((it) => it.sport === focus?.id) || list[0];
        const sport = scene.byId.get(item.sport);
        const way = wayTo(item, sport);
        if (still()) continue;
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
    entryOf: (id) => talents[id] || null,
    pick,
    pickSport,
    picked: () => picked,
    pickedSport: () => (pickedSport ? scene.byId.get(pickedSport) : null),
    flyToSport,
    flyToZweig,
    flyHome: () => { pickSport(null); flyTo({ ...cam, t: 0, m: 0 }); },
    // a talent by its id, in a sport if it is given
    find: (id, sportId = null) => (scene.places.get(id) || []).find((item) => !sportId || item.sport === sportId) || null,
  };
  stage.talentMap = api;      // for trying things out from outside (tests)
  return api;
}
