// Scene painter: dawn sky, layered hills, dock and angler, living water,
// swimming silhouettes, and the hooked fish fighting at the surface.
import { FISHING_SPOTS } from './catalog.js';

export const SCENE_WIDTH = 872;
export const WATER_LINE_Y = 402;

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export { roundedRect };

export function paintFishShape(ctx, x, y, size, color, flip, wiggle) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1); ctx.rotate(wiggle * 0.12);
  // tail
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-size * 0.42, 0);
  ctx.lineTo(-size * 0.78, -size * 0.34 + wiggle * size * 0.1);
  ctx.lineTo(-size * 0.78, size * 0.34 + wiggle * size * 0.1);
  ctx.closePath(); ctx.fill();
  // body
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.52, size * 0.30, 0, 0, Math.PI * 2); ctx.fill();
  // belly sheen + stripes
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.ellipse(size * 0.05, size * 0.12, size * 0.38, size * 0.15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = Math.max(2, size * 0.05);
  for (const fx of [-0.18, 0.02, 0.22]) {
    ctx.beginPath(); ctx.arc(size * fx, 0, size * 0.26, -1.1, 1.1); ctx.stroke();
  }
  // dorsal fin, eye, mouth
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(-size * 0.1, -size * 0.26);
  ctx.lineTo(size * 0.12, -size * 0.52); ctx.lineTo(size * 0.28, -size * 0.22); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(size * 0.34, -size * 0.08, size * 0.09, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14202b'; ctx.beginPath(); ctx.arc(size * 0.37, -size * 0.08, size * 0.045, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(size * 0.46, size * 0.05, size * 0.09, 0.4, 2.2); ctx.stroke();
  ctx.restore();
}

function paintSkyAndHills(ctx, spot, frame) {
  const sky = ctx.createLinearGradient(0, 64, 0, WATER_LINE_Y);
  sky.addColorStop(0, spot.sky[0]); sky.addColorStop(1, spot.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(0, 64, SCENE_WIDTH, WATER_LINE_Y - 64);
  // sun with halo
  const sunX = 690, sunY = spot.sunY;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 130);
  halo.addColorStop(0, 'rgba(255,240,190,0.95)'); halo.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = halo; ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(sunX, sunY, 42, 0, Math.PI * 2); ctx.fill();
  // clouds
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (const [cx, cy, s] of [[150, 130, 1], [430, 105, 0.8], [760, 250, 0.7], [300, 205, 0.6]]) {
    const drift = ((frame * 0.08 + cx) % 950) - 40;
    for (const [ox, oy, r] of [[0, 0, 30], [34, 6, 24], [-34, 8, 22], [8, -14, 24]]) {
      ctx.beginPath(); ctx.ellipse(drift + ox * s, cy + oy * s, r * s * 1.5, r * s * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // birds
  ctx.strokeStyle = 'rgba(40,40,70,0.8)'; ctx.lineWidth = 2.5;
  for (const [bx, by] of [[240, 150], [285, 132], [520, 165]]) {
    const flap = Math.sin(frame * 0.08 + bx) * 5;
    ctx.beginPath(); ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx, by - 7, bx + 13, by + flap); ctx.stroke();
  }
  // far + near hills with pine silhouettes
  const hill = (baseY, amp, color, seedOff) => {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, WATER_LINE_Y);
    for (let x = 0; x <= SCENE_WIDTH; x += 16) {
      ctx.lineTo(x, baseY - Math.abs(Math.sin((x + seedOff) * 0.006)) * amp - Math.sin((x + seedOff) * 0.021) * 14);
    }
    ctx.lineTo(SCENE_WIDTH, WATER_LINE_Y); ctx.closePath(); ctx.fill();
  };
  hill(360, 130, 'rgba(90,80,140,0.55)', 300);
  hill(392, 78, '#2f5d50', 40);
  ctx.fillStyle = '#1e4238';
  for (let i = 0; i < 26; i++) {
    const tx = 18 + i * 34 + (i % 3) * 7, th = 34 + (i * 37) % 30;
    const ty = 398 - Math.abs(Math.sin((tx + 40) * 0.006)) * 60;
    ctx.beginPath(); ctx.moveTo(tx, ty - th); ctx.lineTo(tx - 11, ty); ctx.lineTo(tx + 11, ty); ctx.closePath(); ctx.fill();
    ctx.fillRect(tx - 2, ty, 4, 8);
  }
}

function paintWaterBody(ctx, spot, frame) {
  const water = ctx.createLinearGradient(0, WATER_LINE_Y, 0, 800);
  water.addColorStop(0, spot.water[0]); water.addColorStop(1, spot.water[1]);
  ctx.fillStyle = water; ctx.fillRect(0, WATER_LINE_Y, SCENE_WIDTH, 800 - WATER_LINE_Y);
  // sun glitter path
  ctx.fillStyle = 'rgba(255,230,160,0.5)';
  for (let i = 0; i < 42; i++) {
    const gy = WATER_LINE_Y + 12 + (i * 53) % 330;
    const spread = 26 + (gy - WATER_LINE_Y) * 0.32;
    const gx = 690 + Math.sin(i * 12.9898) * spread + Math.sin(frame * 0.05 + i) * 6;
    ctx.fillRect(gx, gy, 16 + (i % 4) * 7, 3.5);
  }
  // moving wave strokes
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2.5;
  for (let row = 0; row < 7; row++) {
    const wy = WATER_LINE_Y + 34 + row * 52;
    for (let i = 0; i < 9; i++) {
      const wx = ((i * 127 + row * 61 + frame * (0.5 + row * 0.12)) % 940) - 40;
      ctx.beginPath(); ctx.arc(wx, wy, 17, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    }
  }
  // reeds at the edges
  ctx.strokeStyle = '#2e7d52'; ctx.lineWidth = 4;
  for (const baseX of [14, 34, 52, 812, 836, 856]) {
    for (let i = 0; i < 4; i++) {
      const sway = Math.sin(frame * 0.04 + baseX + i) * 5;
      ctx.beginPath(); ctx.moveTo(baseX + i * 5, 800);
      ctx.quadraticCurveTo(baseX + i * 5, 640, baseX + i * 5 + sway, 545 + (i % 3) * 38); ctx.stroke();
    }
  }
  // lily pads
  for (const [lx, ly, r] of [[150, 700, 30], [205, 735, 22], [735, 690, 34], [790, 742, 24], [430, 752, 26]]) {
    ctx.fillStyle = '#2f9e63'; ctx.beginPath();
    ctx.ellipse(lx, ly, r, r * 0.36, 0, 0.35, Math.PI * 2 - 0.35); ctx.lineTo(lx, ly); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#ff9ec6';
  ctx.beginPath(); ctx.arc(742, 682, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(158, 693, 7, 0, Math.PI * 2); ctx.fill();
}

function paintDockAndAngler(ctx, state) {
  // dock planks + posts
  ctx.fillStyle = '#6d4c33'; ctx.fillRect(0, 452, 300, 18);
  ctx.fillStyle = '#86603f';
  for (let i = 0; i < 8; i++) ctx.fillRect(6 + i * 37, 452, 32, 18);
  ctx.fillStyle = '#54382a';
  for (const px of [26, 140, 262]) ctx.fillRect(px, 470, 16, 130);
  // lantern post with warm glow (the namesake)
  ctx.fillStyle = '#3c2a1e'; ctx.fillRect(52, 318, 9, 136); ctx.fillRect(52, 318, 44, 8);
  const glow = ctx.createRadialGradient(96, 348, 4, 96, 348, 78);
  glow.addColorStop(0, 'rgba(255,205,110,0.95)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = glow; ctx.fillRect(10, 262, 180, 180);
  ctx.fillStyle = '#ffca6a'; roundedRect(ctx, 84, 330, 24, 34, 5); ctx.fill();
  ctx.strokeStyle = '#3c2a1e'; ctx.lineWidth = 3; roundedRect(ctx, 84, 330, 24, 34, 5); ctx.stroke();
  // crate + bucket of fish
  ctx.fillStyle = '#9a6b43'; ctx.fillRect(178, 414, 52, 40);
  ctx.strokeStyle = '#6d4c33'; ctx.lineWidth = 3; ctx.strokeRect(178, 414, 52, 40);
  ctx.beginPath(); ctx.moveTo(178, 434); ctx.lineTo(230, 434); ctx.stroke();
  ctx.fillStyle = '#546e7a'; ctx.beginPath();
  ctx.moveTo(240, 418); ctx.lineTo(278, 418); ctx.lineTo(272, 454); ctx.lineTo(246, 454); ctx.closePath(); ctx.fill();
  paintFishShape(ctx, 259, 414, 34, '#f2c14e', 1, 0.4);
  // angler: hat, coat, legs, arm to rod
  const ax = 138, ay = 452;
  ctx.strokeStyle = '#263238'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax, ay - 62); ctx.lineTo(ax - 14, ay - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax, ay - 62); ctx.lineTo(ax + 20, ay - 4); ctx.stroke();
  ctx.fillStyle = '#c75146'; roundedRect(ctx, ax - 21, ay - 128, 44, 74, 14); ctx.fill();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(ax + 2, ay - 146, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e9b44c';
  ctx.beginPath(); ctx.ellipse(ax + 2, ay - 158, 34, 9, 0, 0, Math.PI * 2); ctx.fill();
  roundedRect(ctx, ax - 17, ay - 182, 38, 28, 9); ctx.fill();
  ctx.fillStyle = '#263238'; ctx.beginPath(); ctx.arc(ax + 12, ay - 146, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a63d34'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(ax + 14, ay - 112); ctx.lineTo(ax + 62, ay - 92); ctx.stroke();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(ax + 64, ay - 91, 8, 0, Math.PI * 2); ctx.fill();
  // bent rod toward the hooked fish
  const handX = ax + 64, handY = ay - 91;
  const bend = state.phase === 'reeling' ? 46 : 12;
  ctx.strokeStyle = '#4e342e'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(handX - 34, handY + 22);
  ctx.quadraticCurveTo(handX + 110, handY - 96, 372, 238 + bend * 0.4); ctx.stroke();
  ctx.fillStyle = '#37474f'; ctx.beginPath(); ctx.arc(handX + 6, handY + 12, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(handX + 6, handY + 12, 4.5, 0, Math.PI * 2); ctx.fill();
  return { rodTipX: 372, rodTipY: 238 + bend * 0.4 };
}

export function paintLakeScene(ctx, state) {
  const spot = FISHING_SPOTS[state.spotIndex];
  paintSkyAndHills(ctx, spot, state.frame);
  paintWaterBody(ctx, spot, state.frame);
  // underwater swimmers (dim silhouettes with a hint of color)
  for (const fish of state.swimmers) {
    ctx.globalAlpha = 0.5;
    paintFishShape(ctx, fish.x, fish.y + Math.sin(state.frame * 0.05 + fish.phase) * 7,
      fish.size, fish.species.hue, fish.dir, Math.sin(state.frame * 0.14 + fish.phase));
    ctx.globalAlpha = 1;
  }
  const { rodTipX, rodTipY } = paintDockAndAngler(ctx, state);
  // the line: rod tip down to bobber / hooked fish, with a fighting curve
  const target = state.hookedFish
    ? { x: state.hookedFish.x - 64, y: state.hookedFish.y - 2 }
    : state.bobber || { x: 560, y: WATER_LINE_Y + 4 };
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(rodTipX, rodTipY);
  ctx.quadraticCurveTo((rodTipX + target.x) / 2 + 24, Math.min(rodTipY, target.y) - 26, target.x, target.y);
  ctx.stroke();
  if (state.bobber && !state.hookedFish) {
    ctx.fillStyle = '#e53935'; ctx.beginPath(); ctx.arc(state.bobber.x, state.bobber.y, 11, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(state.bobber.x, state.bobber.y, 11, 0, Math.PI); ctx.fill();
  }
  // hooked fish thrashing at the surface — the cover's hero
  if (state.hookedFish) {
    const fish = state.hookedFish;
    const thrash = Math.sin(state.frame * 0.22) * 0.55;
    // splash rings + droplets
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3.5;
    for (const r of [58, 92, 128]) {
      ctx.beginPath(); ctx.ellipse(fish.x, WATER_LINE_Y + 44, r + Math.sin(state.frame * 0.1 + r) * 7, r * 0.30, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4 + state.frame * 0.03;
      const dx = Math.cos(a) * (44 + (i % 5) * 17), dy = -Math.abs(Math.sin(a * 1.7)) * (52 + (i % 4) * 20);
      ctx.beginPath(); ctx.arc(fish.x + dx, fish.y + 18 + dy, 3.6, 0, Math.PI * 2); ctx.fill();
    }
    paintFishShape(ctx, fish.x, fish.y, 148, fish.species.hue, -1, thrash);
    // hook glint at the mouth
    ctx.strokeStyle = '#eceff1'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(fish.x - 66, fish.y + 2, 11, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
  }
}
