// Heads-up display and full-screen panels: title, pause, zone-clear,
// caught and escaped. The HUD keeps score, distance, lives, feathers,
// zone progress, stamina and the farmer gap readable at a glance.
import { currentZone, finalScore, VIEW_H, VIEW_W } from './world.js';
import { drawHeart, roundedRectPath } from './actors.js';

export const TOUCH_BUTTONS = [
  { id: 'duck', label: 'DUCK', x: 24, y: 624, w: 118, h: 72 },
  { id: 'dash', label: 'DASH', x: 1010, y: 624, w: 118, h: 72 },
  { id: 'jump', label: 'JUMP', x: 1140, y: 624, w: 118, h: 72 },
];

function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  roundedRectPath(ctx, x, y, w, h, 14);
  ctx.fill();
}

function bar(ctx, x, y, w, h, fraction, color, back) {
  ctx.fillStyle = back;
  roundedRectPath(ctx, x, y, w, h, h / 2);
  ctx.fill();
  const filled = Math.max(0, Math.min(1, fraction)) * w;
  if (filled > 4) {
    ctx.fillStyle = color;
    roundedRectPath(ctx, x, y, filled, h, h / 2);
    ctx.fill();
  }
}

export function drawHud(ctx, game) {
  const zone = currentZone(game);
  ctx.globalAlpha = 0.92;
  panel(ctx, 16, 14, 1248, 86, '#1d3557');
  ctx.globalAlpha = 1;

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f7dc6f';
  ctx.font = 'bold 17px Arial';
  ctx.fillText('SCORE', 36, 42);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px Arial';
  ctx.fillText(String(finalScore(game)), 36, 82);

  ctx.fillStyle = '#f7dc6f';
  ctx.font = 'bold 17px Arial';
  ctx.fillText(`ZONE ${game.zoneIndex + 1}/5 · ${zone.name.toUpperCase()}`, 250, 42);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px Arial';
  ctx.fillText(`${Math.floor(game.zoneMeters)}m / ${zone.goalMeters}m`, 250, 74);
  bar(ctx, 250, 82, 300, 10, game.zoneMeters / zone.goalMeters, '#2a9d8f', '#457b9d');

  ctx.fillStyle = '#f7dc6f';
  ctx.font = 'bold 17px Arial';
  ctx.fillText('LIVES', 600, 42);
  for (let i = 0; i < 5; i += 1) drawHeart(ctx, 618 + i * 34, 68, i < game.lives);

  ctx.fillStyle = '#f7dc6f';
  ctx.fillText('FEATHERS', 800, 42);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px Arial';
  ctx.fillText(String(game.feathers), 800, 80);
  if (game.combo >= 3) {
    ctx.fillStyle = '#f39c12';
    ctx.font = 'bold 19px Arial';
    ctx.fillText(`COMBO x${game.combo}`, 880, 78);
  }

  ctx.font = 'bold 15px Arial';
  const farmerLabel = game.hidden
    ? 'FARMER SEARCHING…'
    : game.farmerGap < 160
      ? 'FARMER CLOSING IN!'
      : 'FARMER GAP';
  ctx.fillStyle = game.hidden ? '#2a9d8f' : game.farmerGap < 160 ? '#e74c3c' : '#f7dc6f';
  ctx.fillText(farmerLabel, 1010, 40);
  const gapFraction = game.farmerGap / 300;
  bar(ctx, 1010, 48, 230, 12, gapFraction, game.hidden ? '#2a9d8f' : gapFraction < 0.25 ? '#e74c3c' : '#f39c12', '#457b9d');
  ctx.fillStyle = '#f7dc6f';
  ctx.fillText('DASH STAMINA', 1010, 80);
  bar(ctx, 1010, 86, 230, 9, game.turkey.stamina / 100, '#2a9d8f', '#457b9d');

  ctx.globalAlpha = 0.55;
  for (const button of TOUCH_BUTTONS) {
    panel(ctx, button.x, button.y, button.w, button.h, '#1d3557');
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(button.label, button.x + button.w / 2, button.y + 45);
    ctx.globalAlpha = 0.55;
  }
  ctx.globalAlpha = 1;
}

function centerText(ctx, text, y, font, color) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(text, VIEW_W / 2, y);
}

export function drawTitleScreen(ctx, game) {
  ctx.globalAlpha = 0.88;
  panel(ctx, 300, 96, 760, 470, '#1d3557');
  ctx.globalAlpha = 1;
  centerText(ctx, 'FEATHER FUGITIVE', 178, 'bold 64px Arial', '#f7dc6f');
  centerText(ctx, 'The Great Thanksgiving Pardon Dash', 216, 'bold 26px Arial', '#ffffff');
  centerText(ctx, 'You are the turkey. The farmer has the net, the oven is hot,', 262, '22px Arial', '#d6eaf8');
  centerText(ctx, 'and dinner is at six. Run five zones to earn your pardon!', 292, '22px Arial', '#d6eaf8');

  ctx.textAlign = 'left';
  ctx.font = 'bold 22px Arial';
  ctx.fillStyle = '#ffffff';
  const lines = [
    'SPACE / W / TAP JUMP — jump, press again to flap',
    'S / DOWN — duck under the carving knife',
    'SHIFT / RIGHT — dash to widen the farmer gap',
    'S in a haystack — hide until the farmer searches',
    'P — pause      M — mute      ENTER — start',
    'Collect feathers & corn. Dodge the dog!',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 362, 334 + i * 30));

  ctx.fillStyle = '#2a9d8f';
  roundedRectPath(ctx, 490, 506, 300, 52, 12);
  ctx.fill();
  centerText(ctx, 'PRESS ENTER TO RUN', 541, 'bold 25px Arial', '#ffffff');
  void game;
}

export function drawPausedScreen(ctx) {
  ctx.globalAlpha = 0.75;
  ctx.fillStyle = '#1d3557';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.globalAlpha = 1;
  centerText(ctx, 'PAUSED', 330, 'bold 56px Arial', '#f7dc6f');
  centerText(ctx, 'Press P or tap to keep running', 380, '24px Arial', '#ffffff');
}

export function drawZoneClearScreen(ctx, game) {
  const zone = currentZone(game);
  ctx.globalAlpha = 0.9;
  panel(ctx, 340, 250, 600, 170, '#1d3557');
  ctx.globalAlpha = 1;
  centerText(ctx, 'ZONE CLEAR! +500', 318, 'bold 44px Arial', '#f7dc6f');
  centerText(ctx, `Next: ${zone.name}`, 362, 'bold 28px Arial', '#ffffff');
  centerText(ctx, 'The farmer is still coming…', 396, '21px Arial', '#d6eaf8');
}

function drawStats(ctx, game, y) {
  const rows = [
    ['Final score', String(finalScore(game))],
    ['Distance escaped', `${Math.floor(game.totalMeters)}m`],
    ['Feathers collected', String(game.feathers)],
    ['Near misses', String(game.nearMisses)],
    ['Best combo', `x${game.bestCombo}`],
  ];
  ctx.font = 'bold 24px Arial';
  rows.forEach(([label, value], i) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#d6eaf8';
    ctx.fillText(label, 460, y + i * 36);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(value, 820, y + i * 36);
  });
}

export function drawEndScreen(ctx, game) {
  const escaped = game.screen === 'escaped';
  ctx.globalAlpha = 1;
  panel(ctx, 290, 120, 700, 470, escaped ? '#14532d' : '#5b1a1a');
  ctx.globalAlpha = 1;
  if (escaped) {
    centerText(ctx, 'PARDONED & FREE!', 196, 'bold 54px Arial', '#f7dc6f');
    centerText(ctx, 'You outran the farmer, the oven and the knife.', 236, '23px Arial', '#ffffff');
    centerText(ctx, 'Thanksgiving dinner is cancelled. Long live the turkey!', 268, '23px Arial', '#d6eaf8');
  } else {
    centerText(ctx, 'CAUGHT!', 196, 'bold 58px Arial', '#f7dc6f');
    centerText(ctx, game.caughtReason || 'The farmer netted you.', 238, '23px Arial', '#ffffff');
    centerText(ctx, 'The oven door creaks open… run it back, fugitive.', 270, '23px Arial', '#d6eaf8');
  }
  drawStats(ctx, game, 322);
  ctx.fillStyle = '#2a9d8f';
  roundedRectPath(ctx, 490, 516, 300, 52, 12);
  ctx.fill();
  centerText(ctx, 'ENTER — RUN AGAIN', 551, 'bold 25px Arial', '#ffffff');
}
