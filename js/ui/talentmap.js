// Talentbaum: the frame of the map. It holds the canvas (drawn by
// talentdraw.js), listens to the fingers and says what is to be drawn.
//
// There are two places to be:
//   the crown   one finger turns it; a tap on a sport unrolls it
//   a sport     its open Stufen, one above the other. A tap on a talent picks
//               it, wiping sideways leads to the neighbouring sport, „Krone“
//               (or two fingers moving together) rolls it up again. Once it
//               is taller than the frame, wiping up and down climbs along it.
// Nothing can be wiped out of the frame, and there is nothing in between.

import { h, icon } from './dom.js';
import { UI_ICONS } from './icons.js';
import { talentStates } from '../talents/stand.js';
import { buildScene, drawFrame, frameOf, sheetOf, wrap, FLIGHT_MS, R_TRUNK, R_RIM, TOP_ROOM, FOOT_ROOM } from './talentdraw.js';

const DRAG_START = 7;
const OPEN_MS = 900;
const HOME_MS = 700;
const TURN_MS = 340;
const RAD = Math.PI / 180;
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// all: from talentTrees(). on: { pick(item|null), focus(sport|null) }
export function talentMap(all, on) {
  const scene = buildScene(all);
  const view = { w: 1, h: 1, phi: 0, s: 0, lift: 0, climb: 1 };
  const canvas = h('canvas', { class: 'tm-canvas', tabindex: '0', 'aria-label': 'Talentbaum' });
  const ctx = canvas.getContext('2d');
  const card = h('aside', { class: 'tt-card', hidden: true });
  const back = h('button', { class: 'chip tm-back', hidden: true, onclick: () => home() }, icon(UI_ICONS.chevron), 'Krone');
  const turnBar = h('div', { class: 'tm-turn', hidden: true },
    h('button', { class: 'icon-btn', 'aria-label': 'Sportart davor', onclick: () => turn(-1) }, icon(UI_ICONS.chevron)),
    h('button', { class: 'icon-btn tm-turn-next', 'aria-label': 'Nächste Sportart', onclick: () => turn(1) }, icon(UI_ICONS.chevron)));
  const stage = h('div', { class: 'tm-stage' }, canvas, back, turnBar, card);

  let stand = null;                 // what every talent is right now (stand.js)
  let picked = null;                // a talent (an item of the scene)
  let focus = null;                 // the sport one looks at, once unrolled
  let anim = null;
  let flights = [];                 // lights on their way: { item, way, start, from }
  let running = false;
  const draw = { ctx, scene, view, hits: [], redraw: () => start() };

  const infoOf = (id) => stand?.byId.get(id) || { state: 'zu', rang: 0, max: 1, kann: false, ziel: false, tage: {}, versuche: [], ruhtBis: null, kalt: false, bestes: 0, getragen: false, kniff: false };
  // (while its light is on the way, a talent still shows the rank it had)
  const rankShown = (id) => {
    const flight = flights.find((fl) => fl.item.id === id);
    return flight && performance.now() - flight.start < FLIGHT_MS * 0.8 ? flight.from : infoOf(id).rang;
  };
  const shownOf = (id) => stand?.shown.get(id) || { tiers: 1, near: 0 };
  // the sheet of a sport as it lies when it is unrolled
  const sheetFor = (sport, climb = view.climb) => sheetOf(frameOf({ ...view, s: 1, phi: sport.mid, lift: 0, climb }), scene, sport, shownOf(sport.id).tiers);
  const sportNear = (phi) => scene.sports.reduce((best, s) => (Math.abs(wrap(s.mid - phi)) < Math.abs(wrap(best.mid - phi)) ? s : best));
  const isHome = () => view.s < 0.5;

  // --- drawing -----------------------------------------------------------------
  function frame(now) {
    running = false;
    if (!canvas.isConnected || view.w < 40) return;
    if (anim) stepAnim(now);
    flights = flights.filter((fl) => now - fl.start < FLIGHT_MS);
    // on a phone the card lies over the lower part: the sheet moves up, so that the talent stays in view
    const want = liftWanted();
    const follows = Math.abs(want - view.lift) > 0.5 && !still();
    view.lift = follows ? view.lift + (want - view.lift) * 0.22 : want;
    const animated = drawFrame(Object.assign(draw, { time: now, infoOf, rankShown, shownOf, picked, flights }));
    if ((animated && !still()) || anim || flights.length > 0 || follows) start();
  }
  function start() {
    if (!running) { running = true; requestAnimationFrame(frame); }
  }
  const redraw = start;

  function liftWanted() {
    if (!picked || card.hidden || isHome()) return 0;
    const frameBox = stage.getBoundingClientRect();
    const cardBox = card.getBoundingClientRect();
    if (cardBox.width < frameBox.width * 0.7) return 0;      // (the card stands beside the map)
    const free = cardBox.top - frameBox.top;
    return Math.max(0, picked.y + view.lift + picked.size * 1.5 + 36 - (free - 6));
  }

  // --- moving -------------------------------------------------------------------
  // Says where the map is, or where it is going: the name above it, the buttons.
  function tell() {
    const crown = anim ? anim.to.s < 0.5 : isHome();
    const sport = crown ? null : sportNear(anim ? anim.to.phi : view.phi);
    stage.classList.toggle('is-sheet', !crown);
    // a sport taller than the frame takes the up and down of the finger for itself
    stage.classList.toggle('is-tall', Boolean(sport) && sheetFor(sport).over > 0);
    back.hidden = crown;
    turnBar.hidden = crown || scene.sports.length < 2;
    if (sport !== focus) { focus = sport; on.focus(sport); }
  }
  function go(to, ms) {
    const from = { phi: view.phi, s: view.s, climb: view.climb };
    const goal = { phi: from.phi + wrap(to.phi - from.phi), s: to.s, climb: to.climb ?? view.climb };
    if (still()) { Object.assign(view, { phi: ((goal.phi % 360) + 360) % 360, s: goal.s, climb: goal.climb }); anim = null; tell(); redraw(); return; }
    anim = { from, to: goal, start: performance.now(), ms };
    tell();
    start();
  }
  function stepAnim(now) {
    const t = Math.min(1, (now - anim.start) / anim.ms);
    const e = t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
    view.phi = (((anim.from.phi + (anim.to.phi - anim.from.phi) * e) % 360) + 360) % 360;
    view.s = anim.from.s + (anim.to.s - anim.from.s) * e;
    view.climb = anim.from.climb + (anim.to.climb - anim.from.climb) * e;
    if (t >= 1) { anim = null; tell(); }
  }

  // Unrolls the crown into a sport.
  function open(sport) {
    if (picked && picked.sport !== sport.id) pick(null);
    // (a tall one is seen from its top, where it grows)
    go({ phi: sport.mid, s: 1, climb: 1 }, isHome() ? OPEN_MS : TURN_MS + 200);
  }
  // Rolls it up again.
  function home() {
    pick(null);
    go({ phi: view.phi, s: 0 }, HOME_MS);
  }
  // To the sport before (-1) or after (1) the one in the frame.
  function turn(dir) {
    if (isHome()) return;
    pick(null);
    const now = sportNear(anim ? anim.to.phi : view.phi);
    const next = scene.sports[(now.index + dir + scene.sports.length) % scene.sports.length];
    go({ phi: next.mid, s: 1, climb: 1 }, TURN_MS);
  }

  // How far up a talent is in sight, if its sport is taller than the frame.
  function climbFor(item, sport) {
    const sh = sheetFor(sport, 1);
    if (sh.over <= 0) return 1;
    const cur = sportNear(view.phi) === sport && !isHome() ? view.climb : 1;
    const yAt = (climb) => TOP_ROOM - sh.over * (1 - climb) + (sh.rows - 1 - item.node.y) * sh.py + sh.R * 1.58 + 5;
    const y = yAt(cur);
    if (y > TOP_ROOM + 30 && y < view.h - FOOT_ROOM - 40) return cur;
    const want = (TOP_ROOM + view.h - FOOT_ROOM) / 2;
    return Math.max(0, Math.min(1, cur + (want - y) / sh.over));
  }

  // --- picking --------------------------------------------------------------------
  function pick(item) {
    if (picked === item) return;
    picked = item;
    on.pick(item);
    // a talent of a sport that is not in the frame: there first; up or down to it in a tall one
    if (item) {
      const sport = scene.byId.get(item.sport);
      const away = isHome() || sportNear(view.phi) !== sport;
      const climb = climbFor(item, sport);
      if (away || Math.abs(climb - view.climb) > 0.001) go({ phi: sport.mid, s: 1, climb }, away ? (isHome() ? OPEN_MS : TURN_MS + 200) : TURN_MS);
    }
    redraw();
  }

  function tap(x, y) {
    const f = frameOf(view);
    if (isHome()) {
      const tip = scene.sports.find((s) => s.tip && Math.hypot(s.tip.x - x, s.tip.y - y) < s.tip.r + 6);
      const far = Math.hypot(x - f.cx, y - f.cy) / f.k;
      if (!tip && (far < R_TRUNK || far > R_RIM + 30)) return;
      const theta = view.phi + Math.atan2(x - f.cx, -(y - f.cy)) / RAD;
      open(tip || sportNear(theta));
      return;
    }
    let best = null;
    let bestD = Infinity;
    for (const item of draw.hits) {
      const d = Math.hypot(item.x - x, item.y - y);
      if (d < Math.max(item.size + 12, 22) && d < bestD) { best = item; bestD = d; }
    }
    pick(best);
  }

  // --- fingers ---------------------------------------------------------------------
  const fingers = new Map();
  let grab = null;          // one finger: { start, phi, angle }
  let pinch = null;         // two fingers: the distance they began with
  let moved = false;
  const local = (e) => {
    const box = canvas.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  const angleAt = (p) => {
    const f = frameOf(view);
    return Math.hypot(p.x - f.cx, p.y - f.cy) < 26 ? null : Math.atan2(p.x - f.cx, -(p.y - f.cy)) / RAD;
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (anim) return;       // a move is short; it arrives first
    const p = local(e);
    fingers.set(e.pointerId, p);
    canvas.setPointerCapture?.(e.pointerId);
    if (fingers.size === 1) { moved = false; grab = { start: p, phi: view.phi, climb: view.climb, angle: angleAt(p), axis: null }; pinch = null; }
    if (fingers.size === 2) {
      const [a, b] = [...fingers.values()];
      pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y) };
      grab = null;
      moved = true;
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!fingers.has(e.pointerId)) return;
    const p = local(e);
    fingers.set(e.pointerId, p);
    if (anim) return;
    if (pinch && fingers.size === 2) {
      const [a, b] = [...fingers.values()];
      const ratio = Math.hypot(a.x - b.x, a.y - b.y) / Math.max(1, pinch.dist);
      // apart over the crown: into the sport between the fingers; together in a sport: back
      if (isHome() && ratio > 1.25) {
        const f = frameOf(view);
        open(sportNear(view.phi + Math.atan2((a.x + b.x) / 2 - f.cx, -((a.y + b.y) / 2 - f.cy)) / RAD));
        pinch = null;
      } else if (!isHome() && ratio < 0.8) { home(); pinch = null; }
    } else if (grab && fingers.size === 1) {
      if (!moved && Math.hypot(p.x - grab.start.x, p.y - grab.start.y) > DRAG_START) {
        moved = true;
        stage.classList.add('is-dragging');
        // in a sport: sideways to the neighbours, up and down along a tall one
        grab.axis = Math.abs(p.x - grab.start.x) >= Math.abs(p.y - grab.start.y) ? 'x' : 'y';
      }
      if (!moved) return;
      if (isHome()) {
        // the crown turns with the finger
        const angle = angleAt(p);
        if (angle !== null && grab.angle !== null) view.phi = (((grab.phi - (angle - grab.angle)) % 360) + 360) % 360;
      } else if (grab.axis === 'y') {
        const over = sheetFor(sportNear(grab.phi)).over;
        if (over > 0) view.climb = Math.max(0, Math.min(1, grab.climb + (p.y - grab.start.y) / over));
      } else {
        // the sheets move sideways with it
        view.phi = (((grab.phi - ((p.x - grab.start.x) / view.w) * scene.span) % 360) + 360) % 360;
      }
      redraw();
    }
  });
  const lift = (e) => {
    if (!fingers.has(e.pointerId)) return;
    const p = fingers.get(e.pointerId);
    fingers.delete(e.pointerId);
    stage.classList.remove('is-dragging');
    if (fingers.size > 0) { grab = null; return; }
    if (!moved && !anim && e.type === 'pointerup') tap(p.x, p.y);
    else if (grab && moved && !anim && !isHome() && grab.axis !== 'y') {
      // let go between two sheets: on to the next if it was pulled far enough, else back
      const pulled = -(p.x - grab.start.x) / view.w;
      const steps = Math.abs(pulled) > 0.16 ? Math.sign(pulled) * Math.max(1, Math.round(Math.abs(pulled))) : 0;
      const from = sportNear(grab.phi);
      const to = scene.sports[(((from.index + steps) % scene.sports.length) + scene.sports.length) % scene.sports.length];
      if (to !== from) pick(null);
      go({ phi: to.mid, s: 1 }, TURN_MS);
    }
    grab = null; pinch = null;
  };
  canvas.addEventListener('pointerup', lift);
  // the wheel climbs along a tall sport
  canvas.addEventListener('wheel', (e) => {
    if (isHome() || anim) return;
    const over = sheetFor(sportNear(view.phi)).over;
    if (over <= 0) return;
    const climb = Math.max(0, Math.min(1, view.climb - e.deltaY / over));
    if (climb === view.climb) return;
    e.preventDefault();
    view.climb = climb;
    redraw();
  }, { passive: false });
  canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') turn(-1);
    else if (e.key === 'ArrowRight') turn(1);
    else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !isHome()) {
      const over = sheetFor(sportNear(view.phi)).over;
      if (over <= 0) return;
      go({ phi: view.phi, s: 1, climb: Math.max(0, Math.min(1, view.climb + (e.key === 'ArrowUp' ? 1 : -1) * (view.h * 0.4) / over)) }, TURN_MS);
    } else if (e.key === 'Escape' && !isHome()) { if (picked) pick(null); else home(); } else return;
    e.preventDefault();
  });
  // the card and the buttons belong to themselves
  for (const el of [card, back, turnBar]) el.addEventListener('pointerdown', (e) => e.stopPropagation());

  new ResizeObserver(() => {
    const w = stage.clientWidth;
    const hgt = stage.clientHeight;
    if (w === 0 || hgt === 0) return;
    const ratio = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(hgt * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    view.w = w; view.h = hgt;
    redraw();
  }).observe(stage);
  document.fonts?.ready.then(redraw);

  // --- what was reached ---------------------------------------------------------------
  // The way of the light: from a talent that builds on nothing up to the one that gained a rank.
  function wayTo(item) {
    const sport = scene.byId.get(item.sport);
    const way = [item];
    let cur = item;
    while (cur.node.needs.length > 0 && way.length < 12) {
      cur = sport.byId.get(cur.node.needs[0].id);
      way.unshift(cur);
    }
    return way;
  }

  // talents: world.talente; today: the day it is (for the talents that rest)
  function refresh(talents, today = null) {
    const before = stand;
    stand = talentStates(all, talents, today);
    tell();
    if (before && !still()) {
      for (const [id, info] of stand.byId) {
        const had = before.byId.get(id).rang;
        if (info.rang <= had || flights.some((fl) => fl.item.id === id)) continue;
        // a rank more: the light runs in the sport one looks at
        const list = scene.places.get(id);
        const item = (picked && picked.id === id && picked) || list.find((it) => it.sport === focus?.id) || list[0];
        if (isHome() || item.sport !== focus?.id) continue;
        flights.push({ item, way: wayTo(item), start: performance.now(), from: had });
      }
    }
    redraw();
  }

  const api = {
    el: stage,
    card,
    scene,
    view,
    refresh,
    redraw,
    infoOf,
    missing: (id, sportId) => stand.missing(id, sportId),
    pick,
    picked: () => picked,
    focus: () => focus,
    open,
    home,
    turn,
    isHome,
    shownOf,
    // a talent by its id, in a sport if it is given
    find: (id, sportId = null) => (scene.places.get(id) || []).find((item) => !sportId || item.sport === sportId) || null,
  };
  stage.talentMap = api;      // for trying things out from outside (tests)
  tell();
  return api;
}
