// Character and obstacle drawing. Everything is canvas shapes in one
// flat storybook style: no image assets, so the game loads nothing.
import { GROUND_Y } from './turkey.js';

export function roundedRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI / 2, 0);
  ctx.lineTo(x + w, y + h - r);
  ctx.arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  ctx.lineTo(x + r, y + h);
  ctx.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function circle(ctx, x, y, r, color) {
  ellipse(ctx, x, y, r, r, color);
}

export function drawTurkey(ctx, turkey, time) {
  const ducking = turkey.ducking && turkey.grounded;
  const bodyY = turkey.y - (ducking ? 30 : 52);
  const blink = turkey.invulnerable > 0 && Math.floor(time * 14) % 2 === 0;
  ctx.save();
  ctx.translate(turkey.x, bodyY);
  ctx.scale(1.32, 1.32);
  if (blink) ctx.globalAlpha = 0.45;
  if (turkey.stumbleTime > 0) ctx.rotate(-0.18);

  const legSwing = Math.sin(turkey.runPhase) * 14;
  const legReach = (turkey.y - bodyY - 2) / 1.32;
  ctx.strokeStyle = '#e67e22';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-6, 24);
  ctx.lineTo(-6 + legSwing, legReach);
  ctx.moveTo(12, 24);
  ctx.lineTo(12 - legSwing, legReach);
  ctx.stroke();

  const tailColors = ['#c0392b', '#e67e22', '#f1c40f', '#e67e22', '#c0392b'];
  for (let i = 0; i < tailColors.length; i += 1) {
    ctx.save();
    ctx.translate(-30, -6);
    ctx.rotate(-0.9 + i * 0.42 + Math.sin(turkey.wingPhase * 0.4) * 0.05);
    ellipse(ctx, -20, 0, 26, 9, tailColors[i]);
    ctx.restore();
  }

  ellipse(ctx, 0, 0, ducking ? 46 : 42, ducking ? 26 : 32, '#8d5a2b');
  ellipse(ctx, 4, 6, 30, 20, '#a9713f');

  const flap = Math.sin(turkey.wingPhase) * (turkey.grounded ? 0.15 : 0.7);
  ctx.save();
  ctx.translate(-4, -4);
  ctx.rotate(flap);
  ellipse(ctx, -12, 6, 24, 11, '#6e4420');
  ctx.restore();

  const headX = ducking ? 44 : 38;
  const headY = ducking ? -12 : -34;
  ctx.strokeStyle = '#8d5a2b';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(24, -10);
  ctx.lineTo(headX, headY + 8);
  ctx.stroke();
  circle(ctx, headX, headY, 15, '#a9713f');
  ctx.beginPath();
  ctx.moveTo(headX + 12, headY - 2);
  ctx.lineTo(headX + 28, headY + 2);
  ctx.lineTo(headX + 12, headY + 7);
  ctx.closePath();
  ctx.fillStyle = '#f39c12';
  ctx.fill();
  ellipse(ctx, headX + 8, headY + 12, 5, 9, '#e74c3c');
  circle(ctx, headX + 5, headY - 4, 3.4, '#1c1c1c');
  circle(ctx, headX + 6.4, headY - 5.4, 1.2, '#ffffff');

  ctx.fillStyle = '#2a9d8f';
  roundedRectPath(ctx, 16, headY + 16, 26, 9, 4);
  ctx.fill();
  ctx.restore();
}

export function drawFarmerAlertBubble(ctx, alert) {
  if (alert === 'chase') return;
  ctx.save();
  ctx.translate(26, -196);
  circle(ctx, 0, 0, 17, alert === 'corner' ? '#e74c3c' : '#ffffff');
  ctx.beginPath();
  ctx.moveTo(-6, 13);
  ctx.lineTo(-13, 26);
  ctx.lineTo(4, 15);
  ctx.closePath();
  ctx.fillStyle = alert === 'corner' ? '#e74c3c' : '#ffffff';
  ctx.fill();
  ctx.fillStyle = alert === 'corner' ? '#ffffff' : '#2a9d8f';
  ctx.font = 'bold 24px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(alert === 'corner' ? '!' : '?', 0, 8);
  ctx.restore();
}

export function drawFarmer(ctx, x, runPhase, time, alert) {
  const y = GROUND_Y;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.28, 1.28);
  const swing = Math.sin(runPhase) * 16;
  ctx.strokeStyle = '#34495e';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(swing, -4);
  ctx.moveTo(0, -52);
  ctx.lineTo(-swing, -4);
  ctx.stroke();
  ctx.fillStyle = '#2c3e50';
  roundedRectPath(ctx, -16, -96, 34, 48, 7);
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  roundedRectPath(ctx, -18, -122, 38, 32, 8);
  ctx.fill();
  circle(ctx, 2, -138, 15, '#f2c094');
  ctx.fillStyle = '#7d5a29';
  roundedRectPath(ctx, -22, -156, 48, 10, 5);
  ctx.fill();
  roundedRectPath(ctx, -12, -170, 28, 16, 5);
  ctx.fill();
  circle(ctx, 8, -140, 2.6, '#1c1c1c');
  ctx.strokeStyle = '#1c1c1c';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(7, -130, 6, 0.2, 2.4);
  ctx.stroke();

  const netBob = Math.sin(time * 7) * 5;
  ctx.strokeStyle = '#8d5a2b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(16, -104);
  ctx.lineTo(86, -128 + netBob);
  ctx.stroke();
  ctx.strokeStyle = '#5d6d7e';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(104, -126 + netBob, 22, 28, 0.3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.4;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(88, -126 + netBob + i * 12);
    ctx.lineTo(120, -126 + netBob + i * 12);
    ctx.stroke();
  }
  drawFarmerAlertBubble(ctx, alert || 'chase');
  ctx.restore();
}

export function drawDog(ctx, obstacle) {
  const y = GROUND_Y;
  ctx.save();
  ctx.translate(obstacle.x, y);
  const swing = Math.sin(obstacle.phase * 2.2) * 10;
  ctx.strokeStyle = '#6e4420';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-24, -22);
  ctx.lineTo(-24 + swing, -2);
  ctx.moveTo(22, -22);
  ctx.lineTo(22 - swing, -2);
  ctx.stroke();
  ellipse(ctx, 0, -34, 42, 20, '#b07a3f');
  circle(ctx, -44, -46, 16, '#b07a3f');
  ellipse(ctx, -58, -40, 12, 7, '#8d5a2b');
  ellipse(ctx, -38, -58, 6, 12, '#6e4420');
  circle(ctx, -48, -48, 2.6, '#1c1c1c');
  ctx.strokeStyle = '#8d5a2b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(38, -42);
  ctx.lineTo(54, -58 + Math.sin(obstacle.phase * 3) * 5);
  ctx.stroke();
  ctx.fillStyle = '#e74c3c';
  roundedRectPath(ctx, -34, -52, 14, 7, 3);
  ctx.fill();
  ctx.restore();
}

function drawFence(ctx, obstacle) {
  ctx.save();
  ctx.translate(obstacle.x, GROUND_Y);
  ctx.fillStyle = '#8d5a2b';
  for (const px of [-30, 0, 30]) {
    roundedRectPath(ctx, px - 6, -66, 12, 66, 3);
    ctx.fill();
  }
  ctx.fillStyle = '#a9713f';
  roundedRectPath(ctx, -40, -56, 80, 11, 3);
  ctx.fill();
  roundedRectPath(ctx, -40, -30, 80, 11, 3);
  ctx.fill();
  ctx.restore();
}

function drawHay(ctx, obstacle) {
  ctx.save();
  ctx.translate(obstacle.x, GROUND_Y);
  ellipse(ctx, 0, -27, 46, 27, '#e8c766');
  ellipse(ctx, 0, -27, 32, 18, '#d9b44a');
  ellipse(ctx, 0, -27, 16, 9, '#c9a23a');
  ctx.strokeStyle = '#b98a2e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-34, -44);
  ctx.lineTo(-20, -10);
  ctx.moveTo(30, -46);
  ctx.lineTo(20, -8);
  ctx.stroke();
  ctx.fillStyle = '#7d5a29';
  ctx.fillRect(-3, -86, 6, 34);
  ctx.fillStyle = '#2a9d8f';
  roundedRectPath(ctx, -30, -108, 60, 24, 5);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE', 0, -91);
  ctx.restore();
}

function drawOven(ctx, obstacle, time) {
  ctx.save();
  ctx.translate(obstacle.x, GROUND_Y);
  ctx.scale(1.14, 1.14);
  ctx.fillStyle = '#4a4a52';
  roundedRectPath(ctx, -58, -100, 116, 100, 10);
  ctx.fill();
  ctx.fillStyle = '#33333b';
  roundedRectPath(ctx, -58, -100, 116, 18, 8);
  ctx.fill();
  for (const bx of [-36, -12, 12, 36]) circle(ctx, bx, -91, 5, '#1c1c1c');
  ctx.fillStyle = '#202027';
  roundedRectPath(ctx, -42, -72, 84, 56, 7);
  ctx.fill();
  const flicker = 0.75 + Math.sin(time * 11 + obstacle.phase) * 0.25;
  ctx.globalAlpha = flicker;
  ellipse(ctx, 0, -40, 26, 13, '#e67e22');
  ellipse(ctx, 0, -42, 15, 8, '#f1c40f');
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ecf0f1';
  ctx.font = 'bold 15px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('350°', 0, -24);
  ctx.fillStyle = '#95a5a6';
  roundedRectPath(ctx, 34, -132, 16, 34, 4);
  ctx.fill();
  ellipse(ctx, 44, -142 - Math.sin(time * 3 + obstacle.phase) * 4, 10, 7, '#dfe6e9');
  ctx.restore();
}

function drawKnife(ctx, obstacle, time) {
  ctx.save();
  ctx.translate(obstacle.x, GROUND_Y);
  ctx.fillStyle = '#7f8c8d';
  roundedRectPath(ctx, -8, -190, 16, 190, 4);
  ctx.fill();
  ctx.save();
  ctx.translate(0, -188);
  ctx.rotate(Math.sin(time * 2.6 + obstacle.phase) * 0.16);
  ctx.fillStyle = '#2c3e50';
  roundedRectPath(ctx, -7, 0, 14, 34, 5);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-14, 34);
  ctx.lineTo(14, 34);
  ctx.lineTo(9, 118);
  ctx.lineTo(0, 142);
  ctx.lineTo(-9, 118);
  ctx.closePath();
  ctx.fillStyle = '#dfe6e9';
  ctx.fill();
  ctx.strokeStyle = '#95a5a6';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#c0392b';
  roundedRectPath(ctx, -34, -216, 68, 22, 5);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('DUCK!', 0, -200);
  ctx.restore();
}

export function drawObstacle(ctx, obstacle, time) {
  if (obstacle.kind === 'fence') drawFence(ctx, obstacle);
  else if (obstacle.kind === 'hay') drawHay(ctx, obstacle);
  else if (obstacle.kind === 'oven') drawOven(ctx, obstacle, time);
  else if (obstacle.kind === 'knife') drawKnife(ctx, obstacle, time);
  else if (obstacle.kind === 'dog') drawDog(ctx, obstacle);
}

export function drawPickup(ctx, pickup, time) {
  const bob = Math.sin(pickup.phase) * 5;
  ctx.save();
  ctx.translate(pickup.x, pickup.y + bob);
  if (pickup.kind === 'feather') {
    ctx.rotate(0.5);
    ellipse(ctx, 0, 0, 9, 20, '#f39c12');
    ellipse(ctx, 0, 2, 5, 14, '#f7dc6f');
    ctx.strokeStyle = '#b9770e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(0, 20);
    ctx.stroke();
  } else if (pickup.kind === 'corn') {
    ctx.rotate(-0.4);
    ellipse(ctx, 0, 0, 11, 20, '#f1c40f');
    ctx.fillStyle = '#d4ac0d';
    for (const ky of [-12, -4, 4, 12]) {
      roundedRectPath(ctx, -8, ky - 3, 16, 5, 2);
      ctx.fill();
    }
    ellipse(ctx, -8, 16, 7, 13, '#27ae60');
    ellipse(ctx, 8, 16, 7, 13, '#27ae60');
  } else {
    ctx.rotate(0.3 + Math.sin(time * 3) * 0.08);
    ellipse(ctx, 0, 0, 12, 24, '#2a9d8f');
    ellipse(ctx, 0, 2, 7, 17, '#a8e6cf');
    ctx.strokeStyle = '#f1c40f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(0, 24);
    ctx.stroke();
    circle(ctx, 0, -26, 5, '#f1c40f');
  }
  ctx.restore();
}

export function drawHeart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.lineTo(-11, -2);
  ctx.arc(-6, -6, 6, Math.PI * 0.9, Math.PI * 2.1);
  ctx.arc(6, -6, 6, Math.PI * 0.9, Math.PI * 2.1);
  ctx.lineTo(0, 10);
  ctx.closePath();
  ctx.fillStyle = filled ? '#e74c3c' : '#bdc3c7';
  ctx.fill();
  ctx.restore();
}
