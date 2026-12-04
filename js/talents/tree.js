// Talentbaum: turns the written list of a sport into its tree.
//
// A sport (sportarten/*.js) grows through three Stufen, like the rings of the
// crown: Grundstufe, Aufbaustufe, Leistungsstufe. Every Stufe is a small grid,
// COLS wide, the first row at the foot. The first two end in a Prüfung: one
// talent above all the others of the Stufe, on which they all come together.
// Once it is mastered the next Stufe opens; until then it is hidden.
//
// A talent has ranks („Etappen“): steps that can be measured, each with its
// condition (see bedingung.js). The last one is the talent mastered.
//
//   { id, name, zeichen, wert, platz: [x, y], nach: ['other', 'other@2'],
//     text, gross | meister, raenge: [[name, condition, extra], ...] }
//
// `platz` is the place inside its Stufe. `nach` names what the talent builds
// on, in the same Stufe, with the rank that is needed if not the whole of it
// ('klimmzug@2'); it always stands in a row below. A talent of a higher Stufe
// that builds on nothing grows out of the Prüfung below it.
// A talent several sports share is written once (gemeinsam.js) and placed by
// each sport with { teil: id, platz, nach }.
//
// A sport begins with a single talent, its first shoot (`trieb`, so wished:
// something very basic, lower than anything else in the tree, one Etappe).
// It stands alone at the foot of the Grundstufe, and everything there that
// builds on nothing else grows out of it.
//
//   { id, name, lehre, werte, trieb: { id, name, zeichen, wert, text, raenge }, stufen: [
//       { talente: [...], pruefung: { id, name, titel, zeichen, wert, text, raenge } },
//       { talente: [...], pruefung: { ... } },
//       { talente: [...] } ] }

export const COLS = 5;
export const TIER_ROWS = 4;      // rows a Stufe may have, its Prüfung included
export const STUFEN = ['Grundstufe', 'Aufbaustufe', 'Leistungsstufe'];
export const STAT_IDS = ['kraft', 'ausdauer', 'beweglichkeit', 'gelassenheit'];

// A soft hyphen in a name (of a talent or of a sport) says where a long word may be broken.
const SOFT = '­';
export const plainName = (name) => name.replaceAll(SOFT, '');

// A name in lines of at most `most` letters, two lines as even as they can be.
export function nameLines(name, most = 13) {
  // the parts between which a line may end, each with what joins it to the next
  const parts = [];
  let cur = '';
  for (const ch of name) {
    if (ch === ' ' || ch === SOFT) { parts.push([cur, ch]); cur = ''; }
    else if (ch === '-') { parts.push([`${cur}-`, '']); cur = ''; }
    else cur += ch;
  }
  if (cur) parts.push([cur, '']);
  const join = (from, to) => {
    let line = '';
    for (let i = from; i < to; i += 1) {
      const [text, glue] = parts[i];
      line += text;
      if (i < to - 1) line += glue === ' ' ? ' ' : '';
      else if (glue === SOFT) line += '-';
    }
    return line;
  };
  const whole = join(0, parts.length);
  if (whole.length <= most || parts.length === 1) return [whole];
  let best = null;
  for (let cut = 1; cut < parts.length; cut += 1) {
    const lines = [join(0, cut), join(cut, parts.length)];
    const longest = Math.max(lines[0].length, lines[1].length);
    if (!best || longest < best.longest) best = { lines, longest };
  }
  if (best.longest <= most || parts.length === 2) return best.lines;
  // more than two: line after line, as full as it gets
  const lines = [];
  let from = 0;
  while (from < parts.length) {
    let to = from + 1;
    while (to < parts.length && join(from, to + 1).length <= most) to += 1;
    lines.push(join(from, to));
    from = to;
  }
  return lines;
}

// sport: one of sportarten/*.js. shared: the talents of gemeinsam.js by id.
// → { sport, nodes, byId, edges, rows, tiers }
//   node: { id, name, zeichen, wert, art, text, raenge, titel, x, y, stufe, ly, shared, needs, next }
//     titel: what a Prüfung gives to wear after the name („Mira im Gleichgewicht“), else ''
//     y: the row in the whole tree, ly: the row in its Stufe, stufe: 0, 1 or 2
//     art: talent, gross, meister or pruefung; trieb: it is the first shoot of the sport
//   needs: [{ id, rang, node, drawn }]   edges: [{ from, to, rang }]
//   tiers: [{ offset, rows, exam }]      (rows with the Prüfung)
export function buildTree(sport, shared = {}) {
  const fail = (text) => { throw new Error(`${sport.id}: ${text}`); };
  const make = (entry, stufe, place) => {
    const base = entry.teil ? shared[entry.teil] : entry;
    if (!base) fail(`„${entry.teil}“ steht nicht bei den gemeinsamen Talenten`);
    const [x, ly] = place;
    return {
      id: entry.teil || entry.id,
      name: base.name,
      zeichen: base.zeichen,
      wert: base.wert,
      art: entry.pruefung ? 'pruefung' : base.meister ? 'meister' : base.gross ? 'gross' : 'talent',
      text: base.text || '',
      titel: entry.pruefung ? base.titel || '' : '',
      raenge: (base.raenge || []).map(([name, bedingung, zusatz = '']) => ({ name, bedingung, zusatz })),
      x,
      y: 0,
      ly,
      stufe,
      shared: Boolean(entry.teil),
      needs: (entry.nach || []).map((ref) => {
        const [id, rank] = ref.split('@');
        return { id, rang: rank ? Number(rank) : 0, drawn: true };
      }),
      next: [],
    };
  };
  const nodes = [];
  const tiers = [];
  let offset = 0;
  (sport.stufen || []).forEach((stufe, index) => {
    // the first shoot takes the row at the foot, everything else of the Grundstufe moves up by one
    const shoot = index === 0 && sport.trieb ? Object.assign(make(sport.trieb, 0, [(COLS - 1) / 2, 0]), { trieb: true }) : null;
    const own = (stufe.talente || []).map((entry) => make(entry, index, [entry.platz[0], entry.platz[1] + (shoot ? 1 : 0)]));
    if (shoot) {
      for (const node of own) if (node.needs.length === 0) node.needs.push({ id: shoot.id, rang: 0, drawn: true });
      own.unshift(shoot);
    }
    const rows = Math.max(0, ...own.map((node) => node.ly + 1));
    const given = stufe.pruefung?.platz;
    const exam = stufe.pruefung ? make({ ...stufe.pruefung, pruefung: true }, index, given ? [given[0], given[1] + (shoot ? 1 : 0)] : [2, rows]) : null;
    if (exam) {
      // everything of the Stufe comes together in its Prüfung; a line comes from what nothing else builds on
      const inner = new Set(own.flatMap((node) => node.needs.map((need) => need.id)));
      exam.needs = own.map((node) => ({ id: node.id, rang: 0, drawn: !inner.has(node.id) }));
    }
    const before = tiers[index - 1]?.exam;
    for (const node of own) if (before && node.needs.length === 0) node.needs.push({ id: before.id, rang: 0, drawn: true });
    const all = exam ? [...own, exam] : own;
    for (const node of all) node.y = offset + node.ly;
    tiers.push({ offset, rows: rows + (exam ? 1 : 0), exam });
    offset += rows + (exam ? 1 : 0);
    nodes.push(...all);
  });
  const byId = new Map();
  for (const node of nodes) {
    if (byId.has(node.id)) fail(`„${node.id}“ steht zweimal da`);
    byId.set(node.id, node);
  }
  const edges = [];
  for (const node of nodes) {
    for (const need of node.needs) {
      const before = byId.get(need.id);
      if (!before) fail(`„${node.id}“ baut auf „${need.id}“ auf, das es in dieser Sportart nicht gibt`);
      // (without a rank: the whole of it)
      if (!need.rang) need.rang = before.raenge.length;
      need.node = before;
      before.next.push(node);
      if (need.drawn) edges.push({ from: before, to: node, rang: need.rang });
    }
  }
  return { sport, nodes, byId, edges, rows: offset, tiers };
}
