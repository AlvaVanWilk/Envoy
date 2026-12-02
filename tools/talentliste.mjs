// Writes all trees of the Talentbaum as one readable list: docs/talentbaum-liste.md.
// Run again after changing a sport: node tools/talentliste.mjs

import { writeFileSync } from 'node:fs';
import { talentTrees } from '../js/talents/sportarten.js';
import { plainName, STUFEN } from '../js/talents/tree.js';
import { conditionText } from '../js/talents/bedingung.js';

const STAT_NAMES = { kraft: 'Kraft', ausdauer: 'Ausdauer', beweglichkeit: 'Beweglichkeit', gelassenheit: 'Gelassenheit' };
const KINDS = { talent: '', gross: 'groß', meister: 'Meisterstück', pruefung: 'Prüfung' };
const { trees, places } = talentTrees();
const shared = [...places.values()].filter((list) => list.length > 1).length;
const ranks = [...places.values()].reduce((sum, list) => sum + list[0].node.raenge.length, 0);

let out = '# Talentbaum: alle Bäume\n\n'
  + 'Erzeugt aus den Dateien in `js/talents/` mit `node tools/talentliste.mjs`. Nicht von Hand ändern.\n\n'
  + `${trees.length} Sportarten, ${places.size} Talente mit zusammen ${ranks} Etappen, ${shared} Talente stehen in mehr als einer Sportart.\n\n`
  + 'Jede Sportart in ihren drei Stufen, von unten nach oben. Die ersten beiden enden in einer Prüfung, auf der alles '
  + 'der Stufe zusammenkommt; erst wenn sie geschafft ist, zeigt sich die nächste Stufe. Hinter jedem Talent seine '
  + 'Etappen mit ihrem Ziel; die letzte ist das Talent gemeistert. „Baut auf“ nennt, was davor nötig ist, mit der '
  + 'Etappe, wenn nicht alle gefragt sind.\n\n';
out += trees.map((tree) => `- [${plainName(tree.sport.name)}](#${tree.sport.id}): ${tree.nodes.length} Talente`).join('\n');
out += '\n';

for (const tree of trees) {
  out += `\n<a id="${tree.sport.id}"></a>\n\n## ${plainName(tree.sport.name)}\n\n${tree.sport.lehre}\n`;
  for (const [index, tier] of tree.tiers.entries()) {
    out += `\n### ${STUFEN[index]}\n\n`;
    for (const node of tree.nodes.filter((n) => n.stufe === index).sort((a, b) => a.ly - b.ly || a.x - b.x)) {
      const builds = node === tier.exam ? 'alles dieser Stufe'
        : node.needs.map((need) => `${plainName(need.node.name)}${need.rang < need.node.raenge.length ? ` (Etappe ${need.rang})` : ''}`).join(', ');
      const also = places.get(node.id).filter((place) => place.tree !== tree).map((place) => plainName(place.tree.sport.name)).join(', ');
      const kind = [KINDS[node.art], STAT_NAMES[node.wert]].filter(Boolean).join('; ');
      out += `- **${plainName(node.name)}** (${kind}): ${node.text}`
        + `${builds ? ` Baut auf: ${builds}.` : ''}${also ? ` Auch in: ${also}.` : ''}${node.titel ? ` Titel: „${node.titel}“.` : ''}\n`;
      node.raenge.forEach((rank, i) => {
        out += `  ${i + 1}. ${rank.name ? `${rank.name}: ` : ''}${conditionText(rank.bedingung, rank.zusatz)}\n`;
      });
    }
  }
}

writeFileSync(new URL('../docs/talentbaum-liste.md', import.meta.url), out);
console.log(`docs/talentbaum-liste.md: ${trees.length} Sportarten, ${places.size} Talente, ${ranks} Etappen, ${shared} geteilt`);
