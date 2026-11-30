// Talentbaum: working on a talent. A talent has a Schranke (see schranke.js).
// Whoever works on it writes down her sessions: what she managed that day,
// in the numbers of the Schranke. The talent is done once the Schranke was
// reached in enough sessions without too long a break between them, or
// straight away, if the very first session already reaches it (then she was
// beyond it). Nothing here knows the trees; the state is counted from the
// events alone (see world/worldstate.js). What a talent is right now, among
// the others, is worked out in stand.js.

// How often the Schranke has to be reached, by the kind of a talent: what is
// trained needs to be repeated, a test counts once.
const MAL = { grundlage: 3, technik: 3, meilenstein: 1, wipfel: 1 };
// The longest break between two sessions that count, in days.
const ABSTAND = 14;
// How long something done holds without training, in days: strength longer
// than endurance and mobility, something one has learned to do the longest.
const HALT = { kraft: 56, ausdauer: 42, beweglichkeit: 42, gelassenheit: 84 };
const HALT_KOENNEN = 112;

// The rules of a talent: { mal, abstand, halt }. A talent can say otherwise
// (`mal`, `abstand` in days, `halt` in weeks; `koennen`: a skill).
export function ruleOf(node) {
  return {
    mal: node.mal || MAL[node.art] || 1,
    abstand: node.abstand || ABSTAND,
    halt: node.halt ? node.halt * 7 : (node.art === 'technik' || node.koennen ? HALT_KOENNEN : HALT[node.werte[0]] || 56),
  };
}

// A day key as a number of days, to count the days between two.
export function dayNumber(key) {
  const [y, m, d] = key.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86400000);
}
export function dayOfNumber(n) {
  return new Date(n * 86400000).toISOString().slice(0, 10);
}

export const emptyTalents = () => ({});

const whole = (value, least, most, otherwise) => {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) ? Math.max(least, Math.min(most, n)) : otherwise;
};

// One event of the type `talent`: { talent, was, wert?, ok?, mal?, abstand? }.
//   arbeit    taken up                ruhe      put down again (the sessions stay)
//   einheit   a session: `wert` what was done, `ok` whether it reached the
//             Schranke, `mal` and `abstand` as the rules were that day
//   zurueck   the last session taken back
export function applyTalentEvent(talents, e) {
  if (typeof e.talent !== 'string' || !e.talent) return;
  const entry = talents[e.talent] || (talents[e.talent] = { aktiv: false, einheiten: [], mal: 1, abstand: ABSTAND });
  if (e.was === 'arbeit') entry.aktiv = true;
  else if (e.was === 'ruhe') entry.aktiv = false;
  else if (e.was === 'einheit' && e.wert && typeof e.wert === 'object') {
    entry.mal = whole(e.mal, 1, 20, 1);
    entry.abstand = whole(e.abstand, 1, 365, ABSTAND);
    const unit = { d: e.d, wert: e.wert, ok: Boolean(e.ok) };
    const last = entry.einheiten[entry.einheiten.length - 1];
    // one session a day: a later one takes the place of the earlier one
    if (last && last.d === e.d) entry.einheiten[entry.einheiten.length - 1] = unit;
    else entry.einheiten.push(unit);
  } else if (e.was === 'zurueck') entry.einheiten.pop();
}

// Where a talent stands by its sessions:
//   fertig   the day it was done (or null)
//   treffer  how many sessions in a row count right now (for a talent in work)
//   letzte   the day the Schranke was reached last (or null)
export function standOf(entry, today) {
  let run = 0;
  let letzte = null;
  let fertig = null;
  entry.einheiten.forEach((unit, i) => {
    if (!unit.ok) return;
    // a session counts on, if the one before is not too long ago
    run = letzte !== null && dayNumber(unit.d) - dayNumber(letzte) <= entry.abstand ? run + 1 : 1;
    letzte = unit.d;
    // done: reached often enough, or at the very first try
    if (!fertig && (i === 0 || run >= entry.mal)) fertig = unit.d;
  });
  const fresh = letzte !== null && dayNumber(today) - dayNumber(letzte) <= entry.abstand;
  return { fertig, treffer: fertig ? entry.mal : (fresh ? Math.min(run, entry.mal) : 0), letzte };
}
