// Joggen. The trunk of the tree is the middle column: walking, running,
// five kilometres, ten, the half marathon, the marathon. To its left speed
// and strength, to its right the hills.
const zeit = (km, sek) => ['', { km, zeit: sek }];
export default {
  id: 'joggen',
  name: 'Joggen',
  lehre: 'Schritt für Schritt, weiter.',
  werte: ['ausdauer', 'kraft'],
  talente: [
    // strength
    { teil: 'kniebeuge', platz: [0, 0] },
    { teil: 'pistol', platz: [0, 1], nach: ['kniebeuge'] },
    // speed
    { id: 'jog-abc', name: 'Lauf-ABC', zeichen: 'fuss', wert: 'beweglichkeit', platz: [1, 0],
      text: 'Kurze Übungen für einen leichten Schritt: aufrecht, schnell vom Boden weg.',
      raenge: [['Kniehebelauf', { saetze: 3, m: 30 }], ['Anfersen', { saetze: 3, m: 30 }], ['Hopserlauf', { saetze: 3, m: 30 }], ['Alle drei', { saetze: 3, m: 30 }, 'je Übung, vor einem Lauf']] },
    { id: 'jog-schnell', name: 'Schnellig\u00ADkeit', zeichen: 'tempo', wert: 'ausdauer', platz: [1, 2], nach: ['laufen', 'jog-abc@1', 'pistol@1'],
      text: 'Kurze, schnelle Abschnitte mit Pausen im Trab.',
      raenge: [['Steigerungen', { saetze: 6, m: 100 }], ['Vierhunderter', { saetze: 6, m: 400 }, 'in je 2:10'], ['Tausender', { saetze: 5, m: 1000 }, 'in je 5:30'], ['Ein Kilometer', { m: 1000, zeit: 300 }], ['Ein Kilometer', { m: 1000, zeit: 270 }]] },
    { id: 'jog-woche', name: 'Wochen­umfang', zeichen: 'dauer', wert: 'ausdauer', platz: [1, 4], nach: ['jog-zehn@1'],
      text: 'Alle Läufe einer Woche zusammengezählt.',
      raenge: [['', { km: 20 }, 'in einer Woche'], ['', { km: 30 }, 'in einer Woche'], ['', { km: 40 }, 'in einer Woche'], ['', { km: 55 }, 'in einer Woche'], ['', { km: 70 }, 'in einer Woche']] },
    // the long way
    { teil: 'gehen', platz: [2, 0] },
    { teil: 'laufen', platz: [2, 1], nach: ['gehen@2'] },
    { id: 'jog-fuenf', name: 'Fünf Kilometer', zeichen: 'zahl-5', wert: 'ausdauer', gross: true, platz: [2, 2], nach: ['laufen'],
      text: 'Fünf Kilometer ohne Gehpause. Danach zählt die Uhr.',
      raenge: [['Am Stück', { km: 5 }], zeit(5, 2100), zeit(5, 1800), zeit(5, 1620), zeit(5, 1500)] },
    { id: 'jog-zehn', name: 'Zehn Kilometer', zeichen: 'zahl-10', wert: 'ausdauer', gross: true, platz: [2, 3], nach: ['jog-fuenf@1'],
      text: 'Die doppelte Strecke, ruhig begonnen.',
      raenge: [['Am Stück', { km: 10 }], zeit(10, 4200), zeit(10, 3600), zeit(10, 3300), zeit(10, 3000)] },
    { id: 'jog-halb', name: 'Halb\u00ADmarathon', zeichen: 'zahl-21', wert: 'ausdauer', gross: true, platz: [2, 4], nach: ['jog-zehn@2'],
      text: '21,1 Kilometer.',
      raenge: [['Am Stück', { km: 21.1 }], zeit(21.1, 9000), zeit(21.1, 8100), zeit(21.1, 7200), zeit(21.1, 6600)] },
    { id: 'jog-marathon', name: 'Marathon', zeichen: 'zahl-42', wert: 'ausdauer', meister: true, platz: [2, 5], nach: ['jog-halb@2', 'jog-woche@3'],
      text: '42,195 Kilometer.',
      raenge: [['Dreißig', { km: 30 }], ['Ins Ziel', { km: 42.2 }], zeit(42.2, 16200), zeit(42.2, 14400), zeit(42.2, 12600)] },
    // the hills
    { id: 'jog-trail', name: 'Gelände', zeichen: 'wandern', wert: 'ausdauer', platz: [3, 2], nach: ['laufen'],
      text: 'Weg vom Asphalt: Waldwege, Wurzeln, Steigungen.',
      raenge: [['', { km: 5 }, 'im Gelände'], ['', { km: 10, hm: 300 }], ['', { km: 15, hm: 600 }], ['', { km: 21, hm: 1000 }]] },
    { teil: 'waden', platz: [4, 0] },
    { id: 'jog-huegel', name: 'Hügelsprints', zeichen: 'blitz', wert: 'kraft', platz: [4, 2], nach: ['waden@2'],
      text: 'Bergauf mit voller Kraft, hinunter gehen.',
      raenge: [['', { saetze: 6, sek: 10 }, 'bergauf'], ['', { saetze: 8, sek: 15 }, 'bergauf'], ['', { saetze: 10, sek: 20 }, 'bergauf']] },
    { id: 'jog-berg', name: 'Berglauf', zeichen: 'gipfel', wert: 'ausdauer', gross: true, platz: [3, 3], nach: ['jog-trail@2', 'jog-huegel@1'],
      text: 'Höhenmeter am Stück, laufend, wo es geht.',
      raenge: [['', { hm: 300 }, 'am Stück'], ['', { hm: 600 }, 'am Stück'], ['', { hm: 1000 }, 'am Stück']] },
    { id: 'jog-ultra', name: 'Ultra', zeichen: 'weg', wert: 'ausdauer', meister: true, platz: [3, 5], nach: ['jog-berg@2', 'jog-halb@1'],
      text: 'Weiter als ein Marathon.',
      raenge: [['', { km: 50 }], ['', { km: 50, hm: 2000 }], ['', { km: 100 }]] },
  ],
};
