// Talentbaum: turns the written list of a sport into its tree.
//
// A sport (sportarten/*.js) is a list of talents. A talent stands on a place
// of a small grid, COLS wide and at most ROWS high, the first row at the
// foot. It has ranks: steps that can be measured, each with its condition
// (see bedingung.js). The last rank is the talent mastered.
//
//   { id, name, zeichen, wert, platz: [x, y], nach: ['other', 'other@2'],
//     text, gross | meister, raenge: [[name, condition, extra], ...] }
//
// `nach` names what the talent builds on, with the rank that is needed if not
// the whole of it ('klimmzug@2'). It always stands in a row below.
// A talent several sports share is written once (gemeinsam.js) and placed by
// each sport with { teil: id, platz, nach }.

export const COLS = 5;
export const ROWS = 6;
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
// → { sport, nodes, byId, edges, rows }
//   node: { id, name, zeichen, wert, art, text, raenge, x, y, shared, needs, next }
//   needs: [{ id, rang, node }]   edges: [{ from, to, rang }]
export function buildTree(sport, shared = {}) {
  const fail = (text) => { throw new Error(`${sport.id}: ${text}`); };
  const nodes = sport.talente.map((entry) => {
    const base = entry.teil ? shared[entry.teil] : entry;
    if (!base) fail(`„${entry.teil}“ steht nicht bei den gemeinsamen Talenten`);
    const [x, y] = entry.platz || [];
    return {
      id: entry.teil || entry.id,
      name: base.name,
      zeichen: base.zeichen,
      wert: base.wert,
      art: base.meister ? 'meister' : base.gross ? 'gross' : 'talent',
      text: base.text || '',
      raenge: (base.raenge || []).map(([name, bedingung, zusatz = '']) => ({ name, bedingung, zusatz })),
      x,
      y,
      shared: Boolean(entry.teil),
      needs: (entry.nach || []).map((ref) => {
        const [id, rank] = ref.split('@');
        return { id, rang: rank ? Number(rank) : 0 };
      }),
      next: [],
    };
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
      edges.push({ from: before, to: node, rang: need.rang });
    }
  }
  return { sport, nodes, byId, edges, rows: Math.max(...nodes.map((node) => node.y)) + 1 };
}
