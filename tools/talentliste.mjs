// Writes all trees of the Talentbaum as one readable list: docs/talentbaum-liste.md.
// Run again after changing a sport: node tools/talentliste.mjs

import { writeFileSync } from 'node:fs';
import { talentTrees } from '../js/talents/sportarten.js';
import { KINDS } from '../js/talents/tree.js';
import { daysNeeded } from '../js/talents/progress.js';

const STAT_NAMES = { kraft: 'Kraft', ausdauer: 'Ausdauer', beweglichkeit: 'Beweglichkeit', gelassenheit: 'Gelassenheit' };
const { trees, places } = talentTrees();
const talents = new Set(trees.flatMap((tree) => tree.nodes.map((node) => node.id))).size;

let out = '# Talentbaum: alle Bäume\n\n'
  + 'Erzeugt aus den Dateien in `js/talents/` mit `node tools/talentliste.mjs`. Nicht von Hand ändern.\n\n'
  + `${trees.length} Sportarten, ${talents} Talente, ${places.size} davon in mehr als einer Sportart.\n\n`
  + trees.map((tree) => `- [${tree.sport.name}](#${tree.sport.id}): ${tree.nodes.length} Talente`).join('\n') + '\n';

for (const tree of trees) {
  out += `\n<a id="${tree.sport.id}"></a>\n\n## ${tree.sport.name}\n\n${tree.sport.motto} Wächst aus: ${tree.sport.wurzeln.map((id) => STAT_NAMES[id]).join(', ')}.\n`;
  for (const zweig of tree.zweige) {
    out += `\n### ${zweig.name}\n\n`;
    // from the foot of the Zweig upwards
    const nodes = tree.nodes.filter((node) => node.zweig === zweig.id).sort((a, b) => a.tier - b.tier);
    for (const node of nodes) {
      const builds = node.nach.map((id) => tree.byId.get(id).name).join(', ');
      const also = (places.get(node.id) || []).filter((place) => place.tree !== tree).map((place) => place.tree.sport.name).join(', ');
      out += `- **${node.name}** (${KINDS[node.art]}; ${node.werte.map((id) => STAT_NAMES[id]).join(', ')}). ${node.text}`
        + `${node.hier ? ` ${node.hier}` : ''} *Aufgabe (${daysNeeded(node) > 1 ? `an ${daysNeeded(node)} Tagen` : 'einmal'}): ${node.merkmal}*`
        + `${builds ? ` Baut auf: ${builds}.` : ''}${also ? ` Auch in: ${also}.` : ''}${node.tageswerk ? ` Aus dem Tageswerk: ${node.tageswerk}.` : ''}\n`;
    }
  }
}

writeFileSync(new URL('../docs/talentbaum-liste.md', import.meta.url), out);
console.log(`docs/talentbaum-liste.md: ${trees.length} Sportarten, ${talents} Talente`);
