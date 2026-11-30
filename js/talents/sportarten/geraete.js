// Gerätetraining im Studio. Five columns from left to right: endurance
// machines, legs, back and the middle, chest, pulling and overhead. The lifts
// with the long bar stand in one row, above what leads to them.
// a rank that asks for sets with a load; one single lift is written as one
const kg = (w, saetze = 3, wdh = 10) => ['', saetze === 1 ? { wdh, kg: w } : { saetze, wdh, kg: w }];
export default {
  id: 'geraete',
  name: 'Geräte\u00ADtraining',
  lehre: 'Gewicht, das mitwächst.',
  werte: ['kraft', 'ausdauer'],
  talente: [
    // endurance machines
    { id: 'ge-ausdauer', name: 'Ausdauer\u00ADgerät', zeichen: 'herz', wert: 'ausdauer', platz: [0, 0],
      text: 'Laufband, Crosstrainer oder Rad, so zügig, dass Reden noch geht.',
      raenge: [['', { min: 10 }], ['', { min: 20 }], ['', { min: 30 }], ['', { min: 45 }]] },
    { id: 'ge-rudergeraet', name: 'Rudergerät', zeichen: 'welle', wert: 'ausdauer', platz: [0, 1], nach: ['ge-ausdauer@2'],
      text: 'Erst die Beine, dann der Rücken, zuletzt die Arme. Zurück in umgekehrter Folge.',
      raenge: [['', { m: 500, zeit: 165 }], ['', { m: 2000, zeit: 630 }], ['', { m: 2000, zeit: 570 }], ['', { m: 5000, zeit: 1560 }]] },
    { id: 'ge-intervalle', name: 'Intervalle', zeichen: 'tempo', wert: 'ausdauer', platz: [0, 2], nach: ['ge-rudergeraet@1'],
      text: 'Schnelle Abschnitte, dazwischen ebenso lang locker.',
      raenge: [['', { saetze: 6, min: 1 }, 'schnell'], ['', { saetze: 8, min: 2 }, 'schnell'], ['', { saetze: 4, min: 4 }, 'schnell']] },
    // legs
    { teil: 'kniebeuge', platz: [1, 0] },
    { id: 'ge-beinpresse', name: 'Beinpresse', zeichen: 'beine', wert: 'kraft', platz: [1, 1], nach: ['kniebeuge@2'],
      text: 'Die Knie beugen bis zum rechten Winkel, strecken ohne durchzudrücken.',
      raenge: [kg(40, 3, 12), kg(60, 3, 12), kg(80, 3, 12), kg(100, 3, 12), kg(120, 3, 12)] },
    { id: 'ge-hueftstoss', name: 'Hüftstoß', zeichen: 'bogen', wert: 'kraft', platz: [1, 2], nach: ['ge-beinpresse@1'],
      text: 'Die Schultern auf der Bank, die Stange in der Leiste: hinauf, bis Knie, Hüfte und Schultern eine Linie sind.',
      raenge: [kg(20), kg(40), kg(60), kg(80), kg(100)] },
    { id: 'ge-lh-kniebeuge', name: 'Kniebeuge mit Stange', zeichen: 'beugen', wert: 'kraft', gross: true, platz: [1, 3], nach: ['ge-hueftstoss@2'],
      text: 'Die Stange auf den Schultern, hinunter bis die Hüfte unter den Knien ist.',
      raenge: [kg(20, 3, 8), kg(40, 3, 8), kg(60, 3, 5), kg(80, 3, 5), kg(100, 1, 1)] },
    // back and the middle
    { teil: 'brett', platz: [2, 0] },
    { id: 'ge-rueckenstrecker', name: 'Rücken­strecker', zeichen: 'mitte', wert: 'kraft', platz: [2, 1], nach: ['brett@2'],
      text: 'Aus der Hüfte abklappen und aufrichten, der Rücken bleibt gerade.',
      raenge: [['', { saetze: 3, wdh: 12 }], ['', { saetze: 3, wdh: 12, kg: 5 }], ['', { saetze: 3, wdh: 12, kg: 10 }]] },
    { id: 'ge-kabelrudern', name: 'Rudern am Kabel', zeichen: 'zug', wert: 'kraft', platz: [2, 2], nach: ['ge-rueckenstrecker@1'],
      text: 'Aufrecht sitzen, die Schulterblätter ziehen zusammen, der Griff kommt zum Bauch.',
      raenge: [kg(20), kg(30), kg(40), kg(50)] },
    { id: 'ge-kreuzheben', name: 'Kreuzheben', zeichen: 'heben', wert: 'kraft', gross: true, platz: [2, 3], nach: ['ge-kabelrudern@2', 'ge-hueftstoss@2'],
      text: 'Die Stange nah am Bein, der Rücken gerade, aufstehen bis die Hüfte gestreckt ist.',
      raenge: [kg(40, 3, 5), kg(60, 3, 5), kg(80, 3, 5), kg(100, 3, 3), kg(120, 1, 1)] },
    // chest
    { id: 'ge-brustpresse', name: 'Brustpresse', zeichen: 'geraete', wert: 'kraft', platz: [3, 0],
      text: 'Die Schultern bleiben an der Lehne, die Arme strecken ohne einzurasten.',
      raenge: [kg(15), kg(20), kg(25), kg(30), kg(35)] },
    { teil: 'liegestuetz', platz: [3, 1], nach: ['ge-brustpresse@2'] },
    { id: 'ge-kurzhantel', name: 'Kurzhanteln drücken', zeichen: 'geraete', wert: 'kraft', platz: [3, 2], nach: ['liegestuetz@3'],
      text: 'Auf der Bank liegen, eine Hantel je Hand, hinunter bis auf Brusthöhe.',
      raenge: [['', { saetze: 3, wdh: 10, kg: 6 }, 'je Hand'], ['', { saetze: 3, wdh: 10, kg: 8 }, 'je Hand'], ['', { saetze: 3, wdh: 10, kg: 10 }, 'je Hand'], ['', { saetze: 3, wdh: 8, kg: 12 }, 'je Hand'], ['', { saetze: 3, wdh: 8, kg: 16 }, 'je Hand']] },
    { id: 'ge-bank', name: 'Bankdrücken', zeichen: 'bank', wert: 'kraft', gross: true, platz: [3, 3], nach: ['ge-kurzhantel@2'],
      text: 'Die Stange senkt sich zur Brust und geht in einer Linie wieder hinauf.',
      raenge: [kg(20, 3, 8), kg(30, 3, 8), kg(40, 3, 5), kg(50, 3, 3), kg(60, 1, 1)] },
    // pulling and overhead
    { id: 'ge-latzug', name: 'Latzug', zeichen: 'hang', wert: 'kraft', platz: [4, 0],
      text: 'Die Stange zieht zur Brust, die Ellbogen zeigen nach unten.',
      raenge: [kg(20), kg(25), kg(30), kg(35), kg(40)] },
    { teil: 'klimmzug', platz: [4, 1], nach: ['ge-latzug@3'] },
    { id: 'ge-ueberkopf', name: 'Überkopf­drücken', zeichen: 'druecken', wert: 'kraft', gross: true, platz: [4, 3], nach: ['ge-kurzhantel@2'],
      text: 'Im Stehen, die Stange von den Schultern gerade nach oben, der Bauch fest.',
      raenge: [kg(15, 3, 8), kg(20, 3, 8), kg(25, 3, 5), kg(30, 3, 5), kg(40, 1, 1)] },
    // the top
    { id: 'ge-dreikampf', name: 'Dreikampf', zeichen: 'pokal', wert: 'kraft', meister: true, platz: [2, 4], nach: ['ge-lh-kniebeuge@3', 'ge-kreuzheben@3', 'ge-bank@3'],
      text: 'Kniebeuge, Bankdrücken und Kreuzheben, je der schwerste saubere Versuch, zusammengezählt.',
      raenge: [['', { kg: 200 }, 'in der Summe'], ['', { kg: 250 }, 'in der Summe'], ['', { kg: 300 }, 'in der Summe']] },
  ],
};
