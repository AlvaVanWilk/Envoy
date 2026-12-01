// Talentbaum: the sports, in the order they stand around the crown.
//
// A sport is written as one file in sportarten/ (see tree.js for how).
// Talents several sports share stand in gemeinsam.js.

import { buildTree } from './tree.js';
import { GEMEINSAM } from './gemeinsam.js';
import yoga from './sportarten/yoga.js';
import calisthenics from './sportarten/calisthenics.js';
import bouldern from './sportarten/bouldern.js';
import geraete from './sportarten/geraete.js';
import kettlebell from './sportarten/kettlebell.js';
import joggen from './sportarten/joggen.js';
import wandern from './sportarten/wandern.js';
import ebike from './sportarten/ebike.js';
import schwimmen from './sportarten/schwimmen.js';
import tennis from './sportarten/tennis.js';
import ropeskipping from './sportarten/ropeskipping.js';
import skateboard from './sportarten/skateboard.js';
import meditation from './sportarten/meditation.js';

export const SPORTARTEN = [
  yoga,
  calisthenics,
  bouldern,
  geraete,
  kettlebell,
  joggen,
  wandern,
  ebike,
  schwimmen,
  tennis,
  ropeskipping,
  skateboard,
  meditation,
];

// All trees, and where every talent stands: Map id → [{ tree, node }]
// (a shared talent stands in several trees).
export function talentTrees() {
  const trees = SPORTARTEN.map((sport) => buildTree(sport, GEMEINSAM));
  const places = new Map();
  for (const tree of trees) {
    for (const node of tree.nodes) {
      if (!places.has(node.id)) places.set(node.id, []);
      places.get(node.id).push({ tree, node });
    }
  }
  return { trees, places };
}
