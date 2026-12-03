// Wege: places on the map that only open to an Envoy whose person has passed
// a Prüfung of the Talentbaum (a draft, so only in the test copy: app.js adds
// them to the catalog there). The Envoy gets there only because she got
// there herself. Each one opens through more than one sport, so nobody is
// shut out for not doing one of them.
//
// They lie where the map already shows something fitting (mountains, a sea,
// a lake, a gorge, columns; see tools/karte.mjs); the
// picture does not need to change. The places and quests are written like
// those of data/welt.xlsx (see tools/convert_data.py); the condition `talent`
// is met once one of its Prüfungen (`ids`) is passed (see quests.js).
//
// Every Prüfung opens at least one place; they go by what one can do:
//   Klettern     Bouldern, Calisthenics          Steilwand, Adlerhorst
//   Kraft        Gerätetraining, Kettlebell      Verschüttete Treppe, Steintür
//   Ferne        Joggen, Wandern, E-Bike         Hoher Pfad, Ferne Gipfel
//   Wasser       Schwimmen (with Wandern, with Meditation)   Nebelinsel, Versunkene Halle
//   Gewandtheit  Yoga, Skateboard, Rope Skipping, Tennis     Schmaler Grat, Windsteg
//   Stille       Meditation, Yoga                Klause

const quest = (fields) => ({
  monsters: [], conditions: [], speedStats: [], yieldStats: [], consumes: {}, repeatable: true, cooldown: 0, active: true,
  ...fields,
  reward: { splitter: [0, 0], pilzholz: [0, 0], stein: [0, 0], items: [], plans: [], unlocks: [], rest: false, ...fields.reward },
});

const KLETTERN_1 = { type: 'talent', ids: ['bo-p1', 'cali-p1'], text: 'Klettern: die erste Prüfung im Bouldern oder in Calisthenics' };
const KLETTERN_2 = { type: 'talent', ids: ['bo-p2', 'cali-p2'], text: 'Klettern: die zweite Prüfung im Bouldern oder in Calisthenics' };
const KRAFT_1 = { type: 'talent', ids: ['ge-p1', 'kb-p1'], text: 'Kraft: die erste Prüfung im Gerätetraining oder mit der Kettlebell' };
const KRAFT_2 = { type: 'talent', ids: ['ge-p2', 'kb-p2'], text: 'Kraft: die zweite Prüfung im Gerätetraining oder mit der Kettlebell' };
const FERNE_1 = { type: 'talent', ids: ['jog-p1', 'wan-p1', 'eb-p1'], text: 'Ferne: die erste Prüfung im Joggen, Wandern oder auf dem E-Bike' };
const FERNE_2 = { type: 'talent', ids: ['jog-p2', 'wan-p2', 'eb-p2'], text: 'Ferne: die zweite Prüfung im Joggen, Wandern oder auf dem E-Bike' };
const WASSER_1 = { type: 'talent', ids: ['schw-p1', 'wan-p1'], text: 'Wasser: die erste Prüfung im Schwimmen, oder im Wandern für den langen Weg über die Sandbank' };
const WASSER_2 = { type: 'talent', ids: ['schw-p2', 'med-p2'], text: 'Tiefe: die zweite Prüfung im Schwimmen oder in der Meditation' };
const GEWANDT_1 = { type: 'talent', ids: ['yoga-p1', 'sk-p1', 'rs-p1', 'te-p1'], text: 'Gewandtheit: die erste Prüfung im Yoga, Skateboard, Rope Skipping oder Tennis' };
const GEWANDT_2 = { type: 'talent', ids: ['yoga-p2', 'sk-p2', 'rs-p2', 'te-p2'], text: 'Gewandtheit: die zweite Prüfung im Yoga, Skateboard, Rope Skipping oder Tennis' };
const STILLE_1 = { type: 'talent', ids: ['med-p1', 'yoga-p1'], text: 'Stille: die erste Prüfung in der Meditation oder im Yoga' };
const BRUECKE = { type: 'quest', id: 'q-bruecke' };
const LOW = ['schwerer-schatten', 'glutfresser', 'nachtmahr'];
const HIGH = ['nachtmahr', 'aschenkoenigin', 'die-leere'];

export const WEGE = {
  places: [
    {
      id: 'steilwand', name: 'Die Steilwand', region: 'Nebelmark', x: 57, y: 9, typ: 'wild', encounters: true,
      monsters: ['gruebelkraehe', 'schwerer-schatten', 'glutfresser'], unlock: [KLETTERN_1],
      text: 'Grauer Fels, senkrecht, oben Nester. Hinauf kommt nur, wer klettern kann.',
    },
    {
      id: 'adlerhorst', name: 'Der Adlerhorst', region: 'Aschenland', x: 81, y: 20, typ: 'wild', encounters: true,
      monsters: ['echo', 'nachtmahr', 'aschenkoenigin'], unlock: [KLETTERN_2, { type: 'quest', id: 'q-bruecke' }],
      text: 'Ein Felsvorsprung über dem Aschenland, nur über einen Überhang zu erreichen. Von hier sieht man alles.',
    },
    {
      id: 'verschuettet', name: 'Die verschüttete Treppe', region: 'Trümmerebene', x: 7, y: 64, typ: 'ort', encounters: false,
      monsters: [], unlock: [KRAFT_1],
      text: 'Zwischen den Säulen führt eine Treppe in die Tiefe, unter Blöcken, die keiner bewegen kann. Fast keiner.',
    },
    {
      id: 'steintuer', name: 'Die Steintür', region: 'Nebelmark', x: 35, y: 57, typ: 'wild', encounters: true,
      monsters: HIGH, unlock: [KRAFT_2],
      text: 'Ein Hügel mit einer Tür aus einem einzigen Stein. Sie öffnet sich nur, wenn man sie hebt.',
    },
    {
      id: 'hoherpfad', name: 'Der Hohe Pfad', region: 'Nordland', x: 86, y: 14, typ: 'wild', encounters: true,
      monsters: LOW, unlock: [FERNE_1, BRUECKE],
      text: 'Ein schmaler Weg durch die Berge des Nordens, so lang, dass niemand ihn an einem Tag schafft. Fast niemand.',
    },
    {
      id: 'ferngipfel', name: 'Die fernen Gipfel', region: 'Aschenland', x: 80, y: 80, typ: 'wild', encounters: true,
      monsters: HIGH, unlock: [FERNE_2, BRUECKE],
      text: 'Ganz im Süden, hinter allem. Wer hier ankommt, ist weiter gegangen als je zuvor.',
    },
    {
      id: 'nebelinsel', name: 'Die Nebelinsel', region: 'Nebelmeer', x: 6, y: 91, typ: 'wild', encounters: true,
      monsters: LOW, unlock: [WASSER_1],
      text: 'Ein Fels im Nebelmeer. Hinüber kommt, wer schwimmen kann, oder wer bei Ebbe den langen Weg über die Sandbank geht.',
    },
    {
      id: 'versunken', name: 'Die versunkene Halle', region: 'Nebelmark', x: 53.5, y: 86, typ: 'ort', encounters: false,
      monsters: [], unlock: [WASSER_2],
      text: 'Auf dem Grund des Mondsees steht eine Halle. Hinunter kommt nur, wer lange und ruhig den Atem hält.',
    },
    {
      id: 'grat', name: 'Der schmale Grat', region: 'Nebelmark', x: 46, y: 7, typ: 'wild', encounters: true,
      monsters: LOW, unlock: [GEWANDT_1],
      text: 'Ein Kamm zwischen zwei Gipfeln, kaum breiter als ein Fuß. Links und rechts nur Nebel.',
    },
    {
      id: 'windsteg', name: 'Der Windsteg', region: 'Grenzland', x: 66, y: 22, typ: 'wild', encounters: true,
      monsters: HIGH, unlock: [GEWANDT_2],
      text: 'Ein Seil über die Schlucht, ganz oben im Norden. Der Wind zerrt daran. Wer hinüber will, braucht leichte Füße.',
    },
    {
      id: 'klause', name: 'Die Klause', region: 'Trümmerebene', x: 21, y: 18, typ: 'ort', encounters: false,
      monsters: [], unlock: [STILLE_1],
      text: 'Eine Hütte aus Stein zwischen den Gipfeln. Drinnen ist es so still, dass man das eigene Herz hört.',
    },
  ],
  quests: [
    quest({
      id: 'q-wand-splitter', name: 'Splitter in der Wand', place: 'steilwand', kind: 'erkunden', cost: 15, cooldown: 1,
      text: 'In den Rissen der Wand glimmt es. Wer hinaufkommt, kann es herausbrechen.',
      speedStats: ['kraft', 'beweglichkeit'], yieldStats: ['kraft'], reward: { splitter: [40, 50] },
    }),
    quest({
      id: 'q-wand-fels', name: 'Fels aus der Wand', place: 'steilwand', kind: 'sammeln', cost: 10,
      text: 'Lose Platten, vom Frost gelöst. Fester als alles aus dem Steinbruch.',
      speedStats: ['kraft'], yieldStats: ['kraft'], reward: { stein: [40, 48] },
    }),
    quest({
      id: 'q-wand-nest', name: 'Das verlassene Nest', place: 'steilwand', kind: 'erkunden', cost: 20, repeatable: false,
      text: 'Ganz oben, unter einem Dach aus Fels, liegt ein Nest, so groß wie ein Lager. Leer, bis auf das, was jemand dort versteckt hat.',
      speedStats: ['beweglichkeit'], reward: { splitter: [100, 100] },
    }),
    quest({
      id: 'q-horst-blick', name: 'Der Blick vom Horst', place: 'adlerhorst', kind: 'erkunden', cost: 30, cooldown: 1,
      text: 'Von hier oben sieht man, wo sich die Geister sammeln. Und was sie liegen lassen.',
      speedStats: ['gelassenheit'], yieldStats: ['gelassenheit'], reward: { splitter: [90, 110] },
    }),
    quest({
      id: 'q-horst', name: 'Im Adlerhorst', place: 'adlerhorst', kind: 'hoehle', cost: 25, cooldown: 2,
      text: 'In den Nischen unter dem Vorsprung hausen drei Geister. Wie weit der Envoy kommt, hängt an den Werten.',
      monsters: ['echo', 'glutfresser', 'nachtmahr'], reward: { splitter: [150, 150] },
    }),
    quest({
      id: 'q-treppe-bloecke', name: 'Die Blöcke heben', place: 'verschuettet', kind: 'erkunden', cost: 20, repeatable: false,
      text: 'Block für Block zur Seite, bis die Treppe frei ist. Unten liegt, was jemand vor langer Zeit vergessen hat.',
      speedStats: ['kraft'], yieldStats: ['kraft'], reward: { splitter: [90, 90], stein: [20, 20] },
    }),
    quest({
      id: 'q-treppe-stein', name: 'Steine aus dem Schutt', place: 'verschuettet', kind: 'sammeln', cost: 10,
      text: 'Der Schutt ist voller behauener Steine. Man muss sie nur tragen können.',
      speedStats: ['kraft'], yieldStats: ['kraft'], reward: { stein: [40, 50] },
    }),
    quest({
      id: 'q-tuer', name: 'Hinter der Steintür', place: 'steintuer', kind: 'hoehle', cost: 25, cooldown: 2,
      text: 'Die Tür ist gehoben. Dahinter warten drei Geister, die lange niemand gestört hat.',
      monsters: ['glutfresser', 'nachtmahr', 'aschenkoenigin'], reward: { splitter: [160, 160] },
    }),
    quest({
      id: 'q-tuer-schwelle', name: 'Splitter an der Schwelle', place: 'steintuer', kind: 'erkunden', cost: 15, cooldown: 1,
      text: 'Wo der Stein auf dem Boden lag, glimmt es in den Rillen.',
      speedStats: ['kraft'], yieldStats: ['kraft'], reward: { splitter: [50, 60] },
    }),
    quest({
      id: 'q-pfad', name: 'Den Pfad gehen', place: 'hoherpfad', kind: 'erkunden', cost: 30, cooldown: 1,
      text: 'Von einem Ende zum anderen, ohne umzukehren. Unterwegs liegt, was andere auf halbem Weg zurückgelassen haben.',
      speedStats: ['ausdauer'], yieldStats: ['ausdauer'], reward: { splitter: [80, 100] },
    }),
    quest({
      id: 'q-pfad-ende', name: 'Das Ende des Pfads', place: 'hoherpfad', kind: 'erkunden', cost: 40, repeatable: false,
      text: 'Wo der Pfad aufhört, steht ein Stein mit Namen. Es ist Platz für einen weiteren.',
      speedStats: ['ausdauer'], reward: { splitter: [150, 150] },
    }),
    quest({
      id: 'q-gipfel', name: 'Auf den fernsten Gipfel', place: 'ferngipfel', kind: 'erkunden', cost: 45, cooldown: 1,
      text: 'Ein langer Tag hinauf. Von oben sieht man das Lager, klein wie ein Funken.',
      speedStats: ['ausdauer'], yieldStats: ['ausdauer'], reward: { splitter: [140, 170] },
    }),
    quest({
      id: 'q-gipfel-feuer', name: 'Ein Feuer am Ende der Welt', place: 'ferngipfel', kind: 'erkunden', cost: 30, repeatable: false,
      text: 'Ganz oben ein Feuer anzünden, das man bis zum Lager sieht.',
      consumes: { pilzholz: 10 }, reward: { splitter: [220, 220] },
    }),
    quest({
      id: 'q-insel', name: 'Um die Insel', place: 'nebelinsel', kind: 'erkunden', cost: 15, cooldown: 1,
      text: 'Die Flut spült ans Ufer, was im Nebelmeer treibt.',
      speedStats: ['ausdauer'], yieldStats: ['gelassenheit'], reward: { splitter: [45, 55] },
    }),
    quest({
      id: 'q-insel-wrack', name: 'Das Wrack', place: 'nebelinsel', kind: 'erkunden', cost: 20, repeatable: false,
      text: 'Auf der anderen Seite der Insel liegt ein Boot, halb im Sand. Wer es gefahren hat, ist lange fort.',
      reward: { splitter: [100, 100], pilzholz: [20, 20] },
    }),
    quest({
      id: 'q-halle', name: 'In die versunkene Halle', place: 'versunken', kind: 'hoehle', cost: 25, cooldown: 2,
      text: 'Unter Wasser bewegen sich die Geister langsam. Der Envoy auch. Wer ruhig bleibt, kommt weit.',
      monsters: ['echo', 'nachtmahr', 'die-leere'], reward: { splitter: [170, 170] },
    }),
    quest({
      id: 'q-halle-grund', name: 'Was auf dem Grund liegt', place: 'versunken', kind: 'erkunden', cost: 20, cooldown: 1,
      text: 'Zwischen den Säulen liegen Splitter, die nie jemand aufgehoben hat.',
      speedStats: ['gelassenheit'], yieldStats: ['gelassenheit'], reward: { splitter: [70, 80] },
    }),
    quest({
      id: 'q-grat', name: 'Über den Grat', place: 'grat', kind: 'erkunden', cost: 15, cooldown: 1,
      text: 'Ein Fuß vor den anderen, und nicht nach unten sehen. In den Ritzen glimmt es.',
      speedStats: ['beweglichkeit'], yieldStats: ['beweglichkeit'], reward: { splitter: [40, 50] },
    }),
    quest({
      id: 'q-grat-mitte', name: 'Die Mitte des Grats', place: 'grat', kind: 'erkunden', cost: 20, repeatable: false,
      text: 'Genau in der Mitte steht ein Stein, auf dem jemand gesessen hat. Lange.',
      reward: { splitter: [100, 100] },
    }),
    quest({
      id: 'q-steg', name: 'Über den Windsteg', place: 'windsteg', kind: 'erkunden', cost: 25, cooldown: 1,
      text: 'Hinüber und zurück, während der Wind am Seil zerrt.',
      speedStats: ['beweglichkeit'], yieldStats: ['beweglichkeit'], reward: { splitter: [80, 100] },
    }),
    quest({
      id: 'q-steg-nest', name: 'Was am Seil hängt', place: 'windsteg', kind: 'erkunden', cost: 30, repeatable: false,
      text: 'Mitten über der Schlucht hängt ein Beutel am Seil. Wer ihn holen will, muss loslassen können.',
      reward: { splitter: [180, 180] },
    }),
    quest({
      id: 'q-klause', name: 'In der Klause sitzen', place: 'klause', kind: 'erkunden', cost: 15, cooldown: 1,
      text: 'Eine Weile nichts tun. Danach liegt etwas da, wo vorher nichts war.',
      speedStats: ['gelassenheit'], yieldStats: ['gelassenheit'], reward: { splitter: [40, 50] },
    }),
    quest({
      id: 'q-klause-glocke', name: 'Die Glocke der Klause', place: 'klause', kind: 'erkunden', cost: 20, repeatable: false,
      text: 'Über der Tür hängt eine Glocke ohne Klöppel. Sie klingt, wenn man lange genug still ist.',
      reward: { splitter: [100, 100] },
    }),
  ],
};

// The world of the tables with the Wege added.
export function withWege(world) {
  return { ...world, places: [...world.places, ...WEGE.places], quests: [...world.quests, ...WEGE.quests] };
}
