// Rope Skipping. Everything grows out of the plain jump; above it the steps,
// which lead to a routine of one's own. To the left strength and the long
// breath, to the right crossing the rope and passing it more than once.
const folge = (n) => ['', { wdh: n }, 'in Folge'];
export default {
  id: 'ropeskipping',
  name: 'Rope Skipping',
  lehre: 'Ein Seil, ein Takt.',
  werte: ['ausdauer', 'beweglichkeit'],
  // the first shoot: lower than anything else, the tree grows out of it
  trieb: { id: 'rs-trieb', name: 'Seil einstellen', zeichen: 'sprung', wert: 'ausdauer',
    text: 'Auf die Seilmitte treten: Die Griffe reichen bis unter die Achseln. Dann ohne Seil locker auf den Fußballen federn.',
    raenge: [['', { saetze: 3, sek: 20 }, 'federn']] },
  stufen: [
    // Grundstufe
    {
      talente: [
        { teil: 'waden', platz: [0, 1] },
        { id: 'rs-grundsprung', name: 'Grundsprung', zeichen: 'ropeskipping', wert: 'ausdauer', gross: true, platz: [2, 0],
          text: 'Ein Sprung je Durchschlag, ohne Zwischenhüpfer, die Ellbogen am Körper.',
          raenge: [['', { wdh: 10 }], ['', { wdh: 30 }], ['', { wdh: 60 }], ['', { wdh: 100 }]] },
        { teil: 'seildauer', platz: [1, 1], nach: ['rs-grundsprung@2'] },
        { id: 'rs-schritte', name: 'Schritte', zeichen: 'fuss', wert: 'beweglichkeit', platz: [2, 1], nach: ['rs-grundsprung@2'],
          text: 'Die Füße tun bei jedem Durchschlag etwas anderes.',
          raenge: [['Laufschritt', { wdh: 50 }], ['Hampelmann', { wdh: 20 }], ['Schere', { wdh: 20 }]] },
        { id: 'rs-seitschwung', name: 'Seit­schwung', zeichen: 'dreh', wert: 'beweglichkeit', platz: [3, 1], nach: ['rs-grundsprung@2'],
          text: 'Das Seil schwingt neben dem Körper vorbei und kommt zurück in den Sprung.',
          raenge: [['Achter', { wdh: 10 }, 'Schwünge ohne Sprung'], ['Schwung und Sprung', { wdh: 10 }, 'im Wechsel']] },
        { id: 'rs-rueckwaerts', name: 'Rückwärts', zeichen: 'wechsel', wert: 'beweglichkeit', platz: [4, 1], nach: ['rs-grundsprung@3'],
          text: 'Das Seil kommt von vorn unter den Füßen durch.',
          raenge: [['', { wdh: 30 }, 'Sprünge rückwärts']] },
      ],
      pruefung: { id: 'rs-p1', name: 'Erste Folge', titel: 'mit schnellem Seil', zeichen: 'takt', wert: 'beweglichkeit',
        text: 'Grundsprung, Laufschritt, Hampelmann und Seitschwung nacheinander, ohne dass das Seil anhält.',
        raenge: [['', { sek: 60 }, 'ohne Hänger']] },
    },
    // Aufbaustufe
    {
      talente: [
        { id: 'rs-sprungkraft', name: 'Sprungkraft', zeichen: 'sprung', wert: 'kraft', platz: [0, 0],
          text: 'Kurz am Boden, hoch hinaus, leise landen.',
          raenge: [['Hocksprünge', { saetze: 3, wdh: 10 }], ['Knie zur Brust', { wdh: 20 }, 'Sprünge mit Seil']] },
        { id: 'rs-tempo', name: 'Tempo', zeichen: 'tempo', wert: 'ausdauer', platz: [1, 0],
          text: 'So viele Sprünge wie möglich in dreißig Sekunden.',
          raenge: [['', { wdh: 60 }, 'Sprünge in 30 s'], ['', { wdh: 75 }, 'Sprünge in 30 s']] },
        { id: 'rs-einbein', name: 'Einbeinig', zeichen: 'balance', wert: 'kraft', platz: [2, 0],
          text: 'Nur ein Fuß berührt den Boden.',
          raenge: [['', { wdh: 10 }, 'je Bein'], ['', { wdh: 30 }, 'je Bein']] },
        { id: 'rs-kreuz', name: 'Kreuzsprung', zeichen: 'kreuz', wert: 'beweglichkeit', gross: true, platz: [3, 0],
          text: 'Die Arme kreuzen vor dem Körper, die Hände weit nach außen.',
          raenge: [['Der erste', { wdh: 1 }], folge(5), ['Im Wechsel', { wdh: 20 }, 'offen und gekreuzt']] },
        { id: 'rs-doppel', name: 'Doppel­durchschlag', zeichen: 'doppel', wert: 'kraft', gross: true, platz: [4, 0],
          text: 'Das Seil geht zweimal unter den Füßen durch, bevor sie landen.',
          raenge: [['Der erste', { wdh: 1 }], folge(5), folge(20)] },
      ],
      pruefung: { id: 'rs-p2', name: 'Kleine Kür', titel: 'im Takt der Musik', zeichen: 'takt', wert: 'beweglichkeit',
        text: 'Eine eigene Folge zur Musik, mit Kreuzsprung und Doppeldurchschlag.',
        raenge: [['', { sek: 60 }, 'Kür mit 8 Elementen, ohne Hänger']] },
    },
    // Leistungsstufe
    {
      talente: [
        { id: 'rs-boden', name: 'Am Boden', zeichen: 'liegestuetz', wert: 'kraft', platz: [0, 0],
          text: 'Das Seil geht auch unter dem Körper durch, wenn der fast am Boden ist.',
          raenge: [['In der Hocke', { wdh: 5 }, 'Sprünge in tiefer Hocke'], ['', { wdh: 5 }, 'Liegestütz-Sprünge in Folge']] },
        { id: 'rs-lang', name: 'Zehn Minuten', zeichen: 'dauer', wert: 'ausdauer', meister: true, platz: [1, 1], nach: ['rs-schnell@1'],
          text: 'Lange springen, ruhig atmen, das Seil nicht verlieren.',
          raenge: [['', { min: 10 }], ['', { wdh: 1000 }, 'Sprünge am Stück']] },
        { id: 'rs-schnell', name: 'Schnell', zeichen: 'tempo', wert: 'ausdauer', platz: [1, 0],
          text: 'Dreißig Sekunden so schnell, dass das Seil singt.',
          raenge: [['', { wdh: 90 }, 'Sprünge in 30 s'], ['', { wdh: 100 }, 'Sprünge in 30 s']] },
        { id: 'rs-kuer', name: 'Kür', zeichen: 'takt', wert: 'beweglichkeit', meister: true, platz: [2.5, 1], nach: ['rs-kreuzdoppel@1'],
          text: 'Eine eigene Folge, vorgeführt ohne Hänger.',
          raenge: [['', { min: 2 }, 'Kür mit 12 Elementen'], ['', { min: 2 }, 'Kür mit 12 Elementen, ohne Fehler, vor Publikum']] },
        { id: 'rs-kreuzdoppel', name: 'Doppelt gekreuzt', zeichen: 'kreuz', wert: 'beweglichkeit', platz: [3, 0],
          text: 'Zwei Durchschläge in einem Sprung, einer davon gekreuzt.',
          raenge: [['Der erste', { wdh: 1 }], folge(5)] },
        { id: 'rs-dreifach', name: 'Dreifach­durchschlag', zeichen: 'zahl-3', wert: 'kraft', meister: true, platz: [4, 1], nach: ['rs-kreuzdoppel@1'],
          text: 'Dreimal in einem Sprung.',
          raenge: [['Der erste', { wdh: 1 }], folge(3)] },
      ],
    },
  ],
};
