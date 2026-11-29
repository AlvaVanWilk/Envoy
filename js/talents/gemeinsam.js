// Talentbaum: talents that several sports share. Each is written once here
// and placed in a sport with { teil: '<id>', nach: [...] }; there the trees
// meet. `tageswerk` names an exercise of the daily tasks (its name in
// uebungen.xlsx) where a talent is that very exercise.

export const GEMEINSAM = {
  // --- Rumpf, Stütz und Halt ----------------------------------------------
  brett: {
    name: 'Brett', art: 'grundlage', werte: ['kraft'], tageswerk: 'Das Brett',
    text: 'Unterarmstütz: Der Körper bildet eine Linie von den Fersen bis zum Kopf.',
    merkmal: 'Eine halbe Minute bleibt ruhig, der Atem fließt weiter.',
  },
  seitstuetz: {
    name: 'Seitstütz', art: 'grundlage', werte: ['kraft', 'beweglichkeit'], tageswerk: 'Der Seitstütz',
    text: 'Seitlich auf Unterarm oder Hand gestützt, die Hüfte gehoben, der Körper eine Linie.',
    merkmal: 'Beide Seiten halten gleich ruhig.',
  },
  vogelhund: {
    name: 'Vogelhund', art: 'grundlage', werte: ['kraft', 'beweglichkeit'], tageswerk: 'Der Vogelhund',
    text: 'Im Vierfüßlerstand strecken sich ein Arm und das Bein gegenüber, der Rücken bleibt flach wie ein Tisch.',
    merkmal: 'Ein Glas Wasser auf dem Rücken bliebe stehen.',
  },
  schulterbruecke: {
    name: 'Schulterbrücke', art: 'grundlage', werte: ['beweglichkeit', 'kraft'], tageswerk: 'Die Brücke',
    text: 'Aus der Rückenlage hebt sich das Becken, bis Oberschenkel und Oberkörper eine Linie bilden.',
    merkmal: 'Die Arbeit ist im Gesäß zu spüren, nicht im unteren Rücken.',
  },
  'hohe-bruecke': {
    name: 'Hohe Brücke', art: 'meilenstein', werte: ['beweglichkeit', 'kraft'],
    text: 'Aus der Rückenlage drücken Hände und Füße den ganzen Körper in einen Bogen nach oben.',
    merkmal: 'Die Arme sind gestreckt, die Brust schiebt über die Hände.',
  },
  liegestuetz: {
    name: 'Liegestütz', art: 'meilenstein', werte: ['kraft'],
    text: 'Aus dem hohen Stütz senkt sich der Körper als ein Stück bis knapp über den Boden und drückt wieder hoch.',
    merkmal: 'Brust und Hüfte kommen gleichzeitig unten und oben an.',
  },
  haengen: {
    name: 'Hängen', art: 'grundlage', werte: ['kraft'],
    text: 'Mit beiden Händen an der Stange hängen, die Arme lang, die Schultern weit weg von den Ohren.',
    merkmal: 'Eine halbe Minute hält der Griff, ohne dass die Hände aufgehen.',
  },
  klimmzug: {
    name: 'Klimmzug', art: 'meilenstein', werte: ['kraft'],
    text: 'Aus dem langen Hang zieht sich der Körper nach oben, bis das Kinn über der Stange ist, und sinkt geführt zurück.',
    merkmal: 'Der Weg nach unten ist so ruhig wie der Weg nach oben.',
  },
  // --- Beine ----------------------------------------------------------------
  'tiefe-hocke': {
    name: 'Tiefe Hocke', art: 'grundlage', werte: ['beweglichkeit'],
    text: 'Tief in der Hocke sitzen: die Fersen am Boden, die Knie weit, der Rücken lang.',
    merkmal: 'Eine Minute fühlt sich an wie Ausruhen.',
  },
  kniebeuge: {
    name: 'Kniebeuge', art: 'grundlage', werte: ['kraft'],
    text: 'Aus dem Stand tief in die Knie und wieder hoch. Die Fersen bleiben am Boden, die Knie folgen den Zehen.',
    merkmal: 'Zwanzig Wiederholungen laufen gleichmäßig durch.',
  },
  ausfallschritt: {
    name: 'Ausfallschritt', art: 'grundlage', werte: ['kraft', 'beweglichkeit'], tageswerk: 'Ausfallschritte im Wechsel',
    text: 'Ein großer Schritt, beide Knie beugen sich, der Oberkörper bleibt aufrecht. Dann zurück in den Stand.',
    merkmal: 'Das vordere Knie bleibt ruhig über dem Fuß.',
  },
  kosakenbeuge: {
    name: 'Kosakenbeuge', art: 'technik', werte: ['beweglichkeit', 'kraft'],
    text: 'Aus der weiten Grätsche tief zu einer Seite sinken, das andere Bein bleibt gestreckt.',
    merkmal: 'Die Ferse des gebeugten Beins bleibt am Boden.',
  },
  'einbein-kniebeuge': {
    name: 'Einbeinige Kniebeuge', art: 'wipfel', werte: ['kraft', 'beweglichkeit'],
    text: 'Auf einem Bein ganz in die Hocke und wieder hoch, das andere Bein schwebt gestreckt nach vorn.',
    merkmal: 'Unten gibt es einen ruhigen Moment, bevor es wieder hochgeht.',
  },
  einbeinstand: {
    name: 'Einbeinstand', art: 'grundlage', werte: ['beweglichkeit', 'gelassenheit'],
    text: 'Auf einem Bein stehen, der Blick ruht auf einem Punkt, der Fuß arbeitet leise.',
    merkmal: 'Eine halbe Minute je Seite, ohne mit den Armen zu rudern.',
  },
};
