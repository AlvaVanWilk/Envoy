// Talentbaum: Bouldern, laid out for a woman. The grades are those of
// Fontainebleau (3, 4, 5A ... 8A), as most halls name them. A grade counts
// once three boulders of it are topped in one session; beside it technique,
// pulling and finger strength, body tension, and the rock outside.

const DREI = 'Drei verschiedene Boulder dieses Grads in einer Einheit, jeder vom Start bis zum Top.';
const ERSTER = 'Ein Boulder dieses Grads vom Start bis zum Top, beide Hände am letzten Griff.';
const FELS = 'Am Fels, mit Matte und jemandem, der aufpasst. Vom Start bis über die Kante.';

const grad = (id, g, nach, more = {}) => ({
  id, name: `Grad ${g}`, art: 'grundlage', werte: ['kraft', 'beweglichkeit'], nach, schranke: { grad: g, anzahl: 3 }, zusatz: 'Boulder in einer Einheit', text: DREI, ...more,
});
const erster = (id, g, nach, art = 'meilenstein') => ({
  id, name: `Erster ${g}`, art, werte: ['kraft', 'beweglichkeit', 'gelassenheit'], nach, schranke: { grad: g }, zusatz: 'ein Boulder', text: ERSTER,
});
const von10 = (id, name, treffer, zusatz, nach, text, more = {}) => ({
  id, name, art: 'technik', werte: ['beweglichkeit', 'gelassenheit'], nach, schranke: { treffer, von: 10 }, zusatz, text, ...more,
});

export default {
  id: 'bouldern',
  name: 'Bouldern',
  motto: 'Die Füße tragen, die Hände halten nur.',
  wurzeln: ['kraft', 'beweglichkeit', 'gelassenheit'],
  zweige: [
    {
      id: 'ausgleich', name: 'Ausgleich',
      knoten: [
        { teil: 'liegestuetz', nach: [] },
        { teil: 'tiefe-hocke', nach: [] },
        { teil: 'graetsche', nach: ['tiefe-hocke'] },
        { id: 'bo-frosch', name: 'Froschhaltung', art: 'grundlage', werte: ['beweglichkeit'], nach: ['tiefe-hocke'], schranke: { sek: 60 }, zusatz: 'Hüfte an der Wand',
          text: 'Im Stand vor der Wand, die Knie weit nach außen gedreht, die Hüfte so nah an der Wand wie möglich.' },
        { teil: 'aussenrotation', nach: [] },
        von10('bo-hoher-tritt', 'Hoher Tritt', 8, 'Fuß auf Hüfthöhe setzen und aufstehen', ['bo-frosch', 'graetsche'],
          'An der senkrechten Wand einen Tritt auf Hüfthöhe ansteigen und ohne Schwung darauf aufstehen.', { art: 'wipfel', koennen: true }),
      ],
    },
    {
      id: 'spannung', name: 'Körperspannung',
      knoten: [
        { teil: 'brett', nach: [] },
        { teil: 'knieheben-haengend', nach: ['brett', 'haengen'] },
        { teil: 'beinheben-haengend', nach: ['knieheben-haengend'] },
        { teil: 'zehen-zur-stange', nach: ['beinheben-haengend'] },
        { teil: 'hebel-hocke', nach: ['beinheben-haengend', 'klimmzug-5'] },
        { teil: 'fronthebel', nach: ['hebel-hocke', 'zehen-zur-stange'] },
      ],
    },
    {
      id: 'zug', name: 'Zug & Finger',
      knoten: [
        { teil: 'haengen', nach: [] },
        { teil: 'haengen-60', nach: ['haengen'] },
        { teil: 'klimmzug', nach: ['haengen-60'] },
        { teil: 'klimmzug-5', nach: ['klimmzug'] },
        { id: 'bo-blockieren', name: 'Blockieren', art: 'grundlage', werte: ['kraft'], nach: ['klimmzug-5'], schranke: { saetze: 3, sek: 10 }, zusatz: 'je Seite, ein Arm im rechten Winkel',
          text: 'Mit einem Arm im rechten Winkel halten, der andere greift locker mit. Die Schulter bleibt tief.' },
        { id: 'bo-klimmzug-10', name: '10 Klimmzüge', art: 'meilenstein', werte: ['kraft'], nach: ['klimmzug-5'], schranke: { wdh: 10 },
          text: 'Zehn Klimmzüge ohne Absetzen, jeder aus dem gestreckten Hang.' },
        { id: 'bo-leiste', name: 'Leiste 20 mm', art: 'meilenstein', werte: ['kraft'], nach: ['haengen-60', 'bo-g6a'], schranke: { sek: 10 }, zusatz: 'an der 20-mm-Leiste, beide Hände',
          text: 'An einer zwei Zentimeter tiefen Leiste hängen, die Finger halb aufgestellt, die Schultern aktiv.' },
        { id: 'bo-leiste-6', name: 'Leiste 6 × 10 s', art: 'grundlage', werte: ['kraft'], nach: ['bo-leiste'], schranke: { saetze: 6, sek: 10 }, zusatz: 'an der 20-mm-Leiste, 3 min Pause',
          text: 'Sechsmal zehn Sekunden an der Leiste, zwischen den Sätzen drei Minuten Pause.' },
        { id: 'bo-leiste-10', name: 'Leiste + 10 kg', art: 'meilenstein', werte: ['kraft'], nach: ['bo-leiste-6'], schranke: { sek: 7, kg: 10 }, zusatz: 'an der 20-mm-Leiste',
          text: 'Sieben Sekunden an der Leiste mit zehn Kilo Zusatzgewicht.' },
        { id: 'bo-leiste-20', name: 'Leiste + 20 kg', art: 'wipfel', werte: ['kraft'], nach: ['bo-leiste-10'], schranke: { sek: 7, kg: 20 }, zusatz: 'an der 20-mm-Leiste',
          text: 'Sieben Sekunden an der Leiste mit zwanzig Kilo Zusatzgewicht.' },
        { id: 'bo-einarm', name: 'Einarmig hängen', art: 'meilenstein', werte: ['kraft'], nach: ['bo-blockieren', 'bo-klimmzug-10'], schranke: { sek: 10 }, zusatz: 'je Seite, an der Stange',
          text: 'Mit einer Hand an der Stange hängen, die Schulter aktiv, der Körper ruhig.' },
        { id: 'bo-campus', name: 'Campus 1-3-5', art: 'wipfel', werte: ['kraft'], koennen: true, nach: ['bo-einarm', 'bo-leiste-10'], schranke: { treffer: 3, von: 5 },
          text: 'Am Campusboard ohne Füße von der ersten zur dritten zur fünften Leiste ziehen.' },
      ],
    },
    {
      id: 'grade', name: 'Grade',
      knoten: [
        grad('bo-g3', '3', []),
        grad('bo-g4', '4', ['bo-g3', 'bo-abspringen']),
        grad('bo-g5a', '5A', ['bo-g4']),
        grad('bo-g5b', '5B', ['bo-g5a', 'bo-leise']),
        grad('bo-g5c', '5C', ['bo-g5b']),
        erster('bo-6a-1', '6A', ['bo-g5c']),
        grad('bo-g6a', '6A', ['bo-6a-1', 'bo-eindrehen']),
        grad('bo-g6ap', '6A+', ['bo-g6a']),
        grad('bo-g6b', '6B', ['bo-g6ap', 'klimmzug']),
        grad('bo-g6bp', '6B+', ['bo-g6b']),
        grad('bo-g6c', '6C', ['bo-g6bp', 'klimmzug-5']),
        grad('bo-g6cp', '6C+', ['bo-g6c']),
        erster('bo-7a-1', '7A', ['bo-g6cp', 'bo-leiste']),
        grad('bo-g7a', '7A', ['bo-7a-1']),
        erster('bo-7b-1', '7B', ['bo-g7a', 'bo-leiste-6']),
        erster('bo-7c-1', '7C', ['bo-7b-1', 'bo-leiste-10']),
        erster('bo-8a-1', '8A', ['bo-7c-1'], 'wipfel'),
      ],
    },
    {
      id: 'technik', name: 'Technik',
      knoten: [
        { id: 'bo-abspringen', name: 'Abspringen', art: 'technik', werte: ['beweglichkeit', 'gelassenheit'], nach: [], schranke: { treffer: 10, von: 10 }, zusatz: 'aus 1,5 m Höhe',
          text: 'Mit beiden Füßen landen, in die Knie gehen und nach hinten abrollen. Die Arme stützen nicht ab.' },
        { id: 'bo-abklettern', name: 'Abklettern', art: 'technik', werte: ['beweglichkeit', 'gelassenheit'], nach: ['bo-g3'], schranke: { anzahl: 5 }, zusatz: 'Boulder vom Top bis zum Start',
          text: 'Fünf Boulder in einer Einheit nach dem Top wieder ganz hinunterklettern.' },
        { id: 'bo-leise', name: 'Leise Füße', art: 'technik', werte: ['beweglichkeit', 'gelassenheit'], nach: ['bo-g4'], schranke: { wdh: 20 }, zusatz: 'Züge am Stück, jeder Tritt beim ersten Mal',
          text: 'Zwanzig Züge queren: Jeder Fuß wird einmal gesetzt, lautlos und ohne nachzurutschen.' },
        von10('bo-eindrehen', 'Eindrehen', 8, 'Züge mit eingedrehter Hüfte', ['bo-leise', 'bo-g5a'],
          'Am Überhang dreht die Hüfte seitlich zur Wand, der Arm bleibt lang, die Beine schieben.'),
        { id: 'bo-platte', name: 'Platte 5B', art: 'technik', werte: ['beweglichkeit', 'gelassenheit'], nach: ['bo-leise', 'bo-g5a'], schranke: { grad: '5B', anzahl: 3 }, zusatz: 'Plattenboulder',
          text: 'Auf der geneigten Wand stehen die Füße auf Reibung, das Gewicht über den Zehen, die Hände balancieren nur.' },
        { id: 'bo-ueberhang', name: 'Überhang 5C', art: 'technik', werte: ['kraft', 'beweglichkeit'], nach: ['bo-eindrehen', 'bo-g5b'], schranke: { grad: '5C', anzahl: 3 }, zusatz: 'Boulder im Überhang',
          text: 'Im Überhang bleiben die Arme lang und die Füße an der Wand, die Hüfte nah am Fels.' },
        von10('bo-heel', 'Heel Hook', 5, 'Züge, bei denen die Ferse zieht', ['bo-g5c', 'bo-frosch'],
          'Die Ferse liegt auf einem Griff oder einer Kante und zieht den Körper heran.'),
        von10('bo-toe', 'Toe Hook', 5, 'Züge, bei denen der Spann hält', ['bo-heel'],
          'Der Fußrücken hakt hinter einer Kante und hält die Hüfte an der Wand.'),
        von10('bo-mantle', 'Mantle', 5, 'über die Kante aufstützen', ['bo-g5b', 'liegestuetz'],
          'Vom Zug in den Stütz: Die Hand dreht ein, der Körper schiebt sich über die Kante, ein Fuß kommt hoch daneben.'),
        von10('bo-dynamo', 'Dynamo', 5, 'beide Hände lösen sich', ['bo-g6a', 'bo-abspringen'],
          'Aus den Beinen abspringen und den Zielgriff im toten Punkt fassen.'),
        { id: 'bo-dach', name: 'Dach 6B', art: 'meilenstein', werte: ['kraft', 'beweglichkeit'], koennen: true, nach: ['bo-ueberhang', 'bo-toe', 'zehen-zur-stange'], schranke: { grad: '6B' }, zusatz: 'ein Boulder im Dach',
          text: 'Ein Boulder, der waagerecht unter einem Dach verläuft, bis über die Kante.' },
        { id: 'bo-flash-5c', name: 'Flash 5C', art: 'meilenstein', werte: ['gelassenheit', 'beweglichkeit'], koennen: true, nach: ['bo-g5c', 'bo-abklettern'], schranke: { grad: '5C' }, zusatz: 'im ersten Versuch',
          text: 'Einen unbekannten Boulder ansehen, die Züge planen und im ersten Versuch toppen.' },
        { id: 'bo-flash-6b', name: 'Flash 6B', art: 'meilenstein', werte: ['gelassenheit', 'beweglichkeit'], koennen: true, nach: ['bo-flash-5c', 'bo-g6b'], schranke: { grad: '6B' }, zusatz: 'im ersten Versuch',
          text: 'Einen unbekannten Boulder im Grad 6B im ersten Versuch toppen.' },
        { id: 'bo-flash-7a', name: 'Flash 7A', art: 'wipfel', werte: ['gelassenheit', 'beweglichkeit', 'kraft'], koennen: true, nach: ['bo-flash-6b', 'bo-g7a'], schranke: { grad: '7A' }, zusatz: 'im ersten Versuch',
          text: 'Einen unbekannten Boulder im Grad 7A im ersten Versuch toppen.' },
      ],
    },
    {
      id: 'fels', name: 'Fels',
      knoten: [
        { id: 'bo-fels-4', name: 'Fels 4', art: 'grundlage', werte: ['kraft', 'gelassenheit'], mal: 1, nach: ['bo-g5a', 'bo-abspringen', 'bo-mantle'], schranke: { grad: '4', anzahl: 3 }, zusatz: 'Boulder am Fels', text: FELS },
        { id: 'bo-fels-5c', name: 'Fels 5C', art: 'grundlage', werte: ['kraft', 'gelassenheit'], mal: 1, nach: ['bo-fels-4', 'bo-g6a'], schranke: { grad: '5C' }, zusatz: 'ein Boulder am Fels', text: FELS },
        { id: 'bo-fels-6a', name: 'Fels 6A', art: 'meilenstein', werte: ['kraft', 'gelassenheit'], nach: ['bo-fels-5c', 'bo-g6b'], schranke: { grad: '6A' }, zusatz: 'ein Boulder am Fels', text: FELS },
        { id: 'bo-fels-6c', name: 'Fels 6C', art: 'meilenstein', werte: ['kraft', 'gelassenheit'], nach: ['bo-fels-6a', 'bo-7a-1'], schranke: { grad: '6C' }, zusatz: 'ein Boulder am Fels', text: FELS },
        { id: 'bo-fels-7a', name: 'Fels 7A', art: 'meilenstein', werte: ['kraft', 'gelassenheit'], nach: ['bo-fels-6c', 'bo-7b-1'], schranke: { grad: '7A' }, zusatz: 'ein Boulder am Fels', text: FELS },
        { id: 'bo-fels-7c', name: 'Fels 7C', art: 'meilenstein', werte: ['kraft', 'gelassenheit'], nach: ['bo-fels-7a', 'bo-7c-1'], schranke: { grad: '7C' }, zusatz: 'ein Boulder am Fels', text: FELS },
        { id: 'bo-fels-8a', name: 'Fels 8A', art: 'wipfel', werte: ['kraft', 'gelassenheit'], nach: ['bo-fels-7c'], schranke: { grad: '8A' }, zusatz: 'ein Boulder am Fels', text: FELS },
      ],
    },
  ],
};
