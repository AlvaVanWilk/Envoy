// Loads the catalogs. The JSON files are generated from the spreadsheets
// in data/ by tools/convert_data.py.

import { DATA_FILES, STAT_IDS, versioned } from './config.js';
import { withWege } from './world/wege.js';

// Texts of quests that still speak of Energie in the table (welt.xlsx is the
// user's source and is not written into): since 5.37 nothing costs Energie.
// An entry here goes once the table says the same.
const QUEST_TEXTS = {
  'q-lagerfeuer': 'Dein Envoy braucht Steine und Pilzholz für das Lagerfeuer. Das kannst du immer in der Gegend sammeln.\nSammle mit deinem Envoy 8 Steine und 2 Pilzholz, damit er ein Lagerfeuer errichten kann.',
};
const withTexts = (quests) => quests.map((q) => (QUEST_TEXTS[q.id] && q.text.includes('Energie') ? { ...q, text: QUEST_TEXTS[q.id] } : q));

const EMPTY_WORLD = { places: [], monsters: [], quests: [], camp: { stages: [], facilities: [], pictures: {}, layers: [] }, deko: [] };

// The picture fields of a list, with the app version added (see versioned).
function withVersions(list, fields) {
  return list.map((entry) => {
    const copy = { ...entry };
    for (const field of fields) if (copy[field]) copy[field] = versioned(copy[field]);
    // the other figures' own versions: { zweite: path }; a cut-out of the camp picture by time of day: { tag: path }
    for (const field of ['figuren', 'icons', 'bilder']) {
      if (copy[field]) copy[field] = Object.fromEntries(Object.entries(copy[field]).map(([f, path]) => [f, versioned(path)]));
    }
    return copy;
  });
}

// Each area is one unit: its exercises in the order of `teil`, each with its
// stages (the rows of the table, by `stufe`) and for whom it is (`alter`:
// [from, to], to null: no end; see exercisesFor in tasks.js). Exercises of
// one group (column `gruppe`) are one exercise here: each stage has all of
// them as choices, and the app picks one each day (see tasks.js).
// -> { kraft: [{ key, teil, alter, stages: [row, …], choices: [[row, …], …] }, …], … }
function unitsOf(exercises) {
  const units = {};
  for (const stat of STAT_IDS) {
    const byKey = new Map();
    for (const row of exercises.filter((x) => x.stat === stat)) {
      if (!byKey.has(row.uebung)) byKey.set(row.uebung, { key: row.uebung, teil: row.teil, alter: row.alter || null, stages: [], choices: [] });
      const exercise = byKey.get(row.uebung);
      if (!exercise.choices[row.stufe - 1]) exercise.choices[row.stufe - 1] = [];
      exercise.choices[row.stufe - 1].push(row);
    }
    for (const exercise of byKey.values()) {
      exercise.choices = exercise.choices.filter(Boolean);
      exercise.stages = exercise.choices.map((rows) => rows[0]);
    }
    units[stat] = [...byKey.values()].sort((a, b) => a.teil - b.teil);
  }
  return units;
}

export function buildCatalog(exerciseData, equipmentData, worldData = EMPTY_WORLD) {
  const exercises = withVersions(exerciseData.exercises || [], ['skizze']).map((row) => ({
    ...row,
    // a part of the time with a moving figure of its own (the Hampel-Runden)
    phasen: (row.phasen || []).map((p) => (p.skizze ? { ...p, skizze: versioned(p.skizze) } : p)),
  }));
  const equipment = withVersions(equipmentData.equipment || [], ['figur', 'icon']);
  const given = { ...EMPTY_WORLD, ...worldData };
  const camp = { stages: [], facilities: [], pictures: {}, layers: [], ...given.camp };
  const world = {
    ...given,
    monsters: withVersions(given.monsters, ['bild']),
    quests: withTexts(given.quests || []),
    camp: { ...camp, layers: withVersions(camp.layers, ['bild']) },
    deko: withVersions(given.deko || [], ['icon', 'bild']),
  };
  const byId = (list) => new Map(list.map((x) => [x.id, x]));
  return {
    exercises,
    units: unitsOf(exercises),
    equipment,
    exerciseById: byId(exercises),
    itemById: byId(equipment),
    places: world.places,
    placeById: byId(world.places),
    monsters: world.monsters,
    monsterById: byId(world.monsters),
    quests: world.quests,
    questById: byId(world.quests),
    camp: world.camp,
    deko: world.deko,
    dekoById: byId(world.deko),
    generated: exerciseData.generated || null,
  };
}

async function fetchJson(url) {
  const response = await fetch(url, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response.json();
}

// With the places the Prüfungen of the Talentbaum open (see world/wege.js).
export async function loadCatalog() {
  const [exerciseData, equipmentData, worldData] = await Promise.all([
    fetchJson(DATA_FILES.exercises),
    fetchJson(DATA_FILES.equipment),
    fetchJson(DATA_FILES.world),
  ]);
  return buildCatalog(exerciseData, equipmentData, withWege(worldData));
}
