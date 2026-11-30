// Talentbaum: Wandern, laid out for a woman. Distance, height, pace, load,
// several days in a row and how hard the way is (the scale of the Swiss
// Alpine Club, T1 to T6). From half an hour of walking to a hundred
// kilometres in a day and the crossing of the Alps.

const TAG = 'An einem Tag gegangen, Pausen gehören dazu.';
const AUFSTIEG = 'Alle Anstiege eines Tages zusammengezählt.';

const strecke = (id, name, km, nach, more = {}) => ({
  id, name, art: 'grundlage', werte: ['ausdauer'], nach, schranke: { km }, zusatz: 'an einem Tag', text: TAG, ...more,
});
const hoehe = (id, name, hm, nach, more = {}) => ({
  id, name, art: 'grundlage', werte: ['ausdauer', 'kraft'], nach, schranke: { hm }, zusatz: 'im Aufstieg an einem Tag', text: AUFSTIEG, ...more,
});

export default {
  id: 'wandern',
  name: 'Wandern',
  motto: 'Schritt für Schritt wird der Weg länger und höher.',
  wurzeln: ['ausdauer', 'kraft'],
  zweige: [
    {
      id: 'kraft', name: 'Kraft fürs Gehen',
      knoten: [
        { teil: 'kniebeuge', nach: [] },
        { teil: 'ausfallschritt', nach: [] },
        { teil: 'einbeinstand', nach: [] },
        { teil: 'wadenheben-einbeinig', nach: [] },
        { id: 'wan-aufsteiger', name: 'Aufsteiger', art: 'grundlage', werte: ['kraft'], nach: ['kniebeuge', 'ausfallschritt'], schranke: { saetze: 3, wdh: 15 }, zusatz: 'je Seite',
          text: 'Auf eine kniehohe Stufe steigen und langsam wieder absenken, ohne sich mit dem unteren Bein abzudrücken.' },
        { id: 'wan-aufsteiger-8', name: 'Aufsteiger mit 8 kg', art: 'meilenstein', werte: ['kraft'], mal: 3, nach: ['wan-aufsteiger', 'einbeinstand'], schranke: { saetze: 3, wdh: 15, kg: 8 }, zusatz: 'je Seite',
          text: 'Aufsteiger auf die kniehohe Stufe mit acht Kilo im Rucksack.' },
      ],
    },
    {
      id: 'strecke', name: 'Strecke',
      knoten: [
        { teil: 'gehen-30min', nach: [] },
        strecke('wan-5', '5 km', 5, ['gehen-30min']),
        strecke('wan-8', '8 km', 8, ['wan-5']),
        strecke('wan-12', '12 km', 12, ['wan-8']),
        strecke('wan-16', '16 km', 16, ['wan-12'], { mal: 1 }),
        strecke('wan-20', '20 km', 20, ['wan-16'], { art: 'meilenstein' }),
        strecke('wan-25', '25 km', 25, ['wan-20'], { mal: 1 }),
        strecke('wan-30', '30 km', 30, ['wan-25'], { art: 'meilenstein' }),
        strecke('wan-40', '40 km', 40, ['wan-30'], { mal: 1 }),
        strecke('wan-50', '50 km', 50, ['wan-40'], { art: 'meilenstein', werte: ['ausdauer', 'gelassenheit'] }),
        strecke('wan-75', '75 km', 75, ['wan-50'], { art: 'meilenstein', werte: ['ausdauer', 'gelassenheit'], zusatz: 'in einem Marsch', text: 'In einem Marsch gegangen, auch durch die Nacht.' }),
        { id: 'wan-100', name: '100 km in 24 h', art: 'wipfel', werte: ['ausdauer', 'gelassenheit'], nach: ['wan-75'], schranke: { km: 100, zeit: 86400 },
          text: 'Hundert Kilometer zu Fuß in vierundzwanzig Stunden.' },
      ],
    },
    {
      id: 'tempo', name: 'Tempo',
      knoten: [
        { id: 'wan-5-60', name: '5 km in 60:00', art: 'grundlage', werte: ['ausdauer'], nach: ['wan-5'], schranke: { km: 5, zeit: 3600 },
          text: 'Fünf Kilometer auf ebenem Weg in einer Stunde, gegangen, nicht gelaufen.' },
        { id: 'wan-5-55', name: '5 km in 55:00', art: 'grundlage', werte: ['ausdauer'], nach: ['wan-5-60'], schranke: { km: 5, zeit: 3300 },
          text: 'Fünf Kilometer auf ebenem Weg in fünfundfünfzig Minuten, gegangen.' },
        { id: 'wan-5-50', name: '5 km in 50:00', art: 'meilenstein', werte: ['ausdauer'], mal: 3, nach: ['wan-5-55'], schranke: { km: 5, zeit: 3000 },
          text: 'Sechs Kilometer in der Stunde über fünf Kilometer: zügiges, sportliches Gehen.' },
        { id: 'wan-10-110', name: '10 km in 1:50', art: 'meilenstein', werte: ['ausdauer'], nach: ['wan-5-50', 'wan-12'], schranke: { km: 10, zeit: 6600 },
          text: 'Zehn Kilometer gegangen in einer Stunde und fünfzig Minuten.' },
        { id: 'wan-300h', name: '300 Hm in 1 h', art: 'grundlage', werte: ['ausdauer', 'kraft'], nach: ['wan-hm-400'], schranke: { hm: 300, zeit: 3600 },
          text: 'Dreihundert Höhenmeter Aufstieg in einer Stunde, ohne Pause.' },
        { id: 'wan-400h', name: '400 Hm in 1 h', art: 'meilenstein', werte: ['ausdauer', 'kraft'], mal: 3, nach: ['wan-300h', 'wan-aufsteiger'], schranke: { hm: 400, zeit: 3600 },
          text: 'Vierhundert Höhenmeter Aufstieg in einer Stunde, ohne Pause.' },
        { id: 'wan-500h', name: '500 Hm in 1 h', art: 'meilenstein', werte: ['ausdauer', 'kraft'], nach: ['wan-400h', 'wan-hm-1000'], schranke: { hm: 500, zeit: 3600 },
          text: 'Fünfhundert Höhenmeter Aufstieg in einer Stunde.' },
        { id: 'wan-600h', name: '600 Hm in 1 h', art: 'wipfel', werte: ['ausdauer', 'kraft'], nach: ['wan-500h', 'wan-aufsteiger-8'], schranke: { hm: 600, zeit: 3600 },
          text: 'Sechshundert Höhenmeter Aufstieg in einer Stunde.' },
      ],
    },
    {
      id: 'hoehe', name: 'Höhe',
      knoten: [
        hoehe('wan-hm-200', '200 Hm', 200, ['wan-5']),
        hoehe('wan-hm-400', '400 Hm', 400, ['wan-hm-200']),
        hoehe('wan-hm-600', '600 Hm', 600, ['wan-hm-400', 'wan-12'], { mal: 1 }),
        hoehe('wan-hm-800', '800 Hm', 800, ['wan-hm-600'], { mal: 1 }),
        hoehe('wan-hm-1000', '1000 Hm', 1000, ['wan-hm-800', 'wan-16'], { art: 'meilenstein' }),
        hoehe('wan-hm-1300', '1300 Hm', 1300, ['wan-hm-1000'], { mal: 1 }),
        hoehe('wan-hm-1600', '1600 Hm', 1600, ['wan-hm-1300', 'wan-20'], { art: 'meilenstein' }),
        hoehe('wan-hm-2000', '2000 Hm', 2000, ['wan-hm-1600', 'wan-400h'], { art: 'wipfel' }),
      ],
    },
    {
      id: 'schwierigkeit', name: 'Schwierigkeit',
      knoten: [
        { id: 'wan-t1', name: 'Wanderweg T1', art: 'grundlage', werte: ['ausdauer'], mal: 1, nach: ['wan-5'], schranke: { grad: 'T1', anzahl: 3 }, zusatz: 'Touren',
          text: 'Gut gebahnte Wege, flach oder leicht geneigt.' },
        { id: 'wan-t2', name: 'Bergwanderweg T2', art: 'grundlage', werte: ['ausdauer', 'beweglichkeit'], mal: 1, nach: ['wan-t1', 'wan-hm-400'], schranke: { grad: 'T2', anzahl: 3 }, zusatz: 'Touren',
          text: 'Durchgehender Weg, teils steil und schmal. Trittsicherheit gehört dazu.' },
        { id: 'wan-t3', name: 'Bergweg T3', art: 'meilenstein', werte: ['ausdauer', 'beweglichkeit', 'gelassenheit'], nach: ['wan-t2', 'wan-hm-800', 'einbeinstand'], schranke: { grad: 'T3', anzahl: 3 }, zusatz: 'Touren',
          text: 'Der Weg ist nicht überall sichtbar, ausgesetzte Stellen sind mit Seilen oder Ketten gesichert, die Hände helfen beim Gleichgewicht.' },
        { id: 'wan-gipfel-2000', name: 'Gipfel 2000 m', art: 'meilenstein', werte: ['ausdauer', 'kraft'], nach: ['wan-t2', 'wan-hm-1000'], schranke: { m: 2000 }, zusatz: 'Gipfelhöhe, aus eigener Kraft vom Tal',
          text: 'Ein Gipfel über zweitausend Metern, ohne Bahn erreicht.' },
        { id: 'wan-t4', name: 'Alpinweg T4', art: 'meilenstein', werte: ['ausdauer', 'beweglichkeit', 'gelassenheit'], nach: ['wan-t3', 'wan-hm-1300'], schranke: { grad: 'T4', anzahl: 3 }, zusatz: 'Touren',
          text: 'Wegspuren fehlen stellenweise, an manchen Stellen braucht es die Hände zum Vorwärtskommen, das Gelände ist ausgesetzt.' },
        { id: 'wan-gipfel-3000', name: 'Gipfel 3000 m', art: 'meilenstein', werte: ['ausdauer', 'kraft', 'gelassenheit'], nach: ['wan-gipfel-2000', 'wan-t3', 'wan-hm-1600'], schranke: { m: 3000 }, zusatz: 'Gipfelhöhe, aus eigener Kraft',
          text: 'Ein Gipfel über dreitausend Metern, zu Fuß und ohne Gletscher erreicht.' },
        { id: 'wan-t5', name: 'Alpinweg T5', art: 'wipfel', werte: ['ausdauer', 'beweglichkeit', 'gelassenheit'], nach: ['wan-t4', 'wan-gipfel-3000'], schranke: { grad: 'T5' }, zusatz: 'eine Tour',
          text: 'Oft weglos, einzelne einfache Kletterstellen, steiles und ausgesetztes Gelände.' },
      ],
    },
    {
      id: 'gepaeck', name: 'Mit Gepäck',
      knoten: [
        { id: 'wan-pack-6', name: '10 km mit 6 kg', art: 'grundlage', werte: ['ausdauer', 'kraft'], nach: ['wan-12'], schranke: { km: 10, kg: 6 },
          text: 'Zehn Kilometer mit sechs Kilo im Rucksack.' },
        { id: 'wan-pack-8', name: '15 km mit 8 kg', art: 'grundlage', werte: ['ausdauer', 'kraft'], mal: 1, nach: ['wan-pack-6', 'wan-16'], schranke: { km: 15, kg: 8 },
          text: 'Fünfzehn Kilometer mit acht Kilo im Rucksack.' },
        { id: 'wan-pack-10', name: '20 km mit 10 kg', art: 'meilenstein', werte: ['ausdauer', 'kraft'], nach: ['wan-pack-8', 'wan-20', 'wan-aufsteiger'], schranke: { km: 20, kg: 10 },
          text: 'Zwanzig Kilometer mit zehn Kilo im Rucksack: das Gewicht einer Hüttentour.' },
        { id: 'wan-pack-12', name: '25 km mit 12 kg', art: 'wipfel', werte: ['ausdauer', 'kraft'], nach: ['wan-pack-10', 'wan-25', 'wan-aufsteiger-8'], schranke: { km: 25, kg: 12 },
          text: 'Fünfundzwanzig Kilometer mit zwölf Kilo: das Gewicht einer Tour mit Zelt.' },
      ],
    },
    {
      id: 'mehrtage', name: 'Mehrere Tage',
      knoten: [
        { id: 'wan-2tage', name: 'Zwei Tage', art: 'grundlage', werte: ['ausdauer'], mal: 1, nach: ['wan-16', 'wan-pack-6'], schranke: { tage: 2, km: 30 },
          text: 'An zwei Tagen hintereinander wandern, mit einer Nacht unterwegs.' },
        { id: 'wan-3tage', name: 'Drei Tage', art: 'meilenstein', werte: ['ausdauer'], nach: ['wan-2tage', 'wan-20', 'wan-pack-8'], schranke: { tage: 3, km: 60 },
          text: 'Drei Tage hintereinander, im Schnitt zwanzig Kilometer am Tag.' },
        { id: 'wan-huette', name: 'Hüttentour', art: 'meilenstein', werte: ['ausdauer', 'kraft'], nach: ['wan-3tage', 'wan-hm-1000', 'wan-t2'], schranke: { tage: 5, km: 60, hm: 4000 },
          text: 'Fünf Tage von Hütte zu Hütte im Gebirge, das Gepäck auf dem Rücken.' },
        { id: 'wan-zelt', name: 'Drei Tage mit Zelt', art: 'meilenstein', werte: ['ausdauer', 'kraft', 'gelassenheit'], nach: ['wan-3tage', 'wan-pack-10'], schranke: { tage: 3, km: 50, kg: 12 },
          text: 'Drei Tage mit Zelt, Schlafsack und Verpflegung auf dem Rücken.' },
        { id: 'wan-alpen', name: 'Alpenüberquerung', art: 'meilenstein', werte: ['ausdauer', 'kraft', 'gelassenheit'], nach: ['wan-huette', 'wan-t3', 'wan-hm-1300'], schranke: { tage: 7, km: 120, hm: 6000 },
          text: 'Zu Fuß über den Alpenhauptkamm, von Tal zu Tal in einer Woche.' },
        { id: 'wan-fern', name: 'Fernwanderweg', art: 'wipfel', werte: ['ausdauer', 'gelassenheit'], nach: ['wan-alpen', 'wan-zelt'], schranke: { tage: 14, km: 300 },
          text: 'Zwei Wochen am Stück unterwegs, dreihundert Kilometer zu Fuß.' },
      ],
    },
  ],
};
