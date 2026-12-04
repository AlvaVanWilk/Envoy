// Talentbaum: the frame of the map. It holds the canvas (drawn by
// talentdraw.js), listens to the fingers and says what is to be drawn.
//
// There are two places to be:
//   the grove   all trees side by side; a tap on a tree steps up to it
//   a tree      what has unfolded of a sport. A tap on a talent picks it,
//               wiping sideways leads to the neighbouring tree, „Hain“ (or two
//               fingers moving together) steps back. Once it is taller than
//               the frame, wiping up and down climbs along it.
// Nothing can be wiped out of the frame, and there is nothing in between.
//
// A talent is only there once it is unlocked (so wished). When an Etappe opens
// what builds on it, a light rises through the tree and the new buds unfold.

import { h, icon } from './dom.js';
import { UI_ICONS } from './icons.js';
import { talentStates } from '../talents/stand.js';
import { buildScene, drawFrame, frameOf, sheetOf, FLIGHT_MS, GROW_MS, TOP_ROOM, FOOT_ROOM, SPROUT } from './talentdraw.js';

const DRAG_START = 7;
const OPEN_MS = 900;
const HOME_MS = 700;
const TURN_MS = 340;
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, least, most) => Math.max(least, Math.min(most, x));

// all: from talentTrees(). on: { pick(item|null), focus(sport|null) }
export function talentMap(all, on) {
  const scene = buildScene(all);
  const last = scene.sports.length - 1;
  const view = { w: 1, h: 1, s: 0, at: 0, lift: 0, climb: 1 };
  const canvas = h('canvas', { class: 'tm-canvas', tabindex: '0', 'aria-label': 'Talentbaum' });
  const ctx = canvas.getContext('2d');
  const card = h('aside', { class: 'tt-card', hidden: true });
  const back = h('button', { class: 'chip tm-back', hidden: true, onclick: () => home() }, icon(UI_ICONS.chevron), 'Hain');
  const before = h('button', { class: 'icon-btn', 'aria-label': 'Baum davor', onclick: () => turn(-1) }, icon(UI_ICONS.chevron));
  const after = h('button', { class: 'icon-btn tm-turn-next', 'aria-label': 'Nächster Baum', onclick: () => turn(1) }, icon(UI_ICONS.chevron));
  const turnBar = h('div', { class: 'tm-turn', hidden: true }, before, after);
  const stage = h('div', { class: 'tm-stage' }, canvas, back, turnBar, card);

  let stand = null;                 // what every talent is right now (stand.js)
  let picked = null;                // a talent (an item of the scene)
  let focus = null;                 // the tree one stands at, once stepped up
  let anim = null;
  let flights = [];                 // lights on their way: { item, way, start, from }
  const births = new Map();         // buds unfolding: item → the time they begin
  const rowsNow = new Map();        // sport id → the rows of its tree as drawn (they follow what is grown)
  let running = false;
  const draw = { ctx, scene, view, hits: [], redraw: () => start() };

  const infoOf = (id) => stand?.byId.get(id) || { state: 'zu', rang: 0, max: 1, kann: false, ziel: false, tage: {}, versuche: [], ruhtBis: null, kalt: false, bestes: 0, getragen: false, kniff: false };
  // (while its light is on the way, a talent still shows the rank it had)
  const rankShown = (id) => {
    const flight = flights.find((fl) => fl.item.id === id);
    return flight && performance.now() - flight.start < FLIGHT_MS * 0.8 ? flight.from : infoOf(id).rang;
  };
  const shownOf = (id) => stand?.shown.get(id) || { tiers: 1, near: 0 };
  // A talent is there once it is unlocked, in the Stufen of its tree that are open.
  // A talent shows once it is unlocked in this tree: what it builds on here is
  // reached (one shared with another sport may be open there already; it still
  // waits for the first shoot of this tree), or it has an Etappe already.
  const visibleIn = (state, item) => {
    if (!state || item.node.stufe >= state.shown.get(item.sport).tiers) return false;
    const info = state.byId.get(item.id);
    return info.rang > 0 || (info.state !== 'zu' && state.missing(item.id, item.sport).length === 0);
  };
  const visible = (item) => visibleIn(stand, item);
  // how many rows of a tree are grown, and how many are drawn right now
  const rowsWanted = (sport) => Math.max(1, ...sport.nodes.filter(visible).map((item) => item.node.y + 1));
  const rowsOf = (sport) => rowsNow.get(sport.id) ?? rowsWanted(sport);
  // a tree nothing was done at yet stands in the grove as a sprout
  const begun = (sport) => sport.nodes.some((item) => infoOf(item.id).rang > 0 || infoOf(item.id).versuche.length > 0);
  const sizeOf = (sport) => (begun(sport) ? 1 : SPROUT);
  // the sheet of a tree as it lies when one stands at it
  const sheetFor = (sport, climb = view.climb) => sheetOf(frameOf({ ...view, s: 1, at: sport.index, lift: 0, climb }), sport, rowsWanted(sport));
  const sportNear = (at) => scene.sports[clamp(Math.round(at), 0, last)];
  const isHome = () => view.s < 0.5;

  // --- drawing -----------------------------------------------------------------
  function frame(now) {
    running = false;
    if (!canvas.isConnected || view.w < 40) return;
    if (anim) stepAnim(now);
    flights = flights.filter((fl) => now - fl.start < FLIGHT_MS);
    for (const [item, born] of births) if (now - born > GROW_MS) births.delete(item);
    // a tree that has grown a row makes room for it, gently
    let growing = false;
    for (const sport of scene.sports) {
      const want = rowsWanted(sport);
      const have = rowsNow.get(sport.id) ?? want;
      const near = Math.abs(want - have) < 0.01 || still() || isHome();
      rowsNow.set(sport.id, near ? want : have + (want - have) * 0.08);
      growing = growing || !near;
    }
    // on a phone the card lies over the lower part: the sheet moves up, so that the talent stays in view
    const want = liftWanted();
    const follows = Math.abs(want - view.lift) > 0.5 && !still();
    view.lift = follows ? view.lift + (want - view.lift) * 0.22 : want;
    const animated = drawFrame(Object.assign(draw, { time: now, infoOf, rankShown, visible, rowsOf, rowsGrown: rowsWanted, sizeOf, picked, flights, births }));
    if ((animated && !still()) || anim || flights.length > 0 || births.size > 0 || follows || growing) start();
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
    const grove = anim ? anim.to.s < 0.5 : isHome();
    const sport = grove ? null : sportNear(anim ? anim.to.at : view.at);
    stage.classList.toggle('is-sheet', !grove);
    // a tree taller than the frame takes the up and down of the finger for itself
    stage.classList.toggle('is-tall', Boolean(sport) && sheetFor(sport).over > 0);
    back.hidden = grove;
    turnBar.hidden = grove || last < 1;
    before.disabled = !sport || sport.index === 0;
    after.disabled = !sport || sport.index === last;
    if (sport !== focus) { focus = sport; on.focus(sport); }
  }
  function go(to, ms) {
    const from = { at: view.at, s: view.s, climb: view.climb };
    const goal = { at: to.at ?? view.at, s: to.s, climb: to.climb ?? view.climb };
    if (still()) { Object.assign(view, goal); anim = null; tell(); redraw(); return; }
    anim = { from, to: goal, start: performance.now(), ms };
    tell();
    start();
  }
  function stepAnim(now) {
    const t = Math.min(1, (now - anim.start) / anim.ms);
    const e = t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
    for (const key of ['at', 's', 'climb']) view[key] = anim.from[key] + (anim.to[key] - anim.from[key]) * e;
    if (t >= 1) { anim = null; tell(); }
  }

  // Steps up to a tree.
  function open(sport) {
    if (picked && picked.sport !== sport.id) pick(null);
    // (from the grove the tree grows out of its own place; a tall one is seen from its top, where it grows)
    if (isHome()) view.at = sport.index;
    go({ at: sport.index, s: 1, climb: 1 }, isHome() ? OPEN_MS : TURN_MS + 200);
  }
  // Steps back into the grove, to where the tree stands.
  function home() {
    pick(null);
    const sport = sportNear(view.at);
    view.at = sport.index;
    go({ s: 0 }, HOME_MS);
  }
  // To the tree before (-1) or after (1) the one in the frame.
  function turn(dir) {
    if (isHome()) return;
    const now = sportNear(anim ? anim.to.at : view.at);
    const next = scene.sports[clamp(now.index + dir, 0, last)];
    if (next === now) return;
    pick(null);
    go({ at: next.index, s: 1, climb: 1 }, TURN_MS);
  }

  // How far up a talent is in sight, if its tree is taller than the frame.
  function climbFor(item, sport) {
    const sh = sheetFor(sport, 1);
    if (sh.over <= 0) return 1;
    const cur = sportNear(view.at) === sport && !isHome() ? view.climb : 1;
    const yAt = (climb) => TOP_ROOM - sh.over * (1 - climb) + (sh.rows - 1 - item.node.y) * sh.py + sh.R * 1.58 + 5;
    const y = yAt(cur);
    if (y > TOP_ROOM + 30 && y < view.h - FOOT_ROOM - 40) return cur;
    const want = (TOP_ROOM + view.h - FOOT_ROOM) / 2;
    return clamp(cur + (want - y) / sh.over, 0, 1);
  }

  // --- picking --------------------------------------------------------------------
  function pick(item) {
    if (item && !visible(item)) item = null;
    if (picked === item) return;
    picked = item;
    on.pick(item);
    // a talent of a tree that is not in the frame: there first; up or down to it in a tall one
    if (item) {
      const sport = scene.byId.get(item.sport);
      const away = isHome() || sportNear(view.at) !== sport;
      const climb = climbFor(item, sport);
      if (isHome()) view.at = sport.index;
      if (away || Math.abs(climb - view.climb) > 0.001) go({ at: sport.index, s: 1, climb }, away ? (isHome() ? OPEN_MS : TURN_MS + 200) : TURN_MS);
    }
    redraw();
  }

  function tap(x, y) {
    if (isHome()) {
      // a tree, or its shield in the ground below it
      const sport = scene.sports.find((s) => s.slot && Math.abs(x - s.slot.mid) <= s.slot.half
        && y <= s.slot.ground + 46 && y >= s.slot.ground - s.slot.unit * (rowsWanted(s) + 2));
      if (sport) open(sport);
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
  let grab = null;          // one finger: { start, at, climb, axis }
  let pinch = null;         // two fingers: the distance they began with
  let moved = false;
  const local = (e) => {
    const box = canvas.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (anim) return;       // a move is short; it arrives first
    const p = local(e);
    fingers.set(e.pointerId, p);
    canvas.setPointerCapture?.(e.pointerId);
    if (fingers.size === 1) { moved = false; grab = { start: p, at: view.at, climb: view.climb, axis: null }; pinch = null; }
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
      // apart in the grove: up to the tree between the fingers; together at a tree: back
      if (isHome() && ratio > 1.25) {
        const mid = [(a.x + b.x) / 2, (a.y + b.y) / 2];
        const away = (s) => Math.hypot(s.slot.mid - mid[0], s.slot.ground - s.slot.unit * 2 - mid[1]);
        open(scene.sports.reduce((best, s) => (away(s) < away(best) ? s : best)));
        pinch = null;
      } else if (!isHome() && ratio < 0.8) { home(); pinch = null; }
    } else if (grab && fingers.size === 1) {
      if (!moved && Math.hypot(p.x - grab.start.x, p.y - grab.start.y) > DRAG_START) {
        moved = true;
        stage.classList.add('is-dragging');
        // sideways to the neighbours, up and down along a tall tree
        grab.axis = Math.abs(p.x - grab.start.x) >= Math.abs(p.y - grab.start.y) ? 'x' : 'y';
      }
      if (!moved || isHome()) return;
      if (grab.axis === 'y') {
        const over = sheetFor(sportNear(grab.at)).over;
        if (over > 0) view.climb = clamp(grab.climb + (p.y - grab.start.y) / over, 0, 1);
      } else {
        // the sheets move sideways with it
        view.at = clamp(grab.at - (p.x - grab.start.x) / view.w, -0.3, last + 0.3);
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
      const from = sportNear(grab.at);
      const to = scene.sports[clamp(from.index + steps, 0, last)];
      if (to !== from) pick(null);
      go({ at: to.index, s: 1 }, TURN_MS);
    }
    grab = null; pinch = null;
  };
  canvas.addEventListener('pointerup', lift);
  // the wheel climbs along a tall tree
  canvas.addEventListener('wheel', (e) => {
    if (anim || isHome()) return;
    const over = sheetFor(sportNear(view.at)).over;
    if (over <= 0) return;
    const climb = clamp(view.climb - e.deltaY / over, 0, 1);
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
      const over = sheetFor(sportNear(view.at)).over;
      if (over <= 0) return;
      go({ s: 1, climb: clamp(view.climb + (e.key === 'ArrowUp' ? 1 : -1) * (view.h * 0.4) / over, 0, 1) }, TURN_MS);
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
  // The way of the light: from the trunk up to the talent that gained a rank.
  function wayTo(item) {
    const way = [item];
    let cur = item.stem;
    while (cur && way.length < 14) {
      if (visible(cur)) way.unshift(cur);
      cur = cur.stem;
    }
    return way;
  }

  // talents: world.talente; today: the day it is (for the talents that rest)
  function refresh(talents, today = null) {
    const was = stand;
    stand = talentStates(all, talents, today);
    tell();
    if (was && !still() && !isHome() && focus) {
      let lit = false;
      for (const item of focus.nodes) {
        const had = was.byId.get(item.id).rang;
        if (stand.byId.get(item.id).rang <= had || flights.some((fl) => fl.item.id === item.id) || !visible(item)) continue;
        // an Etappe more: a light rises to it
        flights.push({ item, way: wayTo(item), start: performance.now(), from: had });
        lit = true;
      }
      // what it has opened unfolds, once the light has arrived, one bud after the other
      let wait = performance.now() + (lit ? FLIGHT_MS * 0.8 : 0);
      for (const item of focus.nodes) {
        if (!visible(item) || visibleIn(was, item) || births.has(item)) continue;
        births.set(item, wait);
        wait += 160;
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
    visible,
    begun,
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
