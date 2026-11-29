// Talentbaum: working on a talent. A talent is taken up („in Arbeit“), and
// it is done once what it asks for has worked out on enough different days
// (a sum of days, never a row of days). What it asks for is its `merkmal`.
// Nothing here knows the trees; the state is counted from the events alone
// (see world/worldstate.js), each event carries how many days were needed.

// Days a talent asks for, by its kind; `tage` on a talent says otherwise.
const DAYS_BY_KIND = { grundlage: 3, technik: 3, wissen: 1, meilenstein: 1, wipfel: 1 };
export const daysNeeded = (node) => node.tage || DAYS_BY_KIND[node.art] || 1;

export const emptyTalents = () => ({});

// One event of the type `talent`: { talent, was, noetig? }.
//   arbeit    taken up            ruhe      put down again (the days stay)
//   gelungen  it worked today     zurueck   the last such day taken back
export function applyTalentEvent(talents, e) {
  if (typeof e.talent !== 'string' || !e.talent) return;
  const entry = talents[e.talent] || (talents[e.talent] = { aktiv: false, tage: [], noetig: 1, fertig: null });
  if (e.was === 'arbeit' && !entry.fertig) entry.aktiv = true;
  else if (e.was === 'ruhe') entry.aktiv = false;
  else if (e.was === 'gelungen' && !entry.fertig) {
    entry.noetig = Math.max(1, Math.min(30, Math.floor(Number(e.noetig) || 1)));
    if (!entry.tage.includes(e.d)) entry.tage.push(e.d);
    if (entry.tage.length >= entry.noetig) {
      entry.fertig = e.d;
      entry.aktiv = false;
    }
  } else if (e.was === 'zurueck' && entry.tage.length > 0) {
    entry.tage.pop();
    if (entry.fertig) {
      entry.fertig = null;
      entry.aktiv = true;
    }
  }
}

export const isDone = (talents, id) => Boolean(talents[id]?.fertig);

// What a talent of a tree is right now. A talent that several sports share
// counts in all of them; it can be taken up as soon as one of its places has
// everything below it done.
//   fertig | arbeit | offen | zu
export function talentState(talents, node, placesOf) {
  const entry = talents[node.id];
  if (entry?.fertig) return 'fertig';
  if (entry?.aktiv) return 'arbeit';
  const places = placesOf(node.id);
  return places.some((place) => place.nach.every((id) => isDone(talents, id))) ? 'offen' : 'zu';
}
