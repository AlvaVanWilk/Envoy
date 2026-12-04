// E-Bike, on roads and paths. Five columns from left to right: riding
// technique, the distance, the climbs, one's own legs. Every Etappe can be
// ridden on purpose: a distance, a climb, a round of one's own.
const km = (n, zusatz = '') => ['', { km: n }, zusatz];
const von = (name, treffer, n, zusatz) => [name, { treffer, von: n }, zusatz];
export default {
  id: 'ebike',
  name: 'E-Bike',
  lehre: 'Weiter, als die Beine allein tragen.',
  werte: ['ausdauer', 'beweglichkeit'],
  // the first shoot: lower than anything else, the tree grows out of it
  trieb: { id: 'eb-trieb', name: 'Aufsteigen', zeichen: 'rad', wert: 'ausdauer',
    text: 'Luft, Bremsen und Akku ansehen, Helm auf, eine kleine Runde drehen.',
    raenge: [['', { min: 10 }, 'fahren']] },
  stufen: [
    // Grundstufe
    {
      talente: [
        { id: 'eb-sicher', name: 'Sicher fahren', zeichen: 'rad', wert: 'beweglichkeit', platz: [0, 0],
          text: 'Das Rad ist schwer und schnell. Bremsen und Gleichgewicht kommen zuerst.',
          raenge: [von('Vollbremsung', 5, 5, 'aus 20 km/h, ohne zu rutschen'), ['Schritttempo', { m: 20 }, 'ohne abzusteigen']] },
        { id: 'eb-kurven', name: 'Kurven', zeichen: 'kurve', wert: 'beweglichkeit', platz: [0, 1], nach: ['eb-sicher@1'],
          text: 'Vor der Kurve bremsen, in der Kurve rollen, das äußere Pedal unten.',
          raenge: [['Slalom', { wdh: 10 }, 'Hütchen ohne Fehler'], von('Enge Kehre', 5, 5, 'auf 3 m Breite')] },
        { id: 'eb-tour', name: 'Tagestour', zeichen: 'strecke', wert: 'ausdauer', gross: true, platz: [2, 0],
          text: 'An einem Tag gefahren, die Pausen zählen mit.',
          raenge: [km(20), km(30), km(40)] },
        { id: 'eb-hoehe', name: 'Höhenmeter', zeichen: 'wandern', wert: 'ausdauer', platz: [3, 0],
          text: 'Alles, was an einem Tag bergauf gefahren wird.',
          raenge: [['', { hm: 200 }], ['', { hm: 400 }]] },
        { id: 'eb-eco', name: 'Eigene Kraft', zeichen: 'herz', wert: 'ausdauer', gross: true, platz: [4, 0],
          text: 'Weniger Motor, mehr Beine.',
          raenge: [km(10, 'in der kleinsten Stufe'), km(20, 'in der kleinsten Stufe')] },
        { id: 'eb-akku', name: 'Akku einteilen', zeichen: 'blitz', wert: 'gelassenheit', platz: [4, 1], nach: ['eb-eco@1'],
          text: 'Mit der Unterstützung haushalten, damit sie bis nach Hause reicht.',
          raenge: [km(40, 'mit einer halben Ladung')] },
      ],
      pruefung: { id: 'eb-p1', name: 'Fünfzig Kilometer', titel: 'auf zwei Rädern', zeichen: 'zahl-50', wert: 'ausdauer',
        text: 'Ein Ausflug, der den Tag füllt: hin, Pause, zurück.',
        raenge: [km(50, 'an einem Tag')] },
    },
    // Aufbaustufe
    {
      talente: [
        { id: 'eb-schotter', name: 'Schotter & Waldweg', zeichen: 'fels', wert: 'beweglichkeit', platz: [0, 0],
          text: 'Locker im Sattel, die Arme weich, der Blick ein Stück voraus.',
          raenge: [['', { grad: 'S0' }, ', ein Weg mit Wurzeln und Schotter'], km(20, 'auf Feld- und Waldwegen')] },
        { id: 'eb-tour2', name: 'Weite Tour', zeichen: 'weg', wert: 'ausdauer', gross: true, platz: [1.5, 0],
          text: 'Weiter, als man sich am Anfang zugetraut hätte.',
          raenge: [km(70, 'an einem Tag'), km(90, 'an einem Tag')] },
        { id: 'eb-anstieg', name: 'Anstiege', zeichen: 'wandern', wert: 'ausdauer', platz: [3, 0],
          text: 'Höhenmeter an einem Tag, die Unterstützung so klein wie möglich.',
          raenge: [['', { hm: 600 }], ['', { hm: 1000 }]] },
        { id: 'eb-hausrunde', name: 'Hausrunde', zeichen: 'dreh', wert: 'ausdauer', platz: [4, 0],
          text: 'Eine feste Runde ab der eigenen Tür, gut 20 km. Sie zeigt, was die Beine dazugelernt haben.',
          raenge: [km(20, 'als feste Runde gewählt und gefahren'), km(20, 'eine Unterstützungsstufe weniger'), km(20, 'ganz in der kleinsten Stufe')] },
        { id: 'eb-tritt', name: 'Tritt­frequenz', zeichen: 'tempo', wert: 'ausdauer', platz: [4, 1], nach: ['eb-hausrunde@1'],
          text: 'Ein leichter Gang und schnelle Beine statt schwerer Tritte.',
          raenge: [['', { min: 15 }, 'mit 80 Umdrehungen in der Minute'], ['', { min: 30 }, 'mit 85 Umdrehungen in der Minute']] },
      ],
      pruefung: { id: 'eb-p2', name: 'Hundert Kilometer', titel: 'der hundert Kilometer', zeichen: 'zahl-100', wert: 'ausdauer',
        text: 'Hundert Kilometer an einem Tag, mit einer Ladung oder einer Pause zum Laden.',
        raenge: [km(100, 'an einem Tag')] },
    },
    // Leistungsstufe
    {
      talente: [
        { id: 'eb-tage', name: 'Mehrere Tage', zeichen: 'zelt', wert: 'ausdauer', platz: [0.5, 0],
          text: 'Mit Gepäck von Ort zu Ort.',
          raenge: [['', { tage: 2, km: 60 }], ['', { tage: 4, km: 60 }]] },
        { id: 'eb-reise', name: 'Eine Woche', zeichen: 'berge', wert: 'ausdauer', meister: true, platz: [0.5, 1], nach: ['eb-tage@2'],
          text: 'Eine Woche unterwegs, jeden Tag weiter, jeden Abend woanders.',
          raenge: [['', { tage: 7, km: 60 }]] },
        { id: 'eb-pass', name: 'Passfahrt', zeichen: 'gipfel', wert: 'ausdauer', meister: true, platz: [2.5, 0],
          text: 'Ein langer Anstieg ohne Unterbrechung.',
          raenge: [['', { hm: 800 }, 'an einem Anstieg'], ['', { hm: 1200 }, 'an einem Anstieg']] },
        { id: 'eb-ohne', name: 'Ohne Motor', zeichen: 'kraft', wert: 'ausdauer', meister: true, platz: [4, 0],
          text: 'Das schwere Rad aus eigener Kraft, über eine ganze Tour.',
          raenge: [km(20, 'ohne Motor, die Hausrunde'), km(50, 'ohne Motor'), ['', { km: 50, hm: 500 }, 'ohne Motor']] },
      ],
    },
  ],
};
