// Talentbaum: all sports, in their order around the crown (neighbours share
// the most), built into trees once.

import { GEMEINSAM } from './gemeinsam.js';
import { buildTree, sharedPlaces, crownLayout } from './tree.js';
import yoga from './sportarten/yoga.js';
import calisthenics from './sportarten/calisthenics.js';
import kettlebell from './sportarten/kettlebell.js';
import skateboard from './sportarten/skateboard.js';
import inline from './sportarten/inline.js';
import ebike from './sportarten/ebike.js';
import joggen from './sportarten/joggen.js';
import ropeskipping from './sportarten/ropeskipping.js';
import tischtennis from './sportarten/tischtennis.js';
import tennis from './sportarten/tennis.js';

export const SPORTARTEN = [
  yoga,
  calisthenics,
  kettlebell,
  skateboard,
  inline,
  ebike,
  joggen,
  ropeskipping,
  tischtennis,
  tennis,
];

let built = null;
export function talentTrees() {
  if (!built) {
    const trees = SPORTARTEN.map((sport) => buildTree(sport, GEMEINSAM));
    built = { trees, byId: new Map(trees.map((tree) => [tree.sport.id, tree])), places: sharedPlaces(trees), crown: crownLayout(trees) };
  }
  return built;
}
