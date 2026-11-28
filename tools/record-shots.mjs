// Records the staged screenshot scenes as drawing commands. It runs the
// game's own modules (world, render, HUD) against a canvas stand-in that
// writes down every path, fill and text run, so tools/render-shots.py can
// paint exactly what the browser paints. Run:
//   node tools/record-shots.mjs > tools/shots-data.json
import { drawScene } from '../game/src/render.js';
import { drawEndScreen, drawHud, drawTitleScreen } from '../game/src/hud.js';
import { stageShot } from '../game/src/shots.js';

function multiply(m, n) {
  return [
    m[0] * n[0] + m[2] * n[1],
    m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3],
    m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4],
    m[1] * n[4] + m[3] * n[5] + m[5],
  ];
}

function apply(m, x, y) {
  return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}

function createRecorder(commands) {
  const stack = [];
  let matrix = [1, 0, 0, 1, 0, 0];
  let subpaths = [];
  let current = null;

  function ensureCurrent() {
    if (!current) {
      current = { points: [], closed: false };
      subpaths.push(current);
    }
    return current;
  }

  function styleValue(style) {
    return typeof style === 'string' ? style : '#000000';
  }

  const ctx = {
    fillStyle: '#000000',
    strokeStyle: '#000000',
    lineWidth: 1,
    globalAlpha: 1,
    font: '10px Arial',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    save() {
      stack.push({
        matrix: [...matrix],
        fillStyle: ctx.fillStyle,
        strokeStyle: ctx.strokeStyle,
        lineWidth: ctx.lineWidth,
        globalAlpha: ctx.globalAlpha,
        font: ctx.font,
        textAlign: ctx.textAlign,
      });
    },
    restore() {
      const saved = stack.pop();
      if (!saved) return;
      matrix = saved.matrix;
      ctx.fillStyle = saved.fillStyle;
      ctx.strokeStyle = saved.strokeStyle;
      ctx.lineWidth = saved.lineWidth;
      ctx.globalAlpha = saved.globalAlpha;
      ctx.font = saved.font;
      ctx.textAlign = saved.textAlign;
    },
    translate(x, y) {
      matrix = multiply(matrix, [1, 0, 0, 1, x, y]);
    },
    rotate(angle) {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      matrix = multiply(matrix, [cos, sin, -sin, cos, 0, 0]);
    },
    scale(x, y) {
      matrix = multiply(matrix, [x, 0, 0, y, 0, 0]);
    },
    beginPath() {
      subpaths = [];
      current = null;
    },
    moveTo(x, y) {
      current = { points: [apply(matrix, x, y)], closed: false };
      subpaths.push(current);
    },
    lineTo(x, y) {
      ensureCurrent().points.push(apply(matrix, x, y));
    },
    closePath() {
      if (current) current.closed = true;
    },
    rect(x, y, w, h) {
      subpaths.push({
        points: [apply(matrix, x, y), apply(matrix, x + w, y), apply(matrix, x + w, y + h), apply(matrix, x, y + h)],
        closed: true,
      });
      current = null;
    },
    arc(x, y, radius, start, end) {
      const target = ensureCurrent();
      const segments = 40;
      for (let i = 0; i <= segments; i += 1) {
        const angle = start + ((end - start) * i) / segments;
        target.points.push(apply(matrix, x + Math.cos(angle) * radius, y + Math.sin(angle) * radius));
      }
      if (Math.abs(end - start) >= Math.PI * 2 - 0.01) target.closed = true;
    },
    ellipse(x, y, rx, ry, rotation, start, end) {
      const points = [];
      const segments = 48;
      const cosR = Math.cos(rotation || 0);
      const sinR = Math.sin(rotation || 0);
      for (let i = 0; i <= segments; i += 1) {
        const angle = start + ((end - start) * i) / segments;
        const px = Math.cos(angle) * rx;
        const py = Math.sin(angle) * ry;
        points.push(apply(matrix, x + px * cosR - py * sinR, y + px * sinR + py * cosR));
      }
      const closed = Math.abs(end - start) >= Math.PI * 2 - 0.01;
      if (current && current.points.length > 0) {
        for (const point of points) current.points.push(point);
        if (closed) current.closed = true;
      } else {
        subpaths.push({ points, closed });
        current = null;
      }
    },
    fill() {
      for (const sub of subpaths) {
        if (sub.points.length < 3) continue;
        commands.push({ type: 'poly', points: sub.points, fill: styleValue(ctx.fillStyle), alpha: ctx.globalAlpha });
      }
    },
    stroke() {
      const scale = Math.sqrt(matrix[0] * matrix[0] + matrix[1] * matrix[1]) || 1;
      for (const sub of subpaths) {
        if (sub.points.length < 2) continue;
        commands.push({
          type: 'lines',
          points: sub.points,
          stroke: styleValue(ctx.strokeStyle),
          width: ctx.lineWidth * scale,
          closed: sub.closed,
          alpha: ctx.globalAlpha,
        });
      }
    },
    fillRect(x, y, w, h) {
      commands.push({
        type: 'poly',
        points: [apply(matrix, x, y), apply(matrix, x + w, y), apply(matrix, x + w, y + h), apply(matrix, x, y + h)],
        fill: styleValue(ctx.fillStyle),
        alpha: ctx.globalAlpha,
      });
    },
    fillText(value, x, y) {
      const point = apply(matrix, x, y);
      const sizeMatch = /(\d+(?:\.\d+)?)px/.exec(ctx.font);
      const scale = Math.sqrt(matrix[0] * matrix[0] + matrix[1] * matrix[1]) || 1;
      commands.push({
        type: 'text',
        text: String(value),
        x: point[0],
        y: point[1],
        size: (sizeMatch ? Number(sizeMatch[1]) : 10) * scale,
        bold: ctx.font.includes('bold'),
        colour: styleValue(ctx.fillStyle),
        align: ctx.textAlign,
        alpha: ctx.globalAlpha,
      });
    },
  };
  return ctx;
}

function recordShot(name) {
  const game = stageShot(name, 20261127);
  const commands = [];
  const ctx = createRecorder(commands);
  drawScene(ctx, game);
  if (game.screen === 'title') drawTitleScreen(ctx, game);
  else {
    drawHud(ctx, game);
    if (game.screen === 'escaped' || game.screen === 'caught') drawEndScreen(ctx, game);
  }
  return commands;
}

const shots = {
  '1-cover.jpg': recordShot('cover'),
  '2-title.jpg': recordShot('title'),
  '3-kitchen.jpg': recordShot('kitchen'),
  '4-escaped.jpg': recordShot('escaped'),
};
process.stdout.write(JSON.stringify(shots));
