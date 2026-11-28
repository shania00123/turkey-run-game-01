// Scene rendering: parallax backdrop per zone, ground, actors, particles.
// Backdrop props are placed by a fixed hash of their index, so a staged
// screenshot and a played frame at the same scroll offset look the same.
import { GROUND_Y } from './turkey.js';
import { currentZone, farmerAlertState, VIEW_W } from './world.js';
import { drawFarmer, drawObstacle, drawPickup, drawTurkey, roundedRectPath } from './actors.js';

function hash01(n) {
  let t = (n * 2654435761) >>> 0;
  t ^= t >> 13;
  t = Math.imul(t, 1274126177);
  return ((t ^ (t >> 16)) >>> 0) / 4294967296;
}

function drawSky(ctx, game) {
  const zone = currentZone(game);
  if (zone.backdrop === 'kitchen') {
    ctx.fillStyle = zone.skyTop;
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
    drawKitchenWall(ctx, game);
    return;
  }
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

  drawFallingLeaves(ctx, game);
  drawBirds(ctx, game);
}

function drawFallingLeaves(ctx, game) {
  const leafColors = ['#e67e22', '#c0392b', '#f1c40f', '#d35400'];
  for (let i = 0; i < 16; i += 1) {
    const base = i * 173 + hash01(i * 11 + game.zoneIndex * 7) * 120;
    const x = ((base - game.scrollX * 0.3) % (VIEW_W + 120) + VIEW_W + 120) % (VIEW_W + 120) - 60;
    const y = 130 + ((hash01(i * 5 + 2) * 300 + game.time * 14 * (0.6 + hash01(i))) % 320);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(hash01(i * 3) * 2.4 + game.time * 0.4);
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = leafColors[i % leafColors.length];
    ctx.globalAlpha = 0.75;
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawBirds(ctx, game) {
  ctx.strokeStyle = '#5d4037';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    const x = ((i * 420 + 240 - game.scrollX * 0.08) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
    const y = 150 + i * 46 + Math.sin(game.time * 2 + i) * 6;
    ctx.beginPath();
    ctx.arc(x - 12, y, 12, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 12, y, 12, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
}

function drawKitchenWall(ctx, game) {
  ctx.fillStyle = '#e6cfa3';
  ctx.fillRect(0, 300, VIEW_W, GROUND_Y - 300);
  ctx.fillStyle = '#c8a165';
  ctx.fillRect(0, 300, VIEW_W, 8);
  const offset = game.scrollX * 0.2;
  for (let i = 0; i < 5; i += 1) {
    const x = ((i * 340 - offset) % (VIEW_W + 340) + VIEW_W + 340) % (VIEW_W + 340) - 170;
    ctx.fillStyle = '#fdf6e3';
    ctx.fillRect(x, 150, 150, 110);
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.rect(x, 150, 150, 110);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 75, 150);
    ctx.lineTo(x + 75, 260);
    ctx.moveTo(x, 205);
    ctx.lineTo(x + 150, 205);
    ctx.stroke();
    ctx.fillStyle = '#f7dc6f';
    ctx.beginPath();
    ctx.ellipse(x + 112, 182, 17, 17, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHills(ctx, game) {
  const zone = currentZone(game);
  if (zone.backdrop === 'kitchen') return;
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = zone.hill;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 80) {
    const y = 415 + Math.sin((x + game.scrollX * 0.16) * 0.005 + 2) * 40;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = zone.hill;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 80) {
    const y = 478 + Math.sin((x + game.scrollX * 0.25) * 0.006) * 42;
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

function drawAutumnTree(ctx, x, scale) {
  ctx.save();
  ctx.translate(x, GROUND_Y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#6e4420';
  ctx.fillRect(-7, -120, 14, 120);
  ctx.strokeStyle = '#6e4420';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, -110);
  ctx.lineTo(-34, -150);
  ctx.moveTo(0, -118);
  ctx.lineTo(30, -158);
  ctx.stroke();
  const canopy = [
    [0, -185, 52, '#d35400'],
    [-42, -158, 36, '#e67e22'],
    [42, -160, 38, '#c0392b'],
    [-14, -205, 34, '#f39c12'],
    [22, -198, 30, '#e67e22'],
  ];
  for (const [cx, cy, r, color] of canopy) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, r * 0.82, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.restore();
}

function drawKitchenProp(ctx, x) {
  ctx.save();
  ctx.translate(x, GROUND_Y);
  ctx.fillStyle = '#a9713f';
  ctx.fillRect(-78, -96, 156, 96);
  ctx.fillStyle = '#8d5a2b';
  ctx.fillRect(-78, -96, 156, 12);
  ctx.fillRect(-6, -84, 4, 84);
  ctx.fillStyle = '#f7dc6f';
  ctx.beginPath();
  ctx.ellipse(-40, -48, 5, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(40, -48, 5, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5d4037';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-70, -196);
  ctx.lineTo(70, -196);
  ctx.stroke();
  for (const px of [-44, 0, 44]) {
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px, -196);
    ctx.lineTo(px, -178);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(px, -158, 20, 20, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#95a5a6';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(px, -158, 12, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#bdc3c7';
    ctx.fill();
  }
  ctx.fillStyle = '#e67e22';
  ctx.fillRect(-58, -140, 22, 30);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(38, -136, 18, 26);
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
      drawAutumnTree(ctx, x + 40, 1.15);
      drawPumpkin(ctx, x + 150, 1.2);
      drawPumpkin(ctx, x + 235, 0.8);
      drawPumpkin(ctx, x + 300, 1.5);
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
  if (zone.backdrop === 'kitchen') {
    const tile = 64;
    const tileOffset = game.scrollX % (tile * 2);
    ctx.fillStyle = '#e6cfa3';
    for (let row = 0; row < 2; row += 1) {
      for (let x = -tileOffset + (row % 2) * tile; x < VIEW_W; x += tile * 2) {
        ctx.fillRect(x, GROUND_Y + 12 + row * 52, tile, 48);
      }
    }
  }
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
  drawFarmer(ctx, farmerX, game.turkey.runPhase * 0.9, game.time, farmerAlertState(game));
  drawTurkey(ctx, game.turkey, game.time);
  if (game.hidden) {
    for (const obstacle of game.obstacles) {
      if (obstacle.kind === 'hay' && Math.abs(obstacle.x - game.turkey.x) < 72) {
        ctx.globalAlpha = 0.94;
        drawObstacle(ctx, obstacle, game.time);
        ctx.globalAlpha = 1;
      }
    }
  }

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
