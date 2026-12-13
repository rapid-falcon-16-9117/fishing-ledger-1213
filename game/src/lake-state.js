// Lake state: one mutable ledger for the whole day, plus a seeded RNG so
// demo screenshots are identical on every render.
import { SPECIES_TABLE, priceOfCatch } from './catalog.js';

export function makeSeededRandom(seed) {
  let s = (seed >>> 0) || 1;
  return function nextRandom() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function freshDayLedger() {
  return {
    phase: 'ready',          // ready | casting | waiting | bite | reeling | caught | shop | almanac
    spotIndex: 0, baitIndex: 1, dayNumber: 3, clockMinutes: 7 * 60 + 42,
    coins: 0, caughtCount: 0, totalKilograms: 0, dayWorthCoins: 0,
    catchLog: [], ownedUpgrades: new Set(), speciesSeen: new Set(),
    castPower: 0, bobber: null, hookedFish: null, tension: 0.45,
    reelProgress: 0.55, message: 'Hold SPACE to cast — release to throw!',
    swimmers: [], splashRings: [], frame: 0,
  };
}

export function seedSwimmingFish(state, random) {
  state.swimmers = [];
  for (let i = 0; i < 9; i++) {
    const species = SPECIES_TABLE[Math.floor(random() * 8)];
    state.swimmers.push({
      species, x: 120 + random() * 680, y: 470 + random() * 260,
      dir: random() > 0.5 ? 1 : -1, speed: 0.25 + random() * 0.55,
      size: 26 + random() * 44, phase: random() * 6.28,
    });
  }
}

export function recordCatchInLedger(state, species, kilograms) {
  const coins = priceOfCatch(species, kilograms);
  state.catchLog.unshift({ species, kilograms, coins, at: formatClock(state.clockMinutes) });
  state.caughtCount += 1;
  state.totalKilograms += kilograms;
  state.coins += coins;
  state.dayWorthCoins += coins;
  state.speciesSeen.add(species.id);
  return coins;
}

export function formatClock(minutes) {
  const h = Math.floor(minutes / 60) % 24, m = Math.floor(minutes % 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

// Rich, honest demo states for screenshots: the log entries below are fed
// through the same recordCatchInLedger path as real play, so every HUD
// number on screen is the sum of the log beside it.
export function applyDemoSetup(state, demoName, random) {
  const byId = (id) => SPECIES_TABLE.find((s) => s.id === id);
  const morningHaul = [
    ['perch', 0.9], ['trout', 1.8], ['minnow', 0.3], ['sunfish', 1.1],
    ['pike', 3.2], ['dace', 0.6], ['koi', 3.8], ['perch', 1.0],
    ['moonfish', 2.2], ['trout', 2.1], ['catfish', 4.6], ['sunfish', 0.8],
    ['glass', 1.2], ['perch', 0.7],
  ];
  // oldest first so unshift leaves the newest on top
  for (const [id, kg] of morningHaul) {
    state.clockMinutes += 11;
    recordCatchInLedger(state, byId(id), kg);
  }
  state.ownedUpgrades.add('lantern');
  state.ownedUpgrades.add('basket');
  state.hookedFish = { species: byId('koi'), kilograms: 4.2, x: 560, y: 430, struggle: 0.7 };
  state.bobber = { x: 560, y: 392 };
  state.phase = 'reeling';
  state.tension = demoName === 'reel' ? 0.78 : 0.52;
  state.reelProgress = demoName === 'reel' ? 0.38 : 0.64;
  if (demoName === 'shop') { state.phase = 'shop'; state.spotIndex = 1; }
  if (demoName === 'almanac') { state.phase = 'almanac'; state.spotIndex = 2; state.clockMinutes = 19 * 60 + 5; }
  if (demoName === 'reel') state.spotIndex = 1;
  state.message = 'ON THE LINE! Ember Koi — keep tension in the green!';
  seedSwimmingFish(state, random);
}
