// Lantern Ledger — main loop and fishing rules.
// Cast with a power hold, wait for the bite, then fight the fish on a
// tension meter: reel in the green, ease off in the red, land it, and the
// ledger (log, coins, day's worth) updates itself.
import { BAIT_SHELF, FISHING_SPOTS, SHOP_UPGRADES, SPECIES_TABLE } from './catalog.js';
import { applyDemoSetup, freshDayLedger, makeSeededRandom, recordCatchInLedger, seedSwimmingFish } from './lake-state.js';
import { paintLakeScene } from './paint-scene.js';
import { paintBottomHints, paintRightPanel, paintSpotAndBaitChips, paintTensionMeter, paintTopHudBar } from './paint-panels.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const random = makeSeededRandom(Number(params.get('seed') || 1213));
const state = freshDayLedger();
seedSwimmingFish(state, random);

let audioCtx = null, soundOn = true;
function beep(freq, ms) {
  if (!soundOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.frequency.value = freq; gain.gain.value = 0.06;
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + ms / 1000);
  } catch { /* sound is a garnish, never a blocker */ }
}

function pickSpeciesForCast() {
  const pool = SPECIES_TABLE.filter((s) =>
    s.spots.includes(state.spotIndex) && s.baits.includes(state.baitIndex));
  const weights = pool.map((s) =>
    ({ Common: 10, Uncommon: 5, Rare: 2.2, Epic: 0.8, Legendary: 0.35 }[s.rarity]) *
    (state.ownedUpgrades.has('lantern') && s.rarity !== 'Common' ? 1.4 : 1));
  let roll = random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) return pool[i]; }
  return pool[0];
}

let biteTimer = 0, holdingSpace = false, castHeldFrames = 0;

function startCast() {
  state.phase = 'casting'; castHeldFrames = 0;
  state.message = 'Charging the cast… release SPACE to throw!';
}
function releaseCast() {
  const power = Math.min(1, castHeldFrames / 55);
  const splashX = 380 + power * 380;
  state.bobber = { x: splashX, y: 406 };
  state.phase = 'waiting';
  biteTimer = 90 + random() * 240 / BAIT_SHELF[state.baitIndex].lure;
  state.message = 'Bobber down… wait for the splash, then SPACE!';
  beep(520, 90);
}
function hookTheFish() {
  const species = pickSpeciesForCast();
  const kg = species.kg[0] + random() * (species.kg[1] - species.kg[0]);
  state.hookedFish = { species, kilograms: Math.round(kg * 10) / 10, x: state.bobber.x, y: 432, struggle: species.fight };
  state.phase = 'reeling'; state.tension = 0.45; state.reelProgress = 0.12;
  state.message = `ON THE LINE! ${species.name} — keep tension in the green!`;
  beep(880, 160);
}
function landTheFish() {
  const { species, kilograms } = state.hookedFish;
  const coins = recordCatchInLedger(state, species, kilograms);
  state.hookedFish = null; state.bobber = null; state.phase = 'ready';
  state.clockMinutes += 14;
  state.message = `Landed ${species.name} ${kilograms.toFixed(1)} kg — +${coins} coins! SPACE to cast again.`;
  beep(660, 120); setTimeout(() => beep(990, 180), 130);
}
function loseTheFish(reason) {
  state.hookedFish = null; state.bobber = null; state.phase = 'ready';
  state.message = reason + ' SPACE to cast again.';
  beep(220, 240);
}

function updateFishingRules() {
  state.frame += 1;
  for (const fish of state.swimmers) {
    fish.x += fish.dir * fish.speed;
    if (fish.x > 830) fish.dir = -1;
    if (fish.x < 330) fish.dir = 1;
  }
  if (state.phase === 'casting' && holdingSpace) castHeldFrames += 1;
  if (state.phase === 'waiting') {
    biteTimer -= 1;
    if (biteTimer <= 0) { state.phase = 'bite'; biteTimer = 55; state.message = 'SPLASH! SPACE — strike now!'; beep(1175, 120); }
  } else if (state.phase === 'bite') {
    biteTimer -= 1;
    if (biteTimer <= 0) { state.phase = 'ready'; state.bobber = null; state.message = 'It slipped away… SPACE to cast again.'; }
  } else if (state.phase === 'reeling' && state.hookedFish) {
    const fish = state.hookedFish;
    const surge = Math.sin(state.frame * 0.045) * 0.5 + Math.sin(state.frame * 0.013) * 0.5;
    const reelPower = state.ownedUpgrades.has('rod3') ? 1.6 : state.ownedUpgrades.has('rod2') ? 1.25 : 1;
    if (holdingSpace) {
      state.tension += 0.006 + fish.struggle * 0.006 + Math.max(0, surge) * 0.007;
      state.reelProgress += 0.0038 * reelPower * (state.tension < 0.86 ? 1 : 0.25);
    } else {
      state.tension -= 0.009;
      state.reelProgress -= 0.0016 * fish.struggle;
    }
    state.tension = Math.max(0, Math.min(1.05, state.tension));
    fish.x = 560 + Math.sin(state.frame * 0.03) * 90 - state.reelProgress * 130;
    fish.y = 432 + Math.sin(state.frame * 0.16) * 13;
    if (state.tension >= 1) loseTheFish('SNAP! The line broke in the red.');
    else if (state.reelProgress >= 1) landTheFish();
    else if (state.reelProgress <= 0) loseTheFish('It shook the hook and dove away.');
  }
}

function drawWholeFrame() {
  ctx.clearRect(0, 0, 1280, 800);
  paintLakeScene(ctx, state);
  paintSpotAndBaitChips(ctx, state);
  paintTensionMeter(ctx, state);
  paintBottomHints(ctx, state);
  paintRightPanel(ctx, state);
  paintTopHudBar(ctx, state);
  if (state.phase === 'casting') {
    ctx.fillStyle = 'rgba(20,32,43,0.88)';
    ctx.fillRect(286, 640, 300, 34);
    ctx.fillStyle = '#ffd54f';
    ctx.fillRect(292, 646, 288 * Math.min(1, castHeldFrames / 55), 22);
  }
}

function onSpacePressed() {
  if (state.phase === 'ready') startCast();
  else if (state.phase === 'bite') hookTheFish();
  else if (state.phase === 'shop' || state.phase === 'almanac') state.phase = state.hookedFish ? 'reeling' : 'ready';
}
function onSpaceReleased() {
  if (state.phase === 'casting') releaseCast();
}

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (event.code === 'Space') { event.preventDefault(); holdingSpace = true; onSpacePressed(); }
  else if (key === 'arrowleft') { state.spotIndex = (state.spotIndex + FISHING_SPOTS.length - 1) % FISHING_SPOTS.length; beep(440, 70); }
  else if (key === 'arrowright') { state.spotIndex = (state.spotIndex + 1) % FISHING_SPOTS.length; beep(494, 70); }
  else if (key === 'b') { state.baitIndex = (state.baitIndex + 1) % BAIT_SHELF.length; beep(587, 70); }
  else if (key === 's') state.phase = state.phase === 'shop' ? 'ready' : 'shop';
  else if (key === 'a') state.phase = state.phase === 'almanac' ? 'ready' : 'almanac';
  else if (key === 'm') soundOn = !soundOn;
  else if (state.phase === 'shop' && key >= '1' && key <= '6') buyUpgrade(Number(key) - 1);
});
window.addEventListener('keyup', (event) => {
  if (event.code === 'Space') { holdingSpace = false; onSpaceReleased(); }
});
canvas.addEventListener('pointerdown', () => { holdingSpace = true; onSpacePressed(); });
canvas.addEventListener('pointerup', () => { holdingSpace = false; onSpaceReleased(); });

function buyUpgrade(index) {
  const item = SHOP_UPGRADES[index];
  if (!item || state.ownedUpgrades.has(item.id)) return;
  if (state.coins < item.price) { beep(196, 180); return; }
  state.coins -= item.price;
  state.ownedUpgrades.add(item.id);
  beep(784, 140);
}

// Demo setups for screenshots: ?demo=cover|reel|shop|almanac
// A demo frame is frozen at one good thrash pose so renders are stable
// and the hooked fish never lands or escapes mid-screenshot.
const demo = params.get('demo');
if (demo) {
  applyDemoSetup(state, demo, random);
  state.frame = 97;
}

function mainLoop() {
  if (!demo) updateFishingRules();
  drawWholeFrame();
  requestAnimationFrame(mainLoop);
}
mainLoop();
