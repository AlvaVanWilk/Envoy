// Meditation. A narrow tree that grows deep rather than wide: three ways in
// (the breath, the body, walking), and later kindness and silence. Its Etappen
// count how often and how long one sat, never how well: there is no best
// sitting. Every Etappe asks for a number of days, so it grows with the habit.
const tage = (n, min, zusatz = '') => ['', { tage: n, min }, zusatz];
export default {
  id: 'meditation',
  name: 'Meditation',
  lehre: 'Sitzen, atmen, da sein.',
  werte: ['gelassenheit'],
  // the first shoot: lower than anything else, the tree grows out of it
  trieb: { id: 'me-trieb', name: 'Hinsetzen', zeichen: 'ruhe', wert: 'gelassenheit',
    text: 'Einen Platz suchen, an dem dich gerade niemand braucht. Sitzen, die Augen zu, nichts tun.',
    raenge: [['', { min: 2 }, 'still sitzen']] },
  stufen: [
    // Grundstufe
    {
      talente: [
        { id: 'med-atem', name: 'Den Atem zählen', zeichen: 'atem', wert: 'gelassenheit', platz: [1, 0],
          text: 'Die Atemzüge zählen, von eins bis zehn, dann von vorn. Wer sich verzählt, beginnt bei eins.',
          raenge: [tage(5, 5), tage(10, 10)] },
        { id: 'med-koerper', name: 'Körperreise', zeichen: 'ruhe', wert: 'gelassenheit', platz: [3, 0],
          text: 'Die Aufmerksamkeit wandert langsam von den Füßen bis zum Scheitel.',
          raenge: [tage(5, 10), tage(10, 20)] },
        { id: 'med-sitz', name: 'Der Sitz', zeichen: 'yoga', wert: 'beweglichkeit', gross: true, platz: [2, 1], nach: ['med-atem@1', 'med-koerper@1'],
          text: 'Aufrecht und still, auf dem Kissen, dem Bänkchen oder einem Stuhl.',
          raenge: [['', { min: 15 }, 'ohne sich zu regen'], ['', { min: 25 }, 'ohne sich zu regen']] },
      ],
      pruefung: { id: 'med-p1', name: 'Dreißig Tage', titel: 'auf dem Kissen', zeichen: 'zahl-30', wert: 'gelassenheit',
        text: 'Einen Monat lang jeden Tag gesessen, so wie es eben ging.',
        raenge: [tage(30, 10, ', in Folge, ein Tag darf fehlen')] },
    },
    // Aufbaustufe
    {
      talente: [
        { id: 'med-gehen', name: 'Gehen', zeichen: 'fuss', wert: 'gelassenheit', platz: [1, 0],
          text: 'Langsam gehen, jeder Schritt in drei Teilen: heben, tragen, setzen.',
          raenge: [tage(5, 15), tage(10, 20)] },
        { id: 'med-offen', name: 'Offenes Gewahrsein', zeichen: 'kompass', wert: 'gelassenheit', gross: true, platz: [2, 1], nach: ['med-gehen@1', 'med-guete@1'],
          text: 'Nichts festhalten: Geräusche, Gedanken, Gefühle kommen und gehen, der Blick bleibt weit.',
          raenge: [tage(10, 20), tage(20, 30)] },
        { id: 'med-guete', name: 'Güte', zeichen: 'herz', wert: 'gelassenheit', platz: [3, 0],
          text: 'Sätze guter Wünsche, erst für sich, dann für Nahe, dann für Fremde.',
          raenge: [tage(5, 15), tage(10, 20)] },
      ],
      pruefung: { id: 'med-p2', name: 'Ein stiller Tag', titel: 'vom stillen Tag', zeichen: 'zahl-1', wert: 'gelassenheit',
        text: 'Einen Tag lang Sitzen und Gehen im Wechsel, ohne Telefon und ohne zu reden.',
        raenge: [['', { min: 240 }, 'Meditation an einem Tag, im Wechsel']] },
    },
    // Leistungsstufe
    {
      talente: [
        { id: 'med-stunde', name: 'Eine Stunde', zeichen: 'dauer', wert: 'gelassenheit', meister: true, platz: [1, 0],
          text: 'Eine Stunde sitzen, ohne sich zu regen.',
          raenge: [['', { min: 45 }, 'am Stück'], ['', { min: 60 }, 'am Stück']] },
        { id: 'med-jahr', name: 'Ein Jahr', zeichen: 'kranz', wert: 'gelassenheit', meister: true, platz: [2, 1],
          text: 'Ein ganzes Jahr, Tag für Tag, so wie es eben ging.',
          raenge: [tage(100, 20, ', in Folge, je Woche darf ein Tag fehlen'), tage(365, 20, ', in Folge, je Woche darf ein Tag fehlen')] },
        { id: 'med-retreat', name: 'Schweigen', zeichen: 'ziel', wert: 'gelassenheit', meister: true, platz: [3, 0],
          text: 'Mehrere Tage in Stille, mit anderen, die dasselbe tun.',
          raenge: [['', { tage: 3 }, 'Schweigen'], ['', { tage: 7 }, 'Schweigen']] },
      ],
    },
  ],
};
