// Talentbaum: talents that several sports share. Each is written once here
// and placed in a sport with { teil: '<id>', nach: [...] }; there the trees
// meet. A shared talent has one Schranke, the same in every sport.
// `tageswerk` names an exercise of the daily tasks (its name in
// uebungen.xlsx) where a talent is that very exercise.

export const GEMEINSAM = {
  // --- Rumpf ------------------------------------------------------------------
  brett: {
    name: 'Brett', art: 'grundlage', werte: ['kraft'], tageswerk: 'Das Brett', schranke: { sek: 60 },
    text: 'Unterarmstütz: Ellbogen unter den Schultern, der Körper eine Linie von Kopf bis Ferse.',
  },
  seitstuetz: {
    name: 'Seitstütz', art: 'grundlage', werte: ['kraft'], tageswerk: 'Der Seitstütz', schranke: { sek: 45 }, zusatz: 'je Seite',
    text: 'Auf einem Unterarm, die Füße übereinander, die Hüfte hoch. Schulter, Hüfte und Füße bilden eine Linie.',
  },
  'hoher-stuetz': {
    name: 'Hoher Stütz', art: 'grundlage', werte: ['kraft'], schranke: { sek: 60 },
    text: 'Liegestützposition mit gestreckten Armen: Hände unter den Schultern, Bauch fest, kein Hohlkreuz.',
  },
  'knieheben-haengend': {
    name: 'Knieheben im Hang', art: 'grundlage', werte: ['kraft'], schranke: { saetze: 3, wdh: 10 },
    text: 'An der Stange hängen und die Knie ohne Schwung bis über Hüfthöhe ziehen.',
  },
  'beinheben-haengend': {
    name: 'Beinheben im Hang', art: 'grundlage', werte: ['kraft'], schranke: { saetze: 3, wdh: 8 },
    text: 'An der Stange hängen und die gestreckten Beine ohne Schwung bis in die Waagerechte heben.',
  },
  'zehen-zur-stange': {
    name: 'Zehen zur Stange', art: 'grundlage', werte: ['kraft', 'beweglichkeit'], schranke: { saetze: 3, wdh: 5 },
    text: 'Aus dem Hang die gestreckten Beine heben, bis die Zehen die Stange berühren. Ohne Schwung.',
  },
  'hebel-hocke': {
    name: 'Fronthebel gehockt', art: 'grundlage', werte: ['kraft'], schranke: { saetze: 3, sek: 10 },
    text: 'An der Stange hängen, Knie zur Brust, den Rücken in die Waagerechte bringen. Die Arme bleiben gestreckt.',
  },
  fronthebel: {
    name: 'Fronthebel', art: 'wipfel', werte: ['kraft'], schranke: { sek: 5 },
    text: 'Der ganze Körper hängt gestreckt und waagerecht unter der Stange, die Arme gestreckt.',
  },
  'l-sitz': {
    name: 'L-Sitz', art: 'meilenstein', werte: ['kraft'], schranke: { sek: 10 },
    text: 'Im Stütz auf den Händen (Boden, Barren oder Griffe), die gestreckten Beine waagerecht nach vorn.',
  },

  // --- Drücken und Ziehen -------------------------------------------------------
  liegestuetz: {
    name: 'Liegestütz', art: 'grundlage', werte: ['kraft'], schranke: { saetze: 3, wdh: 10 },
    text: 'Hände unter den Schultern, der Körper eine Linie. Die Brust geht bis eine Faustbreite über den Boden, die Arme strecken ganz durch.',
  },
  haengen: {
    name: 'Hängen', art: 'grundlage', werte: ['kraft'], schranke: { sek: 30 },
    text: 'An der Stange hängen, die Schultern aktiv nach unten gezogen, die Füße frei.',
  },
  'haengen-60': {
    name: 'Hängen 60 s', art: 'grundlage', werte: ['kraft'], schranke: { sek: 60 },
    text: 'Eine Minute an der Stange hängen, die Schultern bleiben aktiv.',
  },
  klimmzug: {
    name: 'Erster Klimmzug', art: 'meilenstein', werte: ['kraft'], schranke: { wdh: 1 },
    text: 'Aus dem gestreckten Hang ohne Schwung ziehen, bis das Kinn über der Stange ist, und kontrolliert ablassen.',
  },
  'klimmzug-5': {
    name: 'Klimmzug 3 × 5', art: 'grundlage', werte: ['kraft'], schranke: { saetze: 3, wdh: 5 },
    text: 'Drei Sätze zu fünf Klimmzügen: jeder aus dem gestreckten Hang, das Kinn über die Stange.',
  },

  aussenrotation: {
    name: 'Außenrotation', art: 'grundlage', werte: ['kraft'], schranke: { saetze: 3, wdh: 15 }, zusatz: 'je Seite, mit Band',
    text: 'Der Ellbogen bleibt am Körper, der Unterarm dreht gegen das Band nach außen. Für die Schulter, die viel zieht oder schlägt.',
  },

  // --- Beine --------------------------------------------------------------------
  kniebeuge: {
    name: 'Kniebeuge', art: 'grundlage', werte: ['kraft'], schranke: { saetze: 3, wdh: 20 },
    text: 'Füße schulterbreit, die Hüfte sinkt bis unter die Knie, die Fersen bleiben am Boden, der Rücken lang.',
  },
  ausfallschritt: {
    name: 'Ausfallschritt', art: 'grundlage', werte: ['kraft', 'beweglichkeit'], tageswerk: 'Ausfallschritte im Wechsel', schranke: { saetze: 3, wdh: 10 }, zusatz: 'je Seite',
    text: 'Ein großer Schritt nach vorn, das hintere Knie sinkt bis knapp über den Boden, der Oberkörper bleibt aufrecht.',
  },
  'hueftbruecke-einbeinig': {
    name: 'Hüftbrücke einbeinig', art: 'grundlage', werte: ['kraft'], schranke: { saetze: 3, wdh: 12 }, zusatz: 'je Seite',
    text: 'In Rückenlage ein Fuß aufgestellt, das andere Bein gestreckt. Die Hüfte hebt, bis Knie, Hüfte und Schulter eine Linie bilden.',
  },
  'wadenheben-einbeinig': {
    name: 'Wadenheben einbeinig', art: 'grundlage', werte: ['kraft'], schranke: { saetze: 3, wdh: 15 }, zusatz: 'je Seite',
    text: 'Auf einem Bein an einer Stufe: ganz hoch auf den Ballen, die Ferse sinkt unter die Stufenkante.',
  },
  pistol: {
    name: 'Einbeinige Kniebeuge', art: 'meilenstein', werte: ['kraft', 'beweglichkeit'], schranke: { wdh: 1 }, zusatz: 'je Seite',
    text: 'Auf einem Bein ganz in die Hocke und wieder hoch, das andere Bein gestreckt nach vorn. Ohne Halt.',
  },
  'goblet-16': {
    name: 'Goblet-Kniebeuge 16 kg', art: 'grundlage', werte: ['kraft'], schranke: { saetze: 3, wdh: 10, kg: 16 },
    text: 'Das Gewicht vor der Brust, die Ellbogen innen an den Knien vorbei. Die Hüfte sinkt bis unter die Knie.',
  },
  'bauerngang-16': {
    name: 'Bauerngang 2 × 16 kg', art: 'grundlage', werte: ['kraft'], schranke: { m: 40, kg: 16 }, zusatz: 'je Hand',
    text: 'In jeder Hand ein Gewicht, aufrecht und mit ruhigen Schultern gehen, ohne abzusetzen.',
  },

  // --- Beweglichkeit --------------------------------------------------------------
  'tiefe-hocke': {
    name: 'Tiefe Hocke', art: 'grundlage', werte: ['beweglichkeit'], schranke: { sek: 120 },
    text: 'Ganz unten sitzen, die Fersen am Boden, der Rücken lang. Ohne Festhalten.',
  },
  einbeinstand: {
    name: 'Einbeinstand', art: 'grundlage', werte: ['beweglichkeit', 'gelassenheit'], tageswerk: 'Der Baum', schranke: { sek: 60 }, zusatz: 'je Seite',
    text: 'Auf einem Bein stehen, ohne mit dem anderen Fuß den Boden zu berühren und ohne zu hüpfen.',
  },
  vorbeuge: {
    name: 'Vorbeuge', art: 'grundlage', werte: ['beweglichkeit'], schranke: { sek: 30 }, zusatz: 'Handflächen am Boden',
    text: 'Im Stand mit gestreckten Knien nach vorn beugen, bis die Handflächen flach am Boden liegen.',
  },
  'tiefer-ausfallschritt': {
    name: 'Tiefer Ausfallschritt', art: 'grundlage', werte: ['beweglichkeit'], schranke: { sek: 60 }, zusatz: 'je Seite',
    text: 'Das hintere Knie am Boden, die Hüfte sinkt tief nach vorn unten, der Oberkörper bleibt aufrecht.',
  },
  graetsche: {
    name: 'Grätsche', art: 'grundlage', werte: ['beweglichkeit'], schranke: { sek: 30 }, zusatz: 'Ellbogen am Boden',
    text: 'Im Sitzen die Beine weit gegrätscht und gestreckt, der Oberkörper nach vorn, bis die Ellbogen am Boden liegen.',
  },
  spagat: {
    name: 'Spagat', art: 'meilenstein', werte: ['beweglichkeit'], schranke: { sek: 30 }, zusatz: 'je Seite',
    text: 'Ein Bein gestreckt nach vorn, eines nach hinten, die Hüfte gerade und am Boden.',
  },
  schulterbruecke: {
    name: 'Schulterbrücke', art: 'grundlage', werte: ['kraft', 'beweglichkeit'], tageswerk: 'Die Brücke', schranke: { saetze: 3, sek: 30 },
    text: 'In Rückenlage die Füße aufgestellt, die Hüfte hoch, bis Knie, Hüfte und Schultern eine Linie bilden.',
  },
  'hohe-bruecke': {
    name: 'Brücke', art: 'meilenstein', werte: ['beweglichkeit', 'kraft'], schranke: { sek: 30 },
    text: 'Hände neben den Ohren, Füße aufgestellt: hochdrücken, bis die Arme gestreckt sind und der Körper einen Bogen bildet.',
  },
  'bruecke-stand': {
    name: 'Brücke aus dem Stand', art: 'meilenstein', werte: ['beweglichkeit', 'kraft'], koennen: true, schranke: { wdh: 1 },
    text: 'Aus dem Stand kontrolliert nach hinten in die Brücke sinken, die Hände setzen weich auf.',
  },

  // --- auf den Händen --------------------------------------------------------------
  kraehe: {
    name: 'Krähe', art: 'technik', werte: ['kraft', 'gelassenheit'], schranke: { sek: 20 },
    text: 'Aus der Hocke die Knie an die Oberarme, das Gewicht nach vorn, bis beide Füße schweben.',
  },
  'handstand-wand': {
    name: 'Handstand an der Wand', art: 'grundlage', werte: ['kraft'], schranke: { sek: 60 },
    text: 'Bauch zur Wand, die Hände nah an der Wand, der Körper gestreckt, nur die Zehen berühren sie.',
  },
  'handstand-frei': {
    name: 'Freier Handstand', art: 'meilenstein', werte: ['kraft', 'gelassenheit'], koennen: true, schranke: { sek: 10 },
    text: 'Ohne Wand und ohne zu laufen im Handstand stehen. Gezählt wird ab dem Moment, in dem er ruhig steht.',
  },
  'handstand-30': {
    name: 'Handstand 30 s', art: 'meilenstein', werte: ['kraft', 'gelassenheit'], koennen: true, schranke: { sek: 30 },
    text: 'Dreißig Sekunden frei im Handstand stehen, ohne zu laufen.',
  },
  'handstand-druecken': {
    name: 'In den Handstand drücken', art: 'wipfel', werte: ['kraft', 'beweglichkeit'], koennen: true, schranke: { wdh: 1 },
    text: 'Aus dem Stand mit gegrätschten Beinen ohne Schwung und ohne Sprung langsam in den Handstand heben.',
  },

  // --- Ausdauer ---------------------------------------------------------------------
  'gehen-30min': {
    name: '30 min zügig gehen', art: 'grundlage', werte: ['ausdauer'], schranke: { min: 30 }, zusatz: 'zügig gehen',
    text: 'Eine halbe Stunde ohne Pause so zügig gehen, dass der Atem deutlich schneller geht, Sprechen aber möglich bleibt.',
  },
  'lauf-20min': {
    name: '20 min laufen', art: 'meilenstein', werte: ['ausdauer'], schranke: { min: 20 }, zusatz: 'laufen ohne Gehpause',
    text: 'Zwanzig Minuten am Stück laufen, in einem Tempo, das sich halten lässt.',
  },
  'lauf-30min': {
    name: '30 min laufen', art: 'meilenstein', werte: ['ausdauer'], schranke: { min: 30 }, zusatz: 'laufen ohne Gehpause',
    text: 'Eine halbe Stunde am Stück laufen, ohne zu gehen.',
  },
  'seil-3min': {
    name: 'Seil 3 min', art: 'grundlage', werte: ['ausdauer'], schranke: { min: 3 }, zusatz: 'Seilspringen ohne Fehler',
    text: 'Drei Minuten am Stück springen, ohne im Seil hängen zu bleiben.',
  },
};
