// Rope Skipping. Everything grows out of the plain jump in the middle; above
// it the steps, which lead to a routine of one's own. To the left strength and
// the long breath, to the right crossing the rope and passing it more than once.
const folge = (n) => ['', { wdh: n }, 'in Folge'];
export default {
  id: 'ropeskipping',
  name: 'Rope Skipping',
  lehre: 'Ein Seil, ein Takt.',
  werte: ['ausdauer', 'beweglichkeit'],
  talente: [
    // strength
    { teil: 'waden', platz: [0, 0] },
    { id: 'rs-sprungkraft', name: 'Sprungkraft', zeichen: 'sprung', wert: 'kraft', platz: [0, 1], nach: ['waden@1'],
      text: 'Kurz am Boden, hoch hinaus, leise landen.',
      raenge: [['Hocksprünge', { saetze: 3, wdh: 10 }], ['Einbeinig', { wdh: 20 }, 'Sprünge je Bein, ohne Seil'], ['Knie zur Brust', { wdh: 20 }, 'Sprünge mit Seil']] },
    { id: 'rs-boden', name: 'Am Boden', zeichen: 'liegestuetz', wert: 'kraft', gross: true, platz: [0, 2], nach: ['rs-sprungkraft'],
      text: 'Das Seil geht auch unter dem Körper durch, wenn der fast am Boden ist.',
      raenge: [['In der Hocke', { wdh: 5 }, 'Sprünge in tiefer Hocke'], ['Liegestütz-Sprung', { wdh: 1 }], ['', { wdh: 5 }, 'Liegestütz-Sprünge in Folge']] },
    // steps, and a routine of one's own
    { id: 'rs-schritte', name: 'Schritte', zeichen: 'fuss', wert: 'beweglichkeit', platz: [2, 1], nach: ['rs-grundsprung@2'],
      text: 'Die Füße tun bei jedem Durchschlag etwas anderes.',
      raenge: [['Laufschritt', { wdh: 50 }], ['Hampelmann', { wdh: 20 }], ['Schere', { wdh: 20 }], ['Ferse und Spitze', { wdh: 20 }]] },
    { id: 'rs-einbein', name: 'Einbeinig', zeichen: 'balance', wert: 'kraft', platz: [2, 2], nach: ['rs-schritte@1'],
      text: 'Nur ein Fuß berührt den Boden.',
      raenge: [['', { wdh: 10 }, 'je Bein'], ['', { wdh: 30 }, 'je Bein'], ['', { wdh: 50 }, 'je Bein']] },
    { id: 'rs-kombination', name: 'Kombination', zeichen: 'fluss', wert: 'beweglichkeit', platz: [2, 3], nach: ['rs-einbein@1', 'rs-kreuz@1'],
      text: 'Elemente gehen ohne Zwischensprung ineinander über.',
      raenge: [['', { wdh: 4 }, 'Elemente ohne Fehler'], ['', { wdh: 8 }, 'Elemente ohne Fehler']] },
    // the plain jump, longer and faster
    { id: 'rs-grundsprung', name: 'Grundsprung', zeichen: 'ropeskipping', wert: 'ausdauer', gross: true, platz: [2, 0],
      text: 'Ein Sprung je Durchschlag, ohne Zwischenhüpfer, die Ellbogen am Körper.',
      raenge: [['', { wdh: 10 }], ['', { wdh: 30 }], ['', { wdh: 60 }], ['', { wdh: 100 }]] },
    { teil: 'seildauer', platz: [1, 1], nach: ['rs-grundsprung@2'] },
    { id: 'rs-tempo', name: 'Tempo', zeichen: 'tempo', wert: 'ausdauer', platz: [1, 2], nach: ['seildauer@2'],
      text: 'So viele Sprünge wie möglich in dreißig Sekunden.',
      raenge: [['', { wdh: 60 }, 'Sprünge in 30 s'], ['', { wdh: 75 }, 'Sprünge in 30 s'], ['', { wdh: 90 }, 'Sprünge in 30 s'], ['', { wdh: 100 }, 'Sprünge in 30 s']] },
    { id: 'rs-lang', name: 'Zehn Minuten', zeichen: 'dauer', wert: 'ausdauer', gross: true, platz: [1, 3], nach: ['rs-tempo@2'],
      text: 'Lange springen, ruhig atmen, das Seil nicht verlieren.',
      raenge: [['', { min: 10 }], ['', { wdh: 1000 }, 'Sprünge am Stück'], ['', { min: 20 }]] },
    { id: 'rs-kuer', name: 'Kür', zeichen: 'takt', wert: 'beweglichkeit', meister: true, platz: [2, 4], nach: ['rs-kombination', 'rs-lang@1'],
      text: 'Eine eigene Folge, vorgeführt ohne Hänger.',
      raenge: [['', { sek: 30 }, 'Kür mit 5 Elementen'], ['', { sek: 60 }, 'Kür mit 8 Elementen'], ['', { min: 2 }, 'Kür mit 12 Elementen, ohne Fehler']] },
    // crossing the rope
    { id: 'rs-seitschwung', name: 'Seit\u00ADschwung', zeichen: 'dreh', wert: 'beweglichkeit', platz: [3, 1], nach: ['rs-grundsprung@2'],
      text: 'Das Seil schwingt neben dem Körper vorbei und kommt zurück in den Sprung.',
      raenge: [['Achter', { wdh: 10 }, 'Schwünge ohne Sprung'], ['Schwung und Sprung', { wdh: 10 }, 'im Wechsel'], ['Rückwärts', { wdh: 30 }, 'Sprünge rückwärts']] },
    { id: 'rs-kreuz', name: 'Kreuzsprung', zeichen: 'kreuz', wert: 'beweglichkeit', gross: true, platz: [3, 2], nach: ['rs-seitschwung@1'],
      text: 'Die Arme kreuzen vor dem Körper, die Hände weit nach außen.',
      raenge: [['Der erste', { wdh: 1 }], folge(5), ['Im Wechsel', { wdh: 20 }, 'offen und gekreuzt'], ['Rückwärts', { wdh: 5 }, 'in Folge']] },
    { id: 'rs-kreuzdoppel', name: 'Doppelt gekreuzt', zeichen: 'kreuz', wert: 'beweglichkeit', platz: [3.5, 3], nach: ['rs-kreuz@3', 'rs-doppel@3'],
      text: 'Zwei Durchschläge in einem Sprung, einer davon gekreuzt.',
      raenge: [['Der erste', { wdh: 1 }], folge(5)] },
    // passing it more than once
    { id: 'rs-doppel', name: 'Doppel­durchschlag', zeichen: 'doppel', wert: 'kraft', gross: true, platz: [4, 1], nach: ['rs-grundsprung'],
      text: 'Das Seil geht zweimal unter den Füßen durch, bevor sie landen.',
      raenge: [['Der erste', { wdh: 1 }], folge(5), folge(20), folge(50)] },
    { id: 'rs-dreifach', name: 'Dreifach­durchschlag', zeichen: 'zahl-3', wert: 'kraft', meister: true, platz: [4, 4], nach: ['rs-doppel'],
      text: 'Dreimal in einem Sprung.',
      raenge: [['Der erste', { wdh: 1 }], folge(3), folge(10)] },
  ],
};
