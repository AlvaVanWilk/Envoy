// Wege: places on the map that only open to an Envoy whose person has passed
// a Prüfung of the Talentbaum (a draft, so only in the test copy: app.js adds
// them to the catalog there). The Envoy gets there only because she got
// there herself. Each one opens through more than one sport, so nobody is
// shut out for not doing one of them.
//
// They lie where the map already shows mountains (see tools/karte.mjs); the
// picture does not need to change. The places and quests are written like
// those of data/welt.xlsx (see tools/convert_data.py); the condition `talent`
// is met once one of its Prüfungen (`ids`) is passed (see quests.js).
//
// So far the Wege of one branch: Bouldern (with Calisthenics as the other way up).

const quest = (fields) => ({
  monsters: [], conditions: [], speedStats: [], yieldStats: [], consumes: {}, repeatable: true, cooldown: 0, active: true,
  ...fields,
  reward: { splitter: [0, 0], pilzholz: [0, 0], stein: [0, 0], items: [], plans: [], unlocks: [], rest: false, ...fields.reward },
});

const KLETTERN_1 = { type: 'talent', ids: ['bo-p1', 'cali-p1'], text: 'Klettern: die erste Prüfung im Bouldern oder in Calisthenics' };
const KLETTERN_2 = { type: 'talent', ids: ['bo-p2', 'cali-p2'], text: 'Klettern: die zweite Prüfung im Bouldern oder in Calisthenics' };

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
  ],
};

// The world of the tables with the Wege added.
export function withWege(world) {
  return { ...world, places: [...world.places, ...WEGE.places], quests: [...world.quests, ...WEGE.quests] };
}
