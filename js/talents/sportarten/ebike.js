// Talentbaum: E-Bike, laid out for a woman. The motor helps; what counts
// here is what the rider does: how far and how high, how much of it with
// little or no help, how well she handles the bike, and how rough the
// ground may be (the Singletrail-Skala, S0 to S5).

const TAG = 'An einem Tag gefahren, Pausen gehören dazu.';
const ANSTIEG = 'Alle Anstiege eines Tages zusammengezählt.';
const ECO = 'Die ganze Strecke in der kleinsten Unterstützungsstufe.';
const OHNE = 'Mit ausgeschalteter Unterstützung, das volle Gewicht des Rads aus eigener Kraft.';

const strecke = (id, name, km, nach, more = {}) => ({
  id, name, art: 'grundlage', werte: ['ausdauer'], nach, schranke: { km }, zusatz: 'an einem Tag', text: TAG, ...more,
});
const hoehe = (id, name, hm, nach, more = {}) => ({
  id, name, art: 'grundlage', werte: ['ausdauer', 'kraft'], mal: 1, nach, schranke: { hm }, zusatz: 'an einem Tag', text: ANSTIEG, ...more,
});
const technik = (id, name, treffer, von, zusatz, nach, text, more = {}) => ({
  id, name, art: 'technik', werte: ['beweglichkeit', 'gelassenheit'], nach, schranke: { treffer, von }, zusatz, text, ...more,
});

export default {
  id: 'ebike',
  name: 'E-Bike',
  motto: 'Der Motor hilft, die Beine zählen.',
  wurzeln: ['ausdauer', 'beweglichkeit'],
  zweige: [
    {
      id: 'technik', name: 'Fahrtechnik',
      knoten: [
        technik('eb-bremsen', 'Vollbremsung', 8, 10, 'aus 25 km/h, Hinterrad am Boden', [],
          'Beide Bremsen, das Gewicht nach hinten und unten. Das Rad steht nach wenigen Metern, ohne auszubrechen.'),
        { id: 'eb-langsam', name: 'Schritttempo', art: 'technik', werte: ['beweglichkeit', 'gelassenheit'], nach: [], schranke: { sek: 20 }, zusatz: 'für 10 m geradeaus, kein Fuß am Boden',
          text: 'So langsam wie möglich in einer geraden Spur fahren. Für zehn Meter vergehen mindestens zwanzig Sekunden.' },
        { id: 'eb-einhand', name: 'Einhändig', art: 'technik', werte: ['beweglichkeit'], nach: [], schranke: { m: 100 }, zusatz: 'je Hand, in gerader Spur',
          text: 'Hundert Meter mit einer Hand am Lenker, die andere zeigt die Richtung an. Die Spur bleibt gerade.' },
        technik('eb-slalom', 'Slalom', 5, 5, 'Durchgänge durch 10 Hütchen, 2 m Abstand', ['eb-langsam'],
          'Zehn Hütchen in einer Reihe, zwei Meter auseinander. Kein Hütchen fällt, kein Fuß am Boden.'),
        technik('eb-kehre-3', 'Kehre auf 3 m', 8, 10, 'Wenden in einer 3 m breiten Gasse', ['eb-langsam'],
          'In einer drei Meter breiten Gasse wenden, ohne die Ränder zu berühren und ohne Fuß am Boden. In beide Richtungen.'),
        { id: 'eb-stehen-10', name: 'Stehversuch 10 s', art: 'technik', werte: ['beweglichkeit', 'gelassenheit'], nach: ['eb-langsam'], schranke: { sek: 10 }, zusatz: 'ohne Fuß am Boden',
          text: 'Auf der Stelle balancieren: stehend, Pedale waagerecht, der Lenker leicht eingeschlagen.' },
        technik('eb-bordstein', 'Bordstein hoch', 8, 10, 'eine 10 cm hohe Kante', ['eb-bremsen'],
          'Das Vorderrad kurz anheben, das Gewicht nach vorn, das Hinterrad rollt nach. Kein Schlag ins Rad.'),
        technik('eb-stufe', 'Stufe hinab', 8, 10, 'eine 30 cm hohe Stufe', ['eb-bordstein'],
          'Stehend, die Arme lang, das Gewicht hinten: Das Rad rollt die Stufe hinab, beide Räder landen kontrolliert.'),
        technik('eb-kehre-2', 'Kehre auf 2 m', 8, 10, 'Wenden in einer 2 m breiten Gasse', ['eb-kehre-3', 'eb-stehen-10'],
          'Wenden auf zwei Metern Breite, ohne Fuß am Boden. In beide Richtungen.', { art: 'meilenstein', koennen: true }),
        { id: 'eb-stehen-30', name: 'Stehversuch 30 s', art: 'meilenstein', werte: ['beweglichkeit', 'gelassenheit'], koennen: true, nach: ['eb-stehen-10'], schranke: { sek: 30 }, zusatz: 'ohne Fuß am Boden',
          text: 'Eine halbe Minute auf der Stelle balancieren.' },
        technik('eb-hinterrad', 'Hinterrad versetzen', 5, 10, 'um mindestens 45 Grad', ['eb-kehre-2', 'eb-stehen-30', 'eb-stufe'],
          'Auf dem Vorderrad das Hinterrad anheben und zur Seite setzen, um eine enge Kehre zu fahren.', { art: 'meilenstein', koennen: true }),
      ],
    },
    {
      id: 'gelaende', name: 'Gelände',
      knoten: [
        { id: 'eb-schotter', name: 'Schotter 20 km', art: 'grundlage', werte: ['ausdauer', 'beweglichkeit'], nach: ['eb-15', 'eb-bremsen'], schranke: { km: 20 }, zusatz: 'auf Schotter und Waldwegen',
          text: 'Zwanzig Kilometer abseits von Asphalt, auch bergab mit beiden Bremsen dosiert.' },
        { id: 'eb-s0', name: 'Trail S0', art: 'technik', werte: ['beweglichkeit', 'gelassenheit'], mal: 1, nach: ['eb-schotter', 'eb-slalom'], schranke: { grad: 'S0', anzahl: 3 }, zusatz: 'Abfahrten',
          text: 'Schmale Pfade mit festem Boden, ohne Stufen und enge Kurven.' },
        { id: 'eb-rampe', name: 'Steile Rampe', art: 'technik', werte: ['kraft', 'beweglichkeit'], nach: ['eb-schotter', 'eb-stehen-10'], schranke: { m: 100 }, zusatz: 'bergauf bei 20 % Steigung, ohne abzusteigen',
          text: 'Im Sitzen weit vorn, die Ellbogen tief: Das Vorderrad bleibt am Boden, das Hinterrad dreht nicht durch.' },
        { id: 'eb-s1', name: 'Trail S1', art: 'meilenstein', werte: ['beweglichkeit', 'gelassenheit'], koennen: true, nach: ['eb-s0', 'eb-bordstein'], schranke: { grad: 'S1', anzahl: 3 }, zusatz: 'Abfahrten',
          text: 'Kleine Wurzeln und Steine, flache Stufen, weite Kurven. Gefahren wird im Stehen.' },
        technik('eb-spitzkehre', 'Spitzkehre bergab', 5, 10, 'ohne Fuß am Boden', ['eb-s1', 'eb-kehre-3'],
          'Weit außen anfahren, der Blick durch die Kurve, die Hinterradbremse dosiert.'),
        { id: 'eb-s2', name: 'Trail S2', art: 'meilenstein', werte: ['beweglichkeit', 'gelassenheit', 'kraft'], koennen: true, nach: ['eb-s1', 'eb-stufe', 'eb-spitzkehre'], schranke: { grad: 'S2', anzahl: 3 }, zusatz: 'Abfahrten',
          text: 'Größere Wurzeln und Steine, Stufen und Treppen, enge Kurven, bis siebzig Prozent Gefälle.' },
        { id: 'eb-s3', name: 'Trail S3', art: 'wipfel', werte: ['beweglichkeit', 'gelassenheit', 'kraft'], koennen: true, nach: ['eb-s2', 'eb-hinterrad'], schranke: { grad: 'S3' }, zusatz: 'eine Abfahrt',
          text: 'Verblockte Pfade mit hohen Stufen, Spitzkehren und rutschigem Untergrund.' },
      ],
    },
    {
      id: 'strecke', name: 'Strecke',
      knoten: [
        strecke('eb-15', '15 km', 15, []),
        strecke('eb-30', '30 km', 30, ['eb-15']),
        strecke('eb-50', '50 km', 50, ['eb-30'], { art: 'meilenstein' }),
        strecke('eb-75', '75 km', 75, ['eb-50'], { mal: 1 }),
        strecke('eb-100', '100 km', 100, ['eb-75'], { art: 'meilenstein' }),
        strecke('eb-150', '150 km', 150, ['eb-100', 'eb-eco-60'], { art: 'meilenstein' }),
        strecke('eb-200', '200 km', 200, ['eb-150'], { art: 'wipfel', werte: ['ausdauer', 'gelassenheit'] }),
      ],
    },
    {
      id: 'hoehe', name: 'Höhe',
      knoten: [
        hoehe('eb-hm-300', '300 Hm', 300, ['eb-15'], { mal: 3 }),
        hoehe('eb-hm-600', '600 Hm', 600, ['eb-hm-300', 'eb-30']),
        hoehe('eb-hm-1000', '1000 Hm', 1000, ['eb-hm-600'], { art: 'meilenstein' }),
        hoehe('eb-hm-1500', '1500 Hm', 1500, ['eb-hm-1000', 'eb-50']),
        hoehe('eb-hm-2000', '2000 Hm', 2000, ['eb-hm-1500'], { art: 'meilenstein' }),
        hoehe('eb-hm-3000', '3000 Hm', 3000, ['eb-hm-2000', 'eb-eco-1000'], { art: 'wipfel' }),
      ],
    },
    {
      id: 'kraft', name: 'Eigene Kraft',
      knoten: [
        { id: 'eb-tritt-30', name: 'Trittfrequenz 80', art: 'technik', werte: ['ausdauer'], nach: ['eb-15'], schranke: { min: 30 }, zusatz: 'mit mindestens 80 Umdrehungen je Minute',
          text: 'Leichter Gang, schnelle Beine: Die Kurbel dreht gleichmäßig, die Hüfte sitzt ruhig im Sattel.' },
        { id: 'eb-tritt-60', name: '60 min mit 80', art: 'grundlage', werte: ['ausdauer'], nach: ['eb-tritt-30'], schranke: { min: 60 }, zusatz: 'mit mindestens 80 Umdrehungen je Minute',
          text: 'Eine Stunde mit hoher Trittfrequenz, auch bergauf.' },
        { id: 'eb-eco-20', name: '20 km in Eco', art: 'grundlage', werte: ['ausdauer', 'kraft'], nach: ['eb-30'], schranke: { km: 20 }, zusatz: 'in der kleinsten Stufe', text: ECO },
        { id: 'eb-eco-40', name: '40 km in Eco', art: 'grundlage', werte: ['ausdauer', 'kraft'], nach: ['eb-eco-20', 'eb-50'], schranke: { km: 40 }, zusatz: 'in der kleinsten Stufe', text: ECO },
        { id: 'eb-eco-60', name: '60 km in Eco', art: 'meilenstein', werte: ['ausdauer', 'kraft'], mal: 3, nach: ['eb-eco-40', 'eb-75'], schranke: { km: 60 }, zusatz: 'in der kleinsten Stufe', text: ECO },
        { id: 'eb-eco-1000', name: '1000 Hm in Eco', art: 'meilenstein', werte: ['ausdauer', 'kraft'], nach: ['eb-eco-40', 'eb-hm-1000'], schranke: { hm: 1000 }, zusatz: 'in der kleinsten Stufe', text: ECO },
        { id: 'eb-ohne-5', name: '5 km ohne Motor', art: 'grundlage', werte: ['kraft', 'ausdauer'], nach: ['eb-eco-20'], schranke: { km: 5 }, zusatz: 'ohne Unterstützung', text: OHNE },
        { id: 'eb-ohne-15', name: '15 km ohne Motor', art: 'grundlage', werte: ['kraft', 'ausdauer'], nach: ['eb-ohne-5', 'eb-tritt-30'], schranke: { km: 15 }, zusatz: 'ohne Unterstützung', text: OHNE },
        { id: 'eb-ohne-30', name: '30 km ohne Motor', art: 'meilenstein', werte: ['kraft', 'ausdauer'], mal: 3, nach: ['eb-ohne-15', 'eb-eco-40'], schranke: { km: 30 }, zusatz: 'ohne Unterstützung', text: OHNE },
        { id: 'eb-schnitt-20', name: '20 km in 48:00', art: 'meilenstein', werte: ['ausdauer', 'kraft'], nach: ['eb-ohne-15', 'eb-tritt-60'], schranke: { km: 20, zeit: 2880 },
          text: 'Im Schnitt über 25 km/h: Oberhalb davon hilft der Motor nicht mehr, das Tempo kommt aus den Beinen.' },
        { id: 'eb-schnitt-40', name: '40 km in 1:30', art: 'wipfel', werte: ['ausdauer', 'kraft'], nach: ['eb-schnitt-20', 'eb-ohne-30'], schranke: { km: 40, zeit: 5400 },
          text: 'Vierzig Kilometer mit einem Schnitt von fast 27 km/h, aus eigener Kraft oberhalb der Motorgrenze.' },
      ],
    },
    {
      id: 'reise', name: 'Mehrere Tage',
      knoten: [
        { id: 'eb-2tage', name: 'Zwei Tage', art: 'grundlage', werte: ['ausdauer'], mal: 1, nach: ['eb-50'], schranke: { tage: 2, km: 100 },
          text: 'Zwei Tage hintereinander im Sattel, mit einer Nacht unterwegs und dem Gepäck am Rad.' },
        { id: 'eb-3tage', name: 'Drei Tage', art: 'meilenstein', werte: ['ausdauer'], nach: ['eb-2tage', 'eb-75'], schranke: { tage: 3, km: 180 },
          text: 'Drei Tage hintereinander, im Schnitt sechzig Kilometer am Tag.' },
        { id: 'eb-woche', name: 'Radreise 7 Tage', art: 'meilenstein', werte: ['ausdauer', 'gelassenheit'], nach: ['eb-3tage', 'eb-hm-1000'], schranke: { tage: 7, km: 400 },
          text: 'Eine Woche unterwegs, vierhundert Kilometer mit Gepäck.' },
        { id: 'eb-alpen', name: 'Alpenüberquerung', art: 'wipfel', werte: ['ausdauer', 'kraft', 'gelassenheit'], nach: ['eb-woche', 'eb-hm-2000', 'eb-s1'], schranke: { tage: 6, km: 350, hm: 8000 },
          text: 'Mit dem Rad über den Alpenhauptkamm, auf Schotter und Pfaden von Tal zu Tal.' },
        { id: 'eb-1000', name: 'Radreise 1000 km', art: 'wipfel', werte: ['ausdauer', 'gelassenheit'], nach: ['eb-woche', 'eb-100'], schranke: { tage: 14, km: 1000 },
          text: 'Tausend Kilometer in zwei Wochen, mit allem Gepäck am Rad.' },
      ],
    },
  ],
};
