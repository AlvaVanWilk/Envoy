// Talentbaum: all sports, in their order around the crown (neighbours share
// the most), built into trees once.

import { GEMEINSAM } from './gemeinsam.js';
import { buildTree, sharedPlaces, crownLayout } from './tree.js';
import kettlebell from './sportarten/kettlebell.js';

export const SPORTARTEN = [
  kettlebell,
];

let built = null;
export function talentTrees() {
  if (!built) {
    const trees = SPORTARTEN.map((sport) => buildTree(sport, GEMEINSAM));
    built = { trees, byId: new Map(trees.map((tree) => [tree.sport.id, tree])), places: sharedPlaces(trees), crown: crownLayout(trees) };
  }
  return built;
}
