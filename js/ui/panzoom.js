// Moving and zooming a drawing inside a frame: one finger or the mouse moves
// it, two fingers or the wheel zoom. The drawing is a point on the screen
// for every point of its own: screen = point * k + (x, y).
//
// stage: the frame (it catches the fingers). onChange(view) draws the view.
// A drag only begins after a few pixels, so a tap stays a tap.

const DRAG_START = 6;
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function panZoom(stage, { minScale = 0.15, maxScale = 2, onChange, onMove = null }) {
  const view = { x: 0, y: 0, k: 1 };
  const fingers = new Map();
  let bounds = null;        // the drawing: { x, y, w, h }, so it cannot get lost
  let dragging = false;
  let dragged = false;      // true until the click after a drag has passed
  let frame = 0;

  const size = () => ({ w: stage.clientWidth, h: stage.clientHeight });

  function clamp() {
    view.k = Math.min(maxScale, Math.max(minScale, view.k));
    if (!bounds) return;
    // a part of the drawing always stays in the frame
    const { w, h } = size();
    const keep = Math.min(120, w / 3, h / 3);
    view.x = Math.min(w - keep - bounds.x * view.k, Math.max(keep - (bounds.x + bounds.w) * view.k, view.x));
    view.y = Math.min(h - keep - bounds.y * view.k, Math.max(keep - (bounds.y + bounds.h) * view.k, view.y));
  }

  function apply() {
    clamp();
    onChange(view);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  // Glide to a view (or jump, where motion is not wanted).
  function glide(target, animate = true) {
    stop();
    if (!animate || still()) {
      Object.assign(view, target);
      apply();
      return;
    }
    const from = { ...view };
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / 420);
      const e = 1 - (1 - t) ** 3;
      view.x = from.x + (target.x - from.x) * e;
      view.y = from.y + (target.y - from.y) * e;
      view.k = from.k + (target.k - from.k) * e;
      apply();
      frame = t < 1 ? requestAnimationFrame(step) : 0;
    };
    frame = requestAnimationFrame(step);
  }

  function zoomAt(sx, sy, factor) {
    const k = Math.min(maxScale, Math.max(minScale, view.k * factor));
    view.x = sx - ((sx - view.x) * k) / view.k;
    view.y = sy - ((sy - view.y) * k) / view.k;
    view.k = k;
    apply();
  }

  const local = (e) => {
    const box = stage.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };

  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    stop();
    fingers.set(e.pointerId, { ...local(e), startX: e.clientX, startY: e.clientY });
    if (fingers.size === 1) { dragging = false; dragged = false; }
  });

  stage.addEventListener('pointermove', (e) => {
    const finger = fingers.get(e.pointerId);
    if (!finger) return;
    const now = local(e);
    if (fingers.size === 1) {
      if (!dragging && Math.hypot(e.clientX - finger.startX, e.clientY - finger.startY) > DRAG_START) {
        dragging = true;
        dragged = true;
        stage.setPointerCapture?.(e.pointerId);
        stage.classList.add('is-dragging');
      }
      if (dragging) {
        view.x += now.x - finger.x;
        view.y += now.y - finger.y;
        apply();
        onMove?.();
      }
    } else if (fingers.size === 2) {
      const [a, b] = [...fingers.values()];
      const other = finger === a ? b : a;
      const before = Math.hypot(finger.x - other.x, finger.y - other.y);
      const after = Math.hypot(now.x - other.x, now.y - other.y);
      const midBefore = { x: (finger.x + other.x) / 2, y: (finger.y + other.y) / 2 };
      const midAfter = { x: (now.x + other.x) / 2, y: (now.y + other.y) / 2 };
      dragged = true;
      view.x += midAfter.x - midBefore.x;
      view.y += midAfter.y - midBefore.y;
      if (before > 0) zoomAt(midAfter.x, midAfter.y, after / before);
      onMove?.();
    }
    finger.x = now.x;
    finger.y = now.y;
  });

  const lift = (e) => {
    fingers.delete(e.pointerId);
    if (fingers.size === 0) {
      dragging = false;
      stage.classList.remove('is-dragging');
      // the click that follows a drag belongs to the drag
      if (dragged) setTimeout(() => { dragged = false; }, 60);
    }
  };
  stage.addEventListener('pointerup', lift);
  stage.addEventListener('pointercancel', lift);

  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    stop();
    const at = local(e);
    zoomAt(at.x, at.y, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)));
    onMove?.();
  }, { passive: false });

  return {
    view,
    setBounds(box) { bounds = box; },
    wasDragged: () => dragged,
    // Show a box of the drawing as large as it fits. free: the part of the
    // frame that is not covered ({ left, top, right, bottom } in pixels).
    fit(box, { pad = 24, most = maxScale, least = minScale, animate = true, free = {} } = {}) {
      const { w, h } = size();
      const fw = w - (free.left || 0) - (free.right || 0);
      const fh = h - (free.top || 0) - (free.bottom || 0);
      const k = Math.max(least, Math.min(most, (fw - 2 * pad) / box.w, (fh - 2 * pad) / box.h));
      glide({
        k,
        x: (free.left || 0) + fw / 2 - (box.x + box.w / 2) * k,
        y: (free.top || 0) + fh / 2 - (box.y + box.h / 2) * k,
      }, animate);
    },
    // Bring a point of the drawing to a point of the frame.
    bring(point, to, k = view.k, animate = true) {
      const scale = Math.min(maxScale, Math.max(minScale, k));
      glide({ k: scale, x: to.x - point.x * scale, y: to.y - point.y * scale }, animate);
    },
    zoomBy(factor) {
      const { w, h } = size();
      const k = Math.min(maxScale, Math.max(minScale, view.k * factor));
      glide({ k, x: w / 2 - ((w / 2 - view.x) * k) / view.k, y: h / 2 - ((h / 2 - view.y) * k) / view.k });
    },
    // Where a point of the drawing lies in the frame right now.
    toScreen: (point) => ({ x: point.x * view.k + view.x, y: point.y * view.k + view.y }),
    size,
  };
}
