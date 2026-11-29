// Talentbaum: talents that several sports share. Each is written once here
// and placed in a sport with { teil: '<id>', nach: [...] }; there the trees
// meet. `tageswerk` names an exercise of the daily tasks (its name in
// uebungen.xlsx) where a talent is that very exercise.

export const GEMEINSAM = {
  // --- Atem und Ruhe ----------------------------------------------------------
  bauchatmung: {
    name: 'Bauchatmung', art: 'grundlage', werte: ['gelassenheit'], tageswerk: 'Ballon-Atmen',
    text: 'Eine Hand liegt auf dem Bauch: Beim Einatmen hebt er sich, beim Ausatmen sinkt er. Die Brust bleibt ruhig.',
    merkmal: 'Der Atem wird von selbst langsamer.',
  },
  'sitzen-stille': {
    name: 'Sitzen in Stille', art: 'technik', werte: ['gelassenheit'], tageswerk: 'Innehalten',
    text: 'Aufrecht und bequem sitzen, die Augen geschlossen, und dem Atem zusehen, wie er kommt und geht.',
    merkmal: 'Gedanken ziehen vorbei, die Aufmerksamkeit kehrt von selbst zum Atem zurück.',
  },
  koerperreise: {
    name: 'Körperreise', art: 'technik', werte: ['gelassenheit'],
    text: 'Die Aufmerksamkeit wandert langsam durch den Körper, von den Zehen bis zum Scheitel, und lässt jede Stelle los.',
    merkmal: 'Am Ende fühlt sich der Körper schwer und warm an.',
  },
  // --- unterwegs ----------------------------------------------------------------
  sprechtempo: {
    name: 'Sprechtempo', art: 'wissen', werte: ['ausdauer', 'gelassenheit'],
    text: 'So locker unterwegs sein, dass ganze Sätze möglich sind. In diesem Tempo wächst die Ausdauer.',
    merkmal: 'Ein Gespräch wäre möglich, ohne nach Luft zu schnappen.',
  },
  'zuegig-gehen': {
    name: 'Zügiges Gehen', art: 'grundlage', werte: ['ausdauer'],
    text: 'Eine halbe Stunde zügig gehen, mit Armschwung und aufrechtem Blick.',
    merkmal: 'Nach dreißig Minuten wäre noch Kraft für mehr.',
  },
  'bergauf-gehen': {
    name: 'Bergauf gehen', art: 'technik', werte: ['ausdauer', 'kraft'],
    text: 'Kleine Schritte im eigenen Takt, die ganze Sohle setzt auf, der Atem bestimmt das Tempo.',
    merkmal: 'Oben ist kein Stehenbleiben nötig, um Luft zu holen.',
  },
  trittsicherheit: {
    name: 'Trittsicherheit', art: 'technik', werte: ['beweglichkeit', 'gelassenheit'],
    text: 'Auf Wurzeln, Geröll und schmalen Wegen sicher auftreten: Der ganze Fuß setzt auf, der Blick liest den Weg voraus.',
    merkmal: 'Auch auf unebenem Boden bleibt der Schritt gleichmäßig.',
  },
  'tour-planen': {
    name: 'Tour planen', art: 'wissen', werte: ['gelassenheit'],
    text: 'Strecke, Höhenmeter, Wetter, Einkehr und einen kürzeren Rückweg vorher kennen.',
    merkmal: 'Unterwegs gibt es keine Überraschung, die nicht eingeplant war.',
  },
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
  'hoher-stuetz': {
    name: 'Hoher Stütz', art: 'grundlage', werte: ['kraft'],
    text: 'Liegestützposition mit gestreckten Armen: Die Hände drücken den Boden weg, der obere Rücken wird breit.',
    merkmal: 'Zwischen den Schulterblättern hängt nichts durch.',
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
  // --- auf den Händen ---------------------------------------------------------
  kraehe: {
    name: 'Krähe', art: 'technik', werte: ['kraft', 'beweglichkeit'],
    text: 'Aus der Hocke stützen die Knie auf die Oberarme, das Gewicht wandert nach vorn, bis die Füße vom Boden schweben.',
    merkmal: 'Der Blick geht nach vorn, die Füße schweben fünf Atemzüge lang.',
  },
  radschlag: {
    name: 'Radschlag', art: 'technik', werte: ['beweglichkeit', 'kraft'],
    text: 'Seitwärts über beide Hände: Hand, Hand, Fuß, Fuß, die Beine weit gegrätscht in der Luft.',
    merkmal: 'Hände und Füße setzen auf einer geraden Linie auf.',
  },
  'handstand-wand': {
    name: 'Handstand an der Wand', art: 'technik', werte: ['kraft', 'beweglichkeit'],
    text: 'Kopfüber auf den Händen, die Wand gibt Halt. Die Arme sind gestreckt, die Schultern schieben zu den Ohren.',
    merkmal: 'Eine halbe Minute steht der Körper lang und ruhig.',
  },
  'handstand-aufschwingen': {
    name: 'Aufschwingen', art: 'technik', werte: ['beweglichkeit', 'gelassenheit'],
    text: 'Aus dem Ausfallschritt schwingt ein Bein nach oben, das andere folgt, bis die Hüfte über den Schultern steht.',
    merkmal: 'Der Schwung ist jedes Mal gleich groß, nicht zu viel und nicht zu wenig.',
  },
  'handstand-frei': {
    name: 'Freier Handstand', art: 'meilenstein', werte: ['beweglichkeit', 'kraft', 'gelassenheit'],
    text: 'Kopfüber auf den Händen stehen, ohne Wand. Die Finger halten das Gleichgewicht.',
    merkmal: 'Zehn Sekunden steht der Handstand, und er endet mit Absicht.',
  },
  // --- Dehnen und Öffnen ------------------------------------------------------
  vorbeuge: {
    name: 'Vorbeuge', art: 'grundlage', werte: ['beweglichkeit'],
    text: 'Aus der Hüfte nach vorn falten, der Rücken lang, die Hände wandern Richtung Boden.',
    merkmal: 'Die Dehnung sitzt in der Beinrückseite, der Nacken hängt locker.',
  },
  'graetsch-vorbeuge': {
    name: 'Grätsch-Vorbeuge', art: 'technik', werte: ['beweglichkeit'],
    text: 'Im Sitzen mit weit gegrätschten Beinen kippt das Becken nach vorn, der Oberkörper sinkt lang zwischen die Beine.',
    merkmal: 'Die Kniescheiben zeigen weiter nach oben, der Rücken bleibt gerade.',
  },
  'tiefer-ausfallschritt': {
    name: 'Tiefer Ausfallschritt', art: 'grundlage', werte: ['beweglichkeit'],
    text: 'Das hintere Knie liegt am Boden, die Hüfte sinkt nach vorn unten und öffnet die Leiste.',
    merkmal: 'Das Becken sinkt gerade nach unten, ohne zur Seite auszuweichen.',
  },
  spagat: {
    name: 'Spagat', art: 'meilenstein', werte: ['beweglichkeit', 'gelassenheit'],
    text: 'Ein Bein nach vorn, eines nach hinten, bis das Becken den Boden erreicht. Beide Hüften zeigen nach vorn.',
    merkmal: 'In der Endlage lässt es sich ruhig atmen.',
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
  froschsprung: {
    name: 'Froschsprung', art: 'technik', werte: ['kraft', 'beweglichkeit'], tageswerk: 'Froschsprünge',
    text: 'Aus der tiefen Hocke weit nach vorn springen und wieder tief und weich landen.',
    merkmal: 'Mehrere Sprünge gehen ineinander über.',
  },
  einbeinstand: {
    name: 'Einbeinstand', art: 'grundlage', werte: ['beweglichkeit', 'gelassenheit'],
    text: 'Auf einem Bein stehen, der Blick ruht auf einem Punkt, der Fuß arbeitet leise.',
    merkmal: 'Eine halbe Minute je Seite, ohne mit den Armen zu rudern.',
  },
};
