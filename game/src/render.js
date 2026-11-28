// Scene rendering: parallax backdrop per zone, ground, actors, particles.
// Backdrop props are placed by a fixed hash of their index, so a staged
// screenshot and a played frame at the same scroll offset look the same.
import { GROUND_Y } from './turkey.js';
import { currentZone, VIEW_W } from './world.js';
import { drawFarmer, drawObstacle, drawPickup, drawTurkey, roundedRectPath } from './actors.js';

function hash01(n) {
  let t = (n * 2654435761) >>> 0;
  t ^= t >> 13;
  t = Math.imul(t, 1274126177);
  return ((t ^ (t >> 16)) >>> 0) / 4294967296;
}

function drawSky(ctx, game) {
  const zone = currentZone(game);
  ctx.fillStyle = zone.skyTop;
  ctx.fillRect(0, 0, VIEW_W, 300);
  ctx.fillStyle = zone.skyBottom;
  ctx.fillRect(0, 300, VIEW_W, GROUND_Y - 300);
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = zone.skyBottom;
  ctx.fillRect(0, 240, VIEW_W, 90);
  ctx.globalAlpha = 1;

  const sunX = 1080 - (game.scrollX * 0.02) % 60;
  ctx.beginPath();
  ctx.ellipse(sunX, 105, 52, 52, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f9e79f';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(sunX, 105, 38, 38, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f7dc6f';
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 7; i += 1) {
    const base = i * 230 + hash01(i + game.zoneIndex * 31) * 90;
    const x = ((base - game.scrollX * 0.12) % (VIEW_W + 260) + VIEW_W + 260) % (VIEW_W + 260) - 130;
    const y = 60 + hash01(i * 7 + 3) * 110;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.ellipse(x, y, 58, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 40, y + 6, 42, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHills(ctx, game) {
  const zone = currentZone(game);
  ctx.fillStyle = zone.hill;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 80) {
    const y = 470 + Math.sin((x + game.scrollX * 0.25) * 0.006) * 46;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawBarn(ctx, x) {
  ctx.save();
  ctx.translate(x, GROUND_Y);
  ctx.fillStyle = '#a93226';
  ctx.fillRect(-90, -150, 180, 150);
  ctx.beginPath();
  ctx.moveTo(-104, -150);
  ctx.lineTo(0, -212);
  ctx.lineTo(104, -150);
  ctx.closePath();
  ctx.fillStyle = '#7b241c';
  ctx.fill();
  ctx.fillStyle = '#641e16';
  ctx.fillRect(-34, -86, 68, 86);
  ctx.strokeStyle = '#f5b7b1';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-34, -86);
  ctx.lineTo(34, 0);
  ctx.moveTo(34, -86);
  ctx.lineTo(-34, 0);
  ctx.stroke();
  ctx.fillStyle = '#f9e79f';
  ctx.fillRect(-18, -168, 36, 30);
  ctx.restore();
}

function drawCornStalk(ctx, x, tall) {
  ctx.save();
  ctx.translate(x, GROUND_Y);
  ctx.strokeStyle = '#7d9b2e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -tall);
  ctx.stroke();
  ctx.fillStyle = '#a5c94f';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(i % 2 === 0 ? -16 : 16, -tall + 24 + i * 26, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(6, -tall * 0.55, 8, 18, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f1c40f';
  ctx.fill();
  ctx.restore();
}

function drawPumpkin(ctx, x, scale) {
  ctx.save();
  ctx.translate(x, GROUND_Y);
  ctx.beginPath();
  ctx.ellipse(0, -16 * scale, 30 * scale, 18 * scale, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e67e22';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -16 * scale, 16 * scale, 17 * scale, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#d35400';
  ctx.fill();
  ctx.fillStyle = '#27ae60';
  ctx.fillRect(-3, -40 * scale, 7, 10 * scale);
  ctx.restore();
}

function drawKitchenProp(ctx, x) {
  ctx.save();
  ctx.translate(x, GROUND_Y);
  ctx.fillStyle = '#aeb6bf';
  ctx.fillRect(-70, -210, 140, 210);
  ctx.fillStyle = '#85929e';
  for (let row = 0; row < 5; row += 1) ctx.fillRect(-70, -210 + row * 42, 140, 4);
  ctx.fillStyle = '#5d6d7e';
  ctx.fillRect(-46, -120, 92, 120);
  ctx.beginPath();
  ctx.ellipse(0, -170, 22, 22, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f2f3f4';
  ctx.fill();
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -170);
  ctx.lineTo(0, -184);
  ctx.moveTo(0, -170);
  ctx.lineTo(11, -164);
  ctx.stroke();
  ctx.restore();
}

function drawFreedomSign(ctx, x) {
  ctx.save();
  ctx.translate(x, GROUND_Y);
  ctx.fillStyle = '#7d5a29';
  ctx.fillRect(-6, -170, 12, 170);
  ctx.fillStyle = '#2a9d8f';
  roundedRectPath(ctx, -105, -225, 210, 62, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM', 0, -184);
  ctx.restore();
}

function drawBackdrop(ctx, game) {
  const zone = currentZone(game);
  const spacing = 340;
  const offset = game.scrollX * 0.45;
  const first = Math.floor(offset / spacing) - 1;
  for (let i = first; i < first + 6; i += 1) {
    const x = i * spacing - offset + hash01(i * 3 + game.zoneIndex) * 60;
    if (zone.backdrop === 'barn') drawBarn(ctx, x);
    else if (zone.backdrop === 'corn') {
      drawCornStalk(ctx, x, 150);
      drawCornStalk(ctx, x + 90, 190);
      drawCornStalk(ctx, x + 180, 140);
    } else if (zone.backdrop === 'pumpkins') {
      drawPumpkin(ctx, x, 1.2);
      drawPumpkin(ctx, x + 130, 0.8);
      drawPumpkin(ctx, x + 230, 1.5);
    } else if (zone.backdrop === 'kitchen') drawKitchenProp(ctx, x);
    else if (i % 2 === 0) {
      drawFreedomSign(ctx, x + 60);
      drawPumpkin(ctx, x + 230, 0.7);
    } else {
      drawPumpkin(ctx, x + 40, 1.1);
      drawCornStalk(ctx, x + 200, 130);
    }
  }
}

function drawGround(ctx, game) {
  const zone = currentZone(game);
  ctx.fillStyle = zone.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 120);
  ctx.fillStyle = zone.groundDark;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  ctx.fillStyle = zone.groundDark;
  const dashOffset = game.scrollX % 96;
  for (let x = -dashOffset; x < VIEW_W; x += 96) {
    ctx.fillRect(x, GROUND_Y + 34, 52, 7);
    ctx.fillRect(x + 30, GROUND_Y + 74, 38, 6);
  }
  ctx.strokeStyle = zone.hill;
  ctx.lineWidth = 4;
  const tuftOffset = game.scrollX % 140;
  for (let x = -tuftOffset; x < VIEW_W; x += 140) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 2);
    ctx.lineTo(x - 6, GROUND_Y - 12);
    ctx.moveTo(x + 8, GROUND_Y + 2);
    ctx.lineTo(x + 10, GROUND_Y - 14);
    ctx.stroke();
  }
}

export function drawScene(ctx, game) {
  drawSky(ctx, game);
  drawHills(ctx, game);
  drawBackdrop(ctx, game);
  drawGround(ctx, game);

  for (const pickup of game.pickups) drawPickup(ctx, pickup, game.time);
  for (const obstacle of game.obstacles) drawObstacle(ctx, obstacle, game.time);

  const farmerX = Math.max(40, game.turkey.x - game.farmerGap);
  drawFarmer(ctx, farmerX, game.turkey.runPhase * 0.9, game.time);
  drawTurkey(ctx, game.turkey, game.time);

  for (const particle of game.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, particle.life * 1.6));
    ctx.beginPath();
    ctx.ellipse(particle.x, particle.y, particle.size, particle.size, 0, 0, Math.PI * 2);
    ctx.fillStyle = particle.color;
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.textAlign = 'center';
  for (const floater of game.floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, floater.life));
    ctx.font = 'bold 24px Arial';
    ctx.fillStyle = floater.color;
    ctx.fillText(floater.text, floater.x, floater.y);
  }
  ctx.globalAlpha = 1;
}
