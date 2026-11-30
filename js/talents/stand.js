// Talentbaum: what every talent is right now, among the others.
//
//   zu          something it builds on is missing
//   offen       its first rank can be taken
//   begonnen    it has ranks, but not all of them
//   gemeistert  it has all its ranks
//
// A talent is open once everything it builds on has the rank that is asked
// for. A talent several sports share is the same talent everywhere: it opens
// as soon as one of its sports reaches it, and its ranks count in all of them.

// all: from talentTrees(). talents: world.talente.
// → { byId: Map id → { state, rang, max, kann, ziel, tage }, missing(id, sportId) }
//   kann: the next rank can be taken now
export function talentStates(all, talents) {
  const rankOf = (id) => Math.min(talents[id]?.rang || 0, all.places.get(id)[0].node.raenge.length);
  const unmet = (node) => node.needs.filter((need) => rankOf(need.id) < need.rang);
  const byId = new Map();
  for (const [id, places] of all.places) {
    const max = places[0].node.raenge.length;
    const rang = rankOf(id);
    const open = places.some(({ node }) => unmet(node).length === 0);
    byId.set(id, {
      state: rang >= max ? 'gemeistert' : rang > 0 ? 'begonnen' : open ? 'offen' : 'zu',
      rang,
      max,
      kann: open && rang < max,
      ziel: Boolean(talents[id]?.ziel) && rang < max,
      tage: talents[id]?.tage || {},
    });
  }
  return {
    byId,
    // What a talent still waits for in a sport: [{ node, rang }]
    missing(id, sportId) {
      const places = all.places.get(id);
      const place = places.find(({ tree }) => tree.sport.id === sportId) || places[0];
      return unmet(place.node).map((need) => ({ node: need.node, rang: need.rang }));
    },
  };
}
