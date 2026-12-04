// What the hero can do in the world, derived from the four stats, the
// abilities of worn equipment and the Kniffe he carries (see kniffe.js).
// Neither ever raises a stat; they only add abilities such as extra damage
// or dodging.

import {
  STAT_IDS, STAMINA_BASE, STAMINA_PER_AUSDAUER, STAMINA_REFILL_HOURS,
  STAMINA_BONUS_PER_GELASSENHEIT, WORK_TEMPO_PER_AUSDAUER,
} from '../config.js';
import { facilityNow } from './camp.js';
import { wornKniffe } from './kniffe.js';

const EMPTY = { schaden: 0, treffer: 0, ausweichen: 0, beruhigen: 0, reise: 0, erholung: 0, glueck: 0 };

function addEffects(total, effects) {
  for (const [key, value] of Object.entries(effects || {})) total[key] = (total[key] || 0) + value;
  return total;
}

// All abilities: those of the clothes, and those of the Kniffe carried
// (kunst: the moves of their own in a fight, [{ kunst, name }]).
export function effects(world, catalog) {
  const total = clothingEffects(world, catalog);
  const kniffe = wornKniffe(world);
  for (const kniff of kniffe) addEffects(total, kniff.wirkung);
  total.kunst = kniffe.filter((k) => k.kunst).map((k) => ({ kunst: k.kunst, name: k.name }));
  return total;
}

// The abilities of worn items alone: those of the piece (the table) and the
// bonuses of this one piece (its Güte, see bonuses.js).
export function clothingEffects(world, catalog) {
  const total = { ...EMPTY };
  for (const inst of Object.values(world.equipped)) {
    const entry = world.items[inst];
    const item = entry && catalog.itemById.get(entry.id);
    if (item) {
      addEffects(total, item.effekt);
      addEffects(total, entry.bonus);
    }
  }
  return total;
}

// Average of the four stats: how strong the hero is overall.
export function heroPower(stats) {
  return STAT_IDS.reduce((sum, id) => sum + stats[id].level, 0) / STAT_IDS.length;
}

export function maxStamina(stats) {
  return STAMINA_BASE + STAMINA_PER_AUSDAUER * stats.ausdauer.level;
}

export function staminaPerHour(stats, fx) {
  const speed = 1 + STAMINA_BONUS_PER_GELASSENHEIT * stats.gelassenheit.level + fx.erholung / 100;
  return (maxStamina(stats) / STAMINA_REFILL_HOURS) * speed;
}

// How fast the Envoy works (since 5.37, when Energie went): 1 at the start,
// more with Ausdauer, with „Tempo“ on the clothes and Kniffe (fx.erholung,
// in percent) and with a Schlafplatz (its `bonus`, in percent: well rested).
// The time of a piece of work is divided by it.
export function workTempo(ctx) {
  const bed = ctx.world ? facilityNow(ctx.world, ctx.catalog, 'schlafplatz') : null;
  return (1 + WORK_TEMPO_PER_AUSDAUER * (ctx.stats.ausdauer.level - 1))
    * (1 + (ctx.fx?.erholung || 0) / 100)
    * (1 + (bed?.bonus || 0) / 100);
}

// The Energie of the time before 5.37 (see RULE_SETS), for the events of then:
// the bar refills over time. Returns the value at time t. A bar that is full
// or over-full (the Schlafplatz adds energy beyond the end of the bar) does
// not change by itself.
export function staminaAt(world, t, stats, fx) {
  const max = maxStamina(stats);
  if (world.stamina.value >= max) return world.stamina.value;
  const hours = Math.max(0, t - world.stamina.at) / 3600000;
  return Math.min(max, world.stamina.value + hours * staminaPerHour(stats, fx));
}

// What the Schlafplatz adds each morning, in Energie (once a day, over the end of the bar).
export function sleepBonus(world, catalog, stats) {
  const row = facilityNow(world, catalog, 'schlafplatz');
  return row ? Math.round((maxStamina(stats) * row.bonus) / 100) : 0;
}

// Hours until the bar is full again.
export function hoursUntilFull(world, t, stats, fx) {
  const missing = maxStamina(stats) - staminaAt(world, t, stats, fx);
  return missing <= 0 ? 0 : missing / staminaPerHour(stats, fx);
}

// Values used in a fight against a monster.
export function fighter(stats, fx, monster) {
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const agilityGap = stats.beweglichkeit.level - monster.gewandtheit;
  const life = 8 + 3 * stats.ausdauer.level;
  return {
    life,
    full: life,
    damage: 1 + Math.round(0.6 * stats.kraft.level) + fx.schaden,
    hit: clamp(0.65 + 0.04 * agilityGap + fx.treffer / 100, 0.15, 0.95),
    dodge: clamp(0.08 + 0.03 * agilityGap + fx.ausweichen / 100, 0, 0.6),
    calm: monster.calmable
      ? clamp(0.04 + 0.04 * (stats.gelassenheit.level - monster.stufe) + fx.beruhigen / 100, 0, 0.5)
      : 0,
    luck: fx.glueck,
    arts: fx.kunst || [],
  };
}

// Chance to pass a check of the given stat against a difficulty.
export function checkChance(statLevel, difficulty, luck = 0) {
  return Math.min(0.95, Math.max(0.05, 0.6 + 0.08 * (statLevel - difficulty) + luck / 400));
}
