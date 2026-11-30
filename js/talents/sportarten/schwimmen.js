// Schwimmen. Everything grows out of the feeling for the water in the middle.
// From left to right: diving and rescue, breaststroke, the distance, crawl,
// backstroke and butterfly.
const m = (n, zusatz = '') => ['', { m: n }, zusatz];
const auf = (n, sek) => ['', { m: n, zeit: sek }];
export default {
  id: 'schwimmen',
  name: 'Schwimmen',
  lehre: 'Im Wasser zu Hause.',
  werte: ['ausdauer', 'beweglichkeit'],
  talente: [
    { id: 'schw-wasser', name: 'Wassergefühl', zeichen: 'welle', wert: 'gelassenheit', gross: true, platz: [2, 0],
      text: 'Das Wasser trägt. Wer ruhig ausatmet, sinkt nicht.',
      raenge: [['Ausatmen', { wdh: 10 }, 'Mal ins Wasser'], ['Schweben', { sek: 30 }, 'als Seestern'], ['Gleiten', { m: 5 }, 'nach dem Abstoß'], ['Wassertreten', { min: 2 }]] },
    // diving and rescue
    { id: 'schw-tauchen', name: 'Tauchen', zeichen: 'tauchen', wert: 'gelassenheit', platz: [0, 1], nach: ['schw-wasser@2'],
      text: 'Unter Wasser bleiben, ruhig und ohne Hast.',
      raenge: [m(5, 'unter Wasser'), m(10, 'unter Wasser'), m(15, 'unter Wasser'), m(25, 'unter Wasser')] },
    { id: 'schw-retten', name: 'Retten', zeichen: 'herz', wert: 'ausdauer', gross: true, platz: [0, 2], nach: ['schw-tauchen@2'],
      text: 'Was es braucht, um sich selbst und anderen im Wasser zu helfen.',
      raenge: [['In Kleidern', { m: 100 }], ['Abschleppen', { m: 25 }, 'mit einer zweiten Person'], ['Tief tauchen', { wdh: 3 }, 'Mal einen Ring aus 2 m Tiefe'], ['Ausdauer', { min: 15 }, 'ohne den Rand zu berühren']] },
    // breaststroke
    { id: 'schw-brust', name: 'Brust', zeichen: 'brust', wert: 'ausdauer', platz: [1, 1], nach: ['schw-wasser@3'],
      text: 'Ziehen, atmen, stoßen, gleiten. Der Kopf geht bei jedem Zug ins Wasser.',
      raenge: [m(25), m(100), m(200), m(400)] },
    { id: 'schw-freiwasser', name: 'Freiwasser', zeichen: 'welle', wert: 'gelassenheit', platz: [1, 3], nach: ['schw-strecke@2', 'schw-retten@1'],
      text: 'Kein Boden, keine Linie, kein Rand. Nie allein.',
      raenge: [m(300, 'im See'), m(1000, 'im See'), m(2000, 'im See')] },
    { id: 'schw-lang', name: 'Langstrecke', zeichen: 'kranz', wert: 'ausdauer', meister: true, platz: [1, 4], nach: ['schw-freiwasser'],
      text: 'Die Strecken der großen Wettkämpfe, im offenen Wasser.',
      raenge: [m(3800, 'im Freiwasser'), ['', { km: 5 }, 'im Freiwasser'], ['', { km: 10 }, 'im Freiwasser']] },
    // the distance
    { id: 'schw-strecke', name: 'Strecke', zeichen: 'strecke', wert: 'ausdauer', gross: true, platz: [2, 2], nach: ['schw-brust@2', 'schw-kraul@2'],
      text: 'Am Stück, in einer Lage oder im Wechsel, ohne am Rand zu stehen.',
      raenge: [m(500), m(1000), m(1500), m(2000), m(3000)] },
    { id: 'schw-tempo', name: 'Tempo', zeichen: 'tempo', wert: 'ausdauer', platz: [2, 3], nach: ['schw-strecke@1'],
      text: 'Gegen die Uhr, in der schnellsten Lage.',
      raenge: [auf(100, 150), auf(100, 130), auf(100, 115), auf(400, 540), auf(400, 480)] },
    { id: 'schw-wettkampf', name: 'Wettkampf', zeichen: 'pokal', wert: 'ausdauer', meister: true, platz: [2.5, 4], nach: ['schw-tempo@2', 'schw-wende@2'],
      text: 'Startsprung, Wende, Anschlag: eine Strecke gegen andere und gegen die Uhr.',
      raenge: [['Am Start', { wdh: 1 }, 'geschwommener Wettkampf'], ['', { m: 100, zeit: 105 }, 'im Wettkampf'], ['', { m: 400, zeit: 450 }, 'im Wettkampf']] },
    // crawl
    { id: 'schw-kraul', name: 'Kraul', zeichen: 'schwimmen', wert: 'ausdauer', gross: true, platz: [3, 1], nach: ['schw-wasser@3'],
      text: 'Lang im Wasser liegen, zur Seite atmen, die Beine schlagen locker.',
      raenge: [m(25), m(50), m(100), m(200), m(400)] },
    { id: 'schw-atmung', name: 'Dreierzug', zeichen: 'atem', wert: 'gelassenheit', platz: [3, 2], nach: ['schw-kraul@2'],
      text: 'Bei jedem dritten Zug atmen, abwechselnd nach beiden Seiten.',
      raenge: [m(100, 'im Dreierzug'), m(400, 'im Dreierzug')] },
    { id: 'schw-wende', name: 'Rollwende', zeichen: 'dreh', wert: 'beweglichkeit', platz: [3, 3], nach: ['schw-atmung@1'],
      text: 'Vor der Wand eine Rolle, abstoßen und unter Wasser gleiten.',
      raenge: [['', { treffer: 5, von: 10 }], ['', { treffer: 9, von: 10 }], ['Im Schwimmen', { wdh: 10 }, 'Wenden in Folge']] },
    // backstroke and butterfly
    { id: 'schw-ruecken', name: 'Rücken', zeichen: 'ruecken', wert: 'ausdauer', platz: [4, 1], nach: ['schw-wasser@2'],
      text: 'Die Hüfte oben, der Blick zur Decke, die Arme wechseln sich ab.',
      raenge: [m(25), m(50), m(100), m(200)] },
    { id: 'schw-delfin', name: 'Delfin', zeichen: 'kurve', wert: 'kraft', platz: [4, 2], nach: ['schw-ruecken@1'],
      text: 'Die Welle beginnt in der Brust und läuft bis in die Füße.',
      raenge: [['Delfinbeine', { m: 25 }], ['Die ganze Lage', { m: 25 }], m(50), m(100)] },
    { id: 'schw-lagen', name: 'Lagen', zeichen: 'stern', wert: 'ausdauer', meister: true, platz: [4, 3], nach: ['schw-delfin@2'],
      text: 'Delfin, Rücken, Brust, Kraul: alle vier, eine nach der anderen.',
      raenge: [m(100, 'Lagen'), m(200, 'Lagen'), m(400, 'Lagen')] },
  ],
};
