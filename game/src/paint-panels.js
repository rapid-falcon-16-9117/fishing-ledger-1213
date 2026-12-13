// Panel painter: the big readable HUD, the catch ledger, the shop shelf,
// the species almanac, tension meter and control hints. All numbers come
// straight from the ledger state, so the log always adds up to the HUD.
import { BAIT_SHELF, DAY_QUESTS, FISHING_SPOTS, SHOP_UPGRADES, SPECIES_TABLE, rarityColor } from './catalog.js';
import { formatClock } from './lake-state.js';
import { paintFishShape, roundedRect, SCENE_WIDTH } from './paint-scene.js';

const PANEL_X = SCENE_WIDTH; // 872
const PANEL_W = 1280 - PANEL_X; // 408
const INK = '#f5efe0', DIM = '#c9bfa5', GOLD = '#ffd54f', PANEL_BG = '#1d2b33';

function text(ctx, str, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function paintTopHudBar(ctx, state) {
  ctx.fillStyle = '#14202b'; ctx.fillRect(0, 0, 1280, 64);
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(34, 32, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14202b'; ctx.beginPath(); ctx.arc(34, 32, 6, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'LANTERN LEDGER', 58, 33, 30, INK);
  const pills = [
    ['CAUGHT', String(state.caughtCount), '#81c784'],
    ['WEIGHT', state.totalKilograms.toFixed(1) + ' kg', '#64b5f6'],
    ['COINS', state.coins.toLocaleString('en-US'), GOLD],
    ['DAY ' + state.dayNumber, formatClock(state.clockMinutes), '#ffab91'],
  ];
  let x = 392;
  for (const [label, value, color] of pills) {
    ctx.fillStyle = '#243845'; roundedRect(ctx, x, 9, 204, 46, 12); ctx.fill();
    text(ctx, label, x + 16, 32, 17, DIM);
    text(ctx, value, x + 190, 33, 30, color, 'right');
    x += 216;
  }
}

function paintCatchLedger(ctx, state, topY, rows) {
  text(ctx, 'CATCH LOG — TODAY', PANEL_X + 22, topY, 24, GOLD);
  let y = topY + 38;
  for (const entry of state.catchLog.slice(0, rows)) {
    paintFishShape(ctx, PANEL_X + 44, y, 40, entry.species.hue, 1, 0.2);
    text(ctx, entry.species.name, PANEL_X + 84, y - 10, 20, INK);
    text(ctx, `${entry.kilograms.toFixed(1)} kg · ${entry.at}`, PANEL_X + 84, y + 14, 16, DIM, 'left', 'normal');
    text(ctx, '+' + entry.coins + 'c', PANEL_X + PANEL_W - 22, y, 23, GOLD, 'right');
    y += 52;
  }
  return y;
}

function paintDayWorthBanner(ctx, state, y) {
  ctx.fillStyle = '#2e4a3a'; roundedRect(ctx, PANEL_X + 18, y, PANEL_W - 36, 62, 12); ctx.fill();
  text(ctx, "DAY'S WORTH", PANEL_X + 38, y + 31, 21, '#a5d6a7');
  text(ctx, state.dayWorthCoins.toLocaleString('en-US') + ' coins', PANEL_X + PANEL_W - 38, y + 32, 30, GOLD, 'right');
  return y + 76;
}

function paintShopShelf(ctx, state, topY, rows) {
  text(ctx, 'SHOP — SPEND COINS', PANEL_X + 22, topY, 24, GOLD);
  let y = topY + 40;
  SHOP_UPGRADES.slice(0, rows).forEach((item, i) => {
    const owned = state.ownedUpgrades.has(item.id);
    ctx.fillStyle = owned ? '#24402f' : '#243845';
    roundedRect(ctx, PANEL_X + 18, y - 24, PANEL_W - 36, 50, 10); ctx.fill();
    text(ctx, (i + 1) + '. ' + item.name, PANEL_X + 36, y - 9, 20, owned ? '#a5d6a7' : INK);
    text(ctx, item.effect, PANEL_X + 36, y + 14, 15, DIM, 'left', 'normal');
    text(ctx, owned ? 'OWNED ✓' : item.price + 'c', PANEL_X + PANEL_W - 36, y, 21, owned ? '#81c784' : GOLD, 'right');
    y += 58;
  });
  return y;
}

export function paintRightPanel(ctx, state) {
  ctx.fillStyle = PANEL_BG; ctx.fillRect(PANEL_X, 64, PANEL_W, 800 - 64);
  ctx.fillStyle = GOLD; ctx.fillRect(PANEL_X, 64, 4, 800 - 64);
  if (state.phase === 'shop') {
    let y = paintShopShelf(ctx, state, 102, 6);
    y = paintDayWorthBanner(ctx, state, y + 2);
    text(ctx, 'BAIT SHELF  [B] switch bait', PANEL_X + 22, y + 16, 20, GOLD);
    BAIT_SHELF.forEach((bait, i) => {
      const yy = y + 52 + i * 34;
      text(ctx, (i === state.baitIndex ? '▶ ' : '   ') + bait.name, PANEL_X + 26, yy, 19, i === state.baitIndex ? GOLD : INK);
      text(ctx, bait.price === 0 ? 'free' : bait.price + 'c', PANEL_X + PANEL_W - 30, yy, 18, DIM, 'right');
    });
    return;
  }
  if (state.phase === 'almanac') {
    text(ctx, `ALMANAC — ${state.speciesSeen.size}/${SPECIES_TABLE.length} FOUND`, PANEL_X + 22, 102, 23, GOLD);
    let y = 142;
    for (const species of SPECIES_TABLE) {
      const seen = state.speciesSeen.has(species.id);
      paintFishShape(ctx, PANEL_X + 42, y, 38, seen ? species.hue : '#455a64', 1, 0.15);
      text(ctx, seen ? species.name : '??? undiscovered', PANEL_X + 82, y - 9, 18, seen ? INK : DIM);
      text(ctx, `${species.rarity} · ${species.kg[0]}–${species.kg[1]} kg · ${species.coinsPerKg}c/kg`,
        PANEL_X + 82, y + 13, 14, rarityColor(species.rarity), 'left', 'normal');
      y += 47;
    }
    text(ctx, 'DAY QUESTS', PANEL_X + 22, y + 8, 20, GOLD);
    DAY_QUESTS.slice(0, 2).forEach((quest, i) => {
      text(ctx, `• ${quest.text}  (+${quest.reward}c)`, PANEL_X + 26, y + 40 + i * 28, 16, INK, 'left', 'normal');
    });
    return;
  }
  // default ledger view: log on top, worth banner, mini shop below
  let y = paintCatchLedger(ctx, state, 100, 6);
  y = paintDayWorthBanner(ctx, state, y + 2);
  paintShopShelf(ctx, state, y + 18, 3);
}

export function paintSpotAndBaitChips(ctx, state) {
  const spot = FISHING_SPOTS[state.spotIndex];
  const bait = BAIT_SHELF[state.baitIndex];
  ctx.fillStyle = 'rgba(20,32,43,0.82)'; roundedRect(ctx, 18, 82, 400, 52, 12); ctx.fill();
  text(ctx, `${spot.name} · ${spot.depth}`, 36, 100, 20, INK);
  text(ctx, `Bait: ${bait.name} (${bait.note})`, 36, 123, 16, GOLD, 'left', 'normal');
  // spot dots
  FISHING_SPOTS.forEach((s, i) => {
    ctx.fillStyle = i === state.spotIndex ? GOLD : 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.arc(352 + i * 24, 108, 8, 0, Math.PI * 2); ctx.fill();
  });
}

export function paintTensionMeter(ctx, state) {
  if (state.phase !== 'reeling' || !state.hookedFish) return;
  const fish = state.hookedFish;
  // big name banner over the water
  ctx.fillStyle = 'rgba(20,32,43,0.88)'; roundedRect(ctx, 226, 146, 520, 62, 14); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; roundedRect(ctx, 226, 146, 520, 62, 14); ctx.stroke();
  text(ctx, `ON THE LINE! ${fish.species.name} ${fish.kilograms.toFixed(1)} kg`,
    486, 178, 27, GOLD, 'center');
  // tension bar with green sweet zone
  const bx = 226, by = 688, bw = 520, bh = 30;
  ctx.fillStyle = 'rgba(20,32,43,0.9)'; roundedRect(ctx, bx - 14, by - 44, bw + 28, 108, 14); ctx.fill();
  text(ctx, 'TENSION — hold SPACE to reel, ease off in the red!', bx + bw / 2, by - 22, 19, INK, 'center');
  ctx.fillStyle = '#37474f'; roundedRect(ctx, bx, by, bw, bh, 8); ctx.fill();
  ctx.fillStyle = '#43a047'; ctx.fillRect(bx + bw * 0.30, by, bw * 0.42, bh);
  ctx.fillStyle = '#e53935'; ctx.fillRect(bx + bw * 0.86, by, bw * 0.14, bh);
  const needleX = bx + bw * Math.min(1, state.tension);
  ctx.fillStyle = '#fff'; ctx.fillRect(needleX - 4, by - 7, 8, bh + 14);
  ctx.beginPath(); ctx.moveTo(needleX - 10, by - 16); ctx.lineTo(needleX + 10, by - 16);
  ctx.lineTo(needleX, by - 5); ctx.closePath(); ctx.fill();
  // reel progress
  text(ctx, 'REELING IN', bx, by + 52, 16, DIM);
  ctx.fillStyle = '#37474f'; roundedRect(ctx, bx + 118, by + 42, bw - 118, 18, 7); ctx.fill();
  ctx.fillStyle = '#64b5f6';
  roundedRect(ctx, bx + 118, by + 42, (bw - 118) * Math.min(1, state.reelProgress), 18, 7); ctx.fill();
}

export function paintBottomHints(ctx, state) {
  ctx.fillStyle = 'rgba(20,32,43,0.88)'; ctx.fillRect(0, 756, SCENE_WIDTH, 44);
  text(ctx, 'SPACE cast / reel   ←→ spot   B bait   S shop   A almanac   M sound',
    SCENE_WIDTH / 2, 779, 20, INK, 'center');
  if (state.phase === 'ready' || state.phase === 'waiting' || state.phase === 'bite') {
    ctx.fillStyle = 'rgba(20,32,43,0.85)'; roundedRect(ctx, 186, 640, 500, 54, 14); ctx.fill();
    text(ctx, state.message, 436, 668, 24, GOLD, 'center');
  }
}
