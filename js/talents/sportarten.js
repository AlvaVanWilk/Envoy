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
import schwimmen from './sportarten/schwimmen.js';
import wandern from './sportarten/wandern.js';
import bouldern from './sportarten/bouldern.js';
import boxen from './sportarten/boxen.js';
import taichi from './sportarten/taichi.js';
import badminton from './sportarten/badminton.js';
import eislaufen from './sportarten/eislaufen.js';
import slackline from './sportarten/slackline.js';
import parkour from './sportarten/parkour.js';
import tischtennis from './sportarten/tischtennis.js';
import tennis from './sportarten/tennis.js';

export const SPORTARTEN = [
  taichi,
  yoga,
  calisthenics,
  kettlebell,
  bouldern,
  parkour,
  skateboard,
  inline,
  eislaufen,
  schwimmen,
  ebike,
  wandern,
  joggen,
  ropeskipping,
  boxen,
  tischtennis,
  tennis,
  badminton,
  slackline,
];

let built = null;
export function talentTrees() {
  if (!built) {
    const trees = SPORTARTEN.map((sport) => buildTree(sport, GEMEINSAM));
    built = { trees, byId: new Map(trees.map((tree) => [tree.sport.id, tree])), places: sharedPlaces(trees), crown: crownLayout(trees) };
  }
  return built;
}
