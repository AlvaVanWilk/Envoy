// Talentbaum: talents that belong to more than one sport. They are written
// here once; a sport places one with { teil: id, platz, nach }. Such a talent
// is the same talent everywhere: its ranks count in every sport it stands in.
//
// A rank: [name, condition, the few words that belong to it]

export const GEMEINSAM = {
  // --- legs -------------------------------------------------------------------
  kniebeuge: {
    name: 'Kniebeuge', zeichen: 'beine', wert: 'kraft',
    text: 'Die Hüfte sinkt bis unter die Knie, die Fersen bleiben am Boden.',
    raenge: [['Bis zum Stuhl', { saetze: 3, wdh: 10 }], ['Frei', { saetze: 3, wdh: 15 }], ['Tief', { saetze: 3, wdh: 20 }]],
  },
  pistol: {
    name: 'Einbeinige Kniebeuge', zeichen: 'balance', wert: 'kraft', gross: true,
    text: 'Auf einem Bein ganz hinunter und wieder hinauf, das andere bleibt in der Luft.',
    raenge: [['Bulgarisch', { saetze: 3, wdh: 10 }, 'je Seite'], ['Zum Kasten', { saetze: 3, wdh: 5 }, 'je Seite'], ['Die erste', { wdh: 1 }, 'Mal je Seite'], ['Frei', { saetze: 3, wdh: 5 }, 'je Seite']],
  },
  waden: {
    name: 'Wadenheben', zeichen: 'ausdauer', wert: 'kraft',
    text: 'Auf einem Bein, an einer Stufe: ganz hinauf, langsam ganz hinunter.',
    raenge: [['Beidbeinig', { saetze: 3, wdh: 20 }], ['Einbeinig', { saetze: 3, wdh: 10 }, 'je Seite'], ['Einbeinig', { saetze: 3, wdh: 20 }, 'je Seite']],
  },
  // --- the middle ---------------------------------------------------------------
  brett: {
    name: 'Brett', zeichen: 'stuetz', wert: 'kraft',
    text: 'Von den Fersen bis zum Kopf eine Linie, der Bauch fest.',
    raenge: [['Unterarmstütz', { sek: 30 }], ['Unterarmstütz', { sek: 60 }], ['Seitstütz', { sek: 45 }, 'je Seite']],
  },
  // --- pushing ---------------------------------------------------------------------
  liegestuetz: {
    name: 'Liegestütz', zeichen: 'liegestuetz', wert: 'kraft', gross: true,
    text: 'Der Körper bleibt eine Linie, die Brust geht bis eine Faustbreite über den Boden.',
    raenge: [['An der Wand', { saetze: 3, wdh: 20 }], ['Hände erhöht', { saetze: 3, wdh: 15 }], ['Der erste', { wdh: 1 }], ['Sauber', { saetze: 3, wdh: 10 }]],
  },
  // --- pulling ---------------------------------------------------------------------
  haengen: {
    name: 'Hängen', zeichen: 'hang', wert: 'kraft',
    text: 'An der Stange, die Schultern weg von den Ohren.',
    raenge: [['Lang', { sek: 30 }], ['Lang', { sek: 60 }], ['Schulterblattzüge', { saetze: 3, wdh: 10 }]],
  },
  klimmzug: {
    name: 'Klimmzug', zeichen: 'zug', wert: 'kraft', gross: true,
    text: 'Aus dem langen Hang, bis das Kinn über der Stange ist. Ohne Schwung.',
    raenge: [['Negativ', { saetze: 3, wdh: 5 }, 'langsam herab'], ['Der erste', { wdh: 1 }], ['Drei', { wdh: 3 }], ['Fünf', { wdh: 5 }]],
  },
  // --- on the hands -----------------------------------------------------------------
  kraehe: {
    name: 'Krähe', zeichen: 'beweglichkeit', wert: 'beweglichkeit',
    text: 'Die Knie auf den Oberarmen, die Füße lösen sich vom Boden.',
    raenge: [['Abheben', { sek: 5 }], ['Halten', { sek: 15 }], ['Halten', { sek: 30 }]],
  },
  kopfstand: {
    name: 'Kopfstand', zeichen: 'kopfstand', wert: 'beweglichkeit',
    text: 'Das Gewicht liegt auf den Unterarmen, nicht auf dem Kopf.',
    raenge: [['An der Wand', { sek: 30 }], ['Frei', { sek: 30 }], ['Lang', { min: 2 }, 'frei']],
  },
  handstand: {
    name: 'Handstand', zeichen: 'kopfueber', wert: 'beweglichkeit', gross: true,
    text: 'Hände, Schultern, Hüfte und Füße übereinander.',
    raenge: [['Wandgang', { saetze: 3, wdh: 3 }], ['An der Wand', { sek: 60 }], ['Aufschwingen', { treffer: 8, von: 10 }], ['Frei', { sek: 10 }]],
  },
  freihandstand: {
    name: 'Freier Handstand', zeichen: 'kopfueber', wert: 'beweglichkeit', gross: true,
    text: 'Ohne Wand, ohne Schritt: oben bleiben, bis die Zeit um ist.',
    raenge: [['', { sek: 30 }], ['', { sek: 60 }]],
  },
  // --- the way ------------------------------------------------------------------------
  gehen: {
    name: 'Zügig gehen', zeichen: 'ausdauer', wert: 'ausdauer',
    text: 'So schnell, dass Reden noch geht, Singen nicht mehr.',
    raenge: [['', { min: 20 }], ['', { min: 30 }], ['', { min: 45 }]],
  },
  laufen: {
    name: 'Laufen', zeichen: 'joggen', wert: 'ausdauer', gross: true,
    text: 'Langsam genug, um dabei reden zu können. Die Gehpausen gehören dazu.',
    raenge: [['Eine Minute', { saetze: 8, min: 1 }, 'laufen, dazwischen 2 min gehen'], ['Drei Minuten', { saetze: 6, min: 3 }, 'laufen, dazwischen 2 min gehen'], ['Fünf Minuten', { saetze: 4, min: 5 }, 'laufen, dazwischen 2 min gehen'], ['Zehn Minuten', { saetze: 2, min: 10 }, 'laufen, dazwischen 2 min gehen'], ['Am Stück', { min: 30 }]],
  },
  seildauer: {
    name: 'Seil\u00ADspringen', zeichen: 'ropeskipping', wert: 'ausdauer',
    text: 'Kleine Sprünge auf den Ballen, das Seil kommt aus den Handgelenken.',
    raenge: [['', { wdh: 50 }], ['', { min: 1 }], ['', { min: 3 }], ['', { min: 5 }]],
  },
};
