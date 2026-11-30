// Talentbaum: the Schranke of a talent, the standard that has to be reached
// before the way goes on. It is written in numbers and nothing else: sets and
// repetitions, seconds held, minutes, distances, loads, tries that worked.
//
//   { saetze: 3, wdh: 10 }            3 × 10
//   { saetze: 3, wdh: 10, kg: 16 }    3 × 10 mit 16 kg
//   { saetze: 3, sek: 30 }            3 × 30 s
//   { wdh: 50 }                       50 am Stück
//   { sek: 60 }                       60 s halten
//   { min: 20 }                       20 min am Stück
//   { km: 5, zeit: 1800 }             5 km in 30:00
//   { km: 20, hm: 800 }               20 km mit 800 Hm
//   { m: 100, zeit: 120 }             100 m in 2:00
//   { treffer: 7, von: 10 }           7 von 10
//   { grad: '6A', anzahl: 3 }         3 × 6A
//   { lk: 20 }                        LK 20
//   { zeit: 20 }                      0:20 (a time alone: a run against the clock)
//
// What was done in a session is written in the same numbers (its `wert`), so
// the two can be compared. Nothing here touches the page.

// Scales of difficulty, each from easy to hard.
const SKALEN = [
  ['3', '4', '5A', '5B', '5C', '6A', '6A+', '6B', '6B+', '6C', '6C+', '7A', '7A+', '7B', '7B+', '7C', '7C+', '8A', '8A+', '8B'],   // bouldering (Fontainebleau)
  ['T1', 'T2', 'T3', 'T4', 'T5', 'T6'],     // hiking (SAC)
  ['S0', 'S1', 'S2', 'S3', 'S4', 'S5'],     // trails by bike (Singletrail-Skala)
];
export const skalaOf = (grad) => SKALEN.find((list) => list.includes(grad)) || [grad];

// The numbers a Schranke can ask for, in the order they are entered.
// `weniger`: less is better. `schritt`: what one tap on plus or minus changes.
export const FELDER = {
  grad: { name: 'Grad' },
  anzahl: { name: 'Anzahl', schritt: 1 },
  lk: { name: 'LK', schritt: 1, weniger: true },
  tage: { name: 'Tage', schritt: 1 },
  saetze: { name: 'Sätze', schritt: 1 },
  wdh: { name: 'Wiederholungen', schritt: 1 },
  sek: { name: 'Sekunden', schritt: 5 },
  min: { name: 'Minuten', schritt: 1 },
  km: { name: 'Kilometer', schritt: 0.5 },
  m: { name: 'Meter', schritt: 25 },
  hm: { name: 'Höhenmeter', schritt: 50 },
  kg: { name: 'Kilogramm', schritt: 1 },
  treffer: { name: 'Gelungen', schritt: 1 },
  zeit: { name: 'Zeit', weniger: true },
  fehler: { name: 'Fehler', schritt: 1, weniger: true },
};

// The numbers of a Schranke that are entered for a session.
export const fieldsOf = (schranke) => Object.keys(FELDER).filter((key) => schranke[key] !== undefined);

const zahl = (n) => String(Math.round(n * 100) / 100).replace('.', ',');

// 1800 → 30:00, 7200 → 2:00:00
export function zeitText(sek) {
  const s = Math.round(sek);
  const pad = (n) => String(n).padStart(2, '0');
  const h = Math.floor(s / 3600);
  return h > 0 ? `${h}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}` : `${Math.floor(s / 60)}:${pad(s % 60)}`;
}

// A Schranke (or what was done in a session) as a short text.
// zusatz: a few words that belong to it („je Seite“, „ohne Absetzen“).
export function gateText(g, zusatz = null) {
  let main;
  let rest = { kg: g.kg, hm: g.hm };
  if (g.grad !== undefined) main = g.anzahl > 1 ? `${g.anzahl} × ${g.grad}` : `${g.grad}`;
  else if (g.lk !== undefined) main = `LK ${zahl(g.lk)}`;
  else if (g.tage !== undefined) main = `${g.tage} Tage${g.km !== undefined ? `, ${zahl(g.km)} km` : ''}`;
  else if (g.saetze !== undefined) {
    const each = g.wdh !== undefined ? `${g.wdh}` : g.sek !== undefined ? `${g.sek} s` : g.min !== undefined ? `${zahl(g.min)} min` : g.m !== undefined ? `${g.m} m` : '';
    main = `${g.saetze} × ${each}`;
  } else if (g.treffer !== undefined) main = `${g.treffer} von ${g.von}`;
  else if (g.wdh !== undefined && g.kg !== undefined) { main = `${g.wdh} × ${zahl(g.kg)} kg`; rest = { hm: g.hm }; }
  else if (g.wdh !== undefined) main = `${g.wdh}${zusatz ? '' : (g.wdh === 1 ? ' Mal' : ' am Stück')}`;
  else if (g.km !== undefined) main = `${zahl(g.km)} km`;
  else if (g.m !== undefined) main = `${g.m} m`;
  else if (g.hm !== undefined) { main = `${g.hm} Hm`; rest = { kg: g.kg }; }
  else if (g.min !== undefined) main = `${zahl(g.min)} min${zusatz ? '' : ' am Stück'}`;
  else if (g.sek !== undefined) main = `${g.sek} s${zusatz ? '' : ' halten'}`;
  else if (g.kg !== undefined) { main = `${zahl(g.kg)} kg`; rest = {}; }
  else if (g.anzahl !== undefined) main = `${g.anzahl} ×`;
  else main = '';
  let text = main;
  if (rest.hm !== undefined) text += ` mit ${rest.hm} Hm`;
  if (rest.kg !== undefined) text += ` mit ${zahl(rest.kg)} kg`;
  // a time for it; where the time is all there is, it stands alone
  if (g.zeit !== undefined) text += main ? ` in ${zeitText(g.zeit)}` : zeitText(g.zeit);
  if (zusatz) text += ` ${zusatz}`;
  if (g.fehler !== undefined) text += g.fehler === 0 ? ', ohne Fehler' : `, höchstens ${g.fehler} Fehler`;
  return text;
}

// What was done in a session, written like its Schranke.
export const sessionText = (schranke, wert) => {
  const done = { ...schranke, ...wert };
  let text = gateText(done, ' ').trim();
  if (schranke.fehler !== undefined) text = text.replace(/, höchstens (\d+) Fehler/, ', $1 Fehler');
  return text;
};

const index = (grad, like) => skalaOf(like).indexOf(grad);

// Does what was done reach the Schranke?
export function meets(schranke, wert) {
  return fieldsOf(schranke).every((key) => {
    const want = schranke[key];
    const got = wert[key];
    if (got === undefined || got === null) return false;
    if (key === 'grad') return index(got, want) >= index(want, want);
    return FELDER[key].weniger ? got <= want : got >= want;
  });
}

// How near to the Schranke a session came, from 0 to 1.
export function nearness(schranke, wert) {
  let all = 1;
  for (const key of fieldsOf(schranke)) {
    const want = schranke[key];
    const got = wert[key];
    let part;
    if (got === undefined || got === null) part = 0;
    else if (key === 'grad') part = (index(got, want) + 1) / (index(want, want) + 1);
    else if (key === 'lk') part = (26 - got) / (26 - want);
    else if (key === 'fehler') part = (want + 1) / (got + 1);
    else if (FELDER[key].weniger) part = got > 0 ? want / got : 0;
    else part = want > 0 ? got / want : 1;
    all *= Math.min(1, Math.max(0, part));
  }
  return all;
}

// Is this a Schranke the app can work with? (for the tests)
export function validGate(schranke) {
  if (!schranke || typeof schranke !== 'object') return false;
  const keys = Object.keys(schranke);
  if (fieldsOf(schranke).length === 0) return false;
  if (!keys.every((key) => FELDER[key] || key === 'von')) return false;
  if ((schranke.treffer !== undefined) !== (schranke.von !== undefined)) return false;
  if (schranke.treffer !== undefined && schranke.treffer > schranke.von) return false;
  if (schranke.grad !== undefined && skalaOf(schranke.grad).length < 2) return false;
  return keys.every((key) => key === 'grad' || (typeof schranke[key] === 'number' && schranke[key] >= 0 && Number.isFinite(schranke[key])));
}
