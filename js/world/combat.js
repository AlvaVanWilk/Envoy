// A fight is rolled round by round, as the specification says.
// Each round: with Gelassenheit the hero may calm a spirit (it dissolves),
// otherwise the hero strikes (Beweglichkeit to hit, Kraft for damage),
// then the spirit strikes back (Beweglichkeit to dodge). Ausdauer gives life.
//
// The Kniffe the hero carries can bring moves of their own (hero.arts, see
// kniffe.js); a round in which one acted names it (round.kniff):
//   ersterSchlag  the first blow hits for sure, twice as hard
//   festhalten    after a hit, one time in four the spirit cannot strike back
//   standhalten   once a fight, a blow that would fell him leaves him with 1
//   lernen        every miss makes the next blow likelier to hit (+10 points)
//   konter        after dodging, the next blow that hits is half as hard again
//   durchatmen    once a fight, below half his life, he gets a quarter of it back

import { randomInt } from './rng.js';

const MAX_ROUNDS = 12;
const MONSTER_HIT = 0.75;
const HOLD_CHANCE = 0.25;
const LEARN_STEP = 0.1;
const COUNTER = 1.5;
const BREATH = 0.25;

// hero: result of fighter() plus the life left from an earlier fight.
export function fight(hero, monster, rng) {
  const rounds = [];
  const art = (kunst) => (hero.arts || []).find((a) => a.kunst === kunst) || null;
  const first = art('ersterSchlag');
  const hold = art('festhalten');
  const stand = art('standhalten');
  const learn = art('lernen');
  const counter = art('konter');
  const breath = art('durchatmen');
  const full = hero.full || hero.life;
  let heroLife = hero.life;
  let dodgedBefore = false;
  let breathed = false;
  let monsterLife = monster.leben;
  let hitChance = hero.hit;
  let stood = false;

  for (let n = 1; n <= MAX_ROUNDS; n += 1) {
    const round = { n };
    if (breath && !breathed && heroLife > 0 && heroLife < full / 2) {
      heroLife = Math.min(full, heroLife + Math.max(1, Math.round(full * BREATH)));
      breathed = true;
      round.kniff = breath.name;
    }
    if (hero.calm > 0 && rng() < hero.calm) {
      round.calm = true;
      round.heroLife = heroLife;
      round.monsterLife = monsterLife;
      rounds.push(round);
      return { result: 'calmed', rounds, heroLife };
    }

    if (first && n === 1) {
      round.hit = 2 * (hero.damage + randomInt(rng, 0, 2));
      round.kniff = first.name;
    } else {
      round.hit = rng() < hitChance ? hero.damage + randomInt(rng, 0, 2) : 0;
    }
    if (counter && dodgedBefore && round.hit > 0) {
      round.hit = Math.round(round.hit * COUNTER);
      round.kniff = counter.name;
    }
    if (learn && round.hit === 0) {
      hitChance = Math.min(0.95, hitChance + LEARN_STEP);
      round.kniff = learn.name;
    }
    monsterLife = Math.max(0, monsterLife - round.hit);
    if (monsterLife > 0) {
      if (hold && round.hit > 0 && rng() < HOLD_CHANCE) {
        round.held = true;
        round.kniff = hold.name;
        round.taken = 0;
      } else {
        const strikes = rng() < MONSTER_HIT;
        const dodged = strikes && rng() < hero.dodge;
        round.dodged = dodged;
        round.taken = strikes && !dodged ? monster.kraft + randomInt(rng, 0, 1) : 0;
      }
      dodgedBefore = Boolean(round.dodged);
      if (stand && !stood && round.taken >= heroLife && heroLife > 1) {
        round.taken = heroLife - 1;
        round.kniff = stand.name;
        stood = true;
      }
      heroLife = Math.max(0, heroLife - round.taken);
    }
    round.heroLife = heroLife;
    round.monsterLife = monsterLife;
    rounds.push(round);

    if (monsterLife === 0) return { result: 'won', rounds, heroLife };
    if (heroLife === 0) return { result: 'lost', rounds, heroLife };
  }
  // Nobody gave in: the hero withdraws, exhausted.
  return { result: 'lost', rounds, heroLife };
}
