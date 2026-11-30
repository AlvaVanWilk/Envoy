// Talentbaum: all sports, in their order around the crown (neighbours share
// the most), built into trees once.

import { GEMEINSAM } from './gemeinsam.js';
import { buildTree, sharedPlaces, crownLayout } from './tree.js';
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
];

let built = null;
export function talentTrees() {
  if (!built) {
    const trees = SPORTARTEN.map((sport) => buildTree(sport, GEMEINSAM));
    built = { trees, byId: new Map(trees.map((tree) => [tree.sport.id, tree])), places: sharedPlaces(trees), crown: crownLayout(trees) };
  }
  return built;
}
