// Talentbaum: the condition of a rank, what has to be done to reach it. It is
// written in numbers: sets and repetitions, seconds held, minutes, distances,
// loads, tries that worked, a grade.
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
//   { tage: 3, km: 18 }               3 Tage, je 18 km
//   { tage: 10, min: 20 }             10 Tage, je 20 min
//   { zeit: 20 }                      0:20 (a time alone: a run against the clock)
//
// A few words can follow („je Seite“, „ohne Absetzen“; with a comma in front
// they are set off: „, ein Pfad“). Nothing here touches the page.

// Scales of difficulty, each from easy to hard.
export const SKALEN = [
  ['3', '4', '5A', '5B', '5C', '6A', '6A+', '6B', '6B+', '6C', '6C+', '7A', '7A+', '7B', '7B+', '7C', '7C+', '8A', '8A+', '8B'],   // bouldering (Fontainebleau)
  ['T1', 'T2', 'T3', 'T4', 'T5', 'T6'],     // hiking (SAC)
  ['S0', 'S1', 'S2', 'S3', 'S4', 'S5'],     // trails by bike (Singletrail-Skala)
];
const KEYS = ['grad', 'anzahl', 'lk', 'tage', 'saetze', 'wdh', 'sek', 'min', 'km', 'm', 'hm', 'kg', 'treffer', 'von', 'zeit', 'fehler'];

const zahl = (n) => String(Math.round(n * 100) / 100).replace('.', ',');

// 1800 → 30:00, 7200 → 2:00:00
export function zeitText(sek) {
  const s = Math.round(sek);
  const pad = (n) => String(n).padStart(2, '0');
  const h = Math.floor(s / 3600);
  return h > 0 ? `${h}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}` : `${Math.floor(s / 60)}:${pad(s % 60)}`;
}

// A condition as a short text. zusatz: the few words that belong to it.
export function conditionText(g, zusatz = '') {
  let main;
  let rest = { kg: g.kg, hm: g.hm };
  if (g.grad !== undefined) {
    // (a grade that is a bare number reads badly behind „3 ד)
    const grad = /^\d+$/.test(g.grad) ? `Grad ${g.grad}` : `${g.grad}`;
    main = g.anzahl > 1 ? `${g.anzahl} × ${grad}` : grad;
  }
  else if (g.lk !== undefined) main = `LK ${zahl(g.lk)}`;
  else if (g.tage !== undefined) main = `${g.tage} Tage${g.km !== undefined ? `, je ${zahl(g.km)} km` : g.min !== undefined ? `, je ${zahl(g.min)} min` : ''}`;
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
  if (zusatz) text += zusatz.startsWith(',') ? zusatz : ` ${zusatz}`;
  if (g.fehler !== undefined) text += g.fehler === 0 ? ', ohne Fehler' : `, höchstens ${g.fehler} Fehler`;
  return text.trim();
}

// Is this a condition the app can say? (for the tests)
export function validCondition(g) {
  if (!g || typeof g !== 'object') return false;
  const keys = Object.keys(g);
  if (keys.length === 0 || !keys.every((key) => KEYS.includes(key))) return false;
  if ((g.treffer !== undefined) !== (g.von !== undefined)) return false;
  if (g.treffer !== undefined && g.treffer > g.von) return false;
  if (g.grad !== undefined && !SKALEN.some((list) => list.includes(g.grad))) return false;
  return keys.every((key) => key === 'grad' || (typeof g[key] === 'number' && g[key] >= 0 && Number.isFinite(g[key])));
}
