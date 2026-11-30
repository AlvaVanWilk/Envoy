// Writes all trees of the Talentbaum as one readable list: docs/talentbaum-liste.md.
// Run again after changing a sport: node tools/talentliste.mjs

import { writeFileSync } from 'node:fs';
import { talentTrees } from '../js/talents/sportarten.js';
import { plainName } from '../js/talents/tree.js';
import { conditionText } from '../js/talents/bedingung.js';

const STAT_NAMES = { kraft: 'Kraft', ausdauer: 'Ausdauer', beweglichkeit: 'Beweglichkeit', gelassenheit: 'Gelassenheit' };
const KINDS = { talent: '', gross: 'groß', meister: 'Meisterstück' };
const { trees, places } = talentTrees();
const shared = [...places.values()].filter((list) => list.length > 1).length;
const ranks = [...places.values()].reduce((sum, list) => sum + list[0].node.raenge.length, 0);

let out = '# Talentbaum: alle Bäume\n\n'
  + 'Erzeugt aus den Dateien in `js/talents/` mit `node tools/talentliste.mjs`. Nicht von Hand ändern.\n\n'
  + `${trees.length} Sportarten, ${places.size} Talente mit zusammen ${ranks} Rängen, ${shared} Talente stehen in mehr als einer Sportart.\n\n`
  + 'Jede Sportart von unten nach oben, Reihe für Reihe. Hinter jedem Talent seine Ränge mit ihrer Bedingung; '
  + 'der letzte Rang ist das Talent gemeistert. „Baut auf“ nennt, was davor nötig ist, mit dem Rang, wenn nicht alle gefragt sind.\n\n';
out += trees.map((tree) => `- [${plainName(tree.sport.name)}](#${tree.sport.id}): ${tree.nodes.length} Talente`).join('\n');
out += '\n';

for (const tree of trees) {
  out += `\n<a id="${tree.sport.id}"></a>\n\n## ${plainName(tree.sport.name)}\n\n${tree.sport.lehre}\n`;
  for (let y = 0; y < tree.rows; y += 1) {
    out += `\n### Reihe ${y + 1}\n\n`;
    for (const node of tree.nodes.filter((n) => n.y === y).sort((a, b) => a.x - b.x)) {
      const builds = node.needs.map((need) => `${plainName(need.node.name)}${need.rang < need.node.raenge.length ? ` (Rang ${need.rang})` : ''}`).join(', ');
      const also = places.get(node.id).filter((place) => place.tree !== tree).map((place) => plainName(place.tree.sport.name)).join(', ');
      const kind = [KINDS[node.art], STAT_NAMES[node.wert]].filter(Boolean).join('; ');
      out += `- **${plainName(node.name)}** (${kind}): ${node.text}`
        + `${builds ? ` Baut auf: ${builds}.` : ''}${also ? ` Auch in: ${also}.` : ''}\n`;
      node.raenge.forEach((rank, i) => {
        out += `  ${i + 1}. ${rank.name ? `${rank.name}: ` : ''}${conditionText(rank.bedingung, rank.zusatz)}\n`;
      });
    }
  }
}

writeFileSync(new URL('../docs/talentbaum-liste.md', import.meta.url), out);
console.log(`docs/talentbaum-liste.md: ${trees.length} Sportarten, ${places.size} Talente, ${ranks} Ränge, ${shared} geteilt`);
