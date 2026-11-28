// Browser boot: canvas setup, keyboard/mouse/touch input, the fixed-step
// loop and screen routing. With ?shot=<name> it renders one staged scene
// and stops, which is how the entry's screenshots are taken.
import { createGame, startRun, updateGame, VIEW_H, VIEW_W } from './world.js';
import { drawScene } from './render.js';
import { drawEndScreen, drawHud, drawPausedScreen, drawTitleScreen, drawZoneClearScreen, TOUCH_BUTTONS } from './hud.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 20261127;
const shotName = params.get('shot');

const audio = createAudio();
let game = createGame(seed);
let paused = false;
const input = { jumpPressed: false, duckHeld: false, dashPressed: false, confirmPressed: false };
const keysDown = new Set();

function draw() {
  drawScene(ctx, game);
  if (game.screen === 'title') drawTitleScreen(ctx, game);
  else if (game.screen === 'caught' || game.screen === 'escaped') {
    drawHud(ctx, game);
    drawEndScreen(ctx, game);
  } else {
    drawHud(ctx, game);
    if (game.screen === 'zoneClear') drawZoneClearScreen(ctx, game);
    if (paused) drawPausedScreen(ctx);
  }
}

function pressJump() {
  input.jumpPressed = true;
  audio.play('jump');
}

function pressDash() {
  input.dashPressed = true;
  audio.play('dash');
}

function confirm() {
  input.confirmPressed = true;
  if (game.screen === 'title' || game.screen === 'caught' || game.screen === 'escaped') {
    game = startRun(game);
    paused = false;
  }
}

window.addEventListener('keydown', (event) => {
  audio.unlock();
  const code = event.code;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowRight'].includes(code)) event.preventDefault();
  if (keysDown.has(code)) return;
  keysDown.add(code);
  if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') pressJump();
  if (code === 'ArrowDown' || code === 'KeyS') input.duckHeld = true;
  if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'ArrowRight' || code === 'KeyD') pressDash();
  if (code === 'Enter') confirm();
  if (code === 'KeyP') paused = !paused;
  if (code === 'KeyM') game.muted = audio.toggleMute();
});

window.addEventListener('keyup', (event) => {
  keysDown.delete(event.code);
  if (event.code === 'ArrowDown' || event.code === 'KeyS') input.duckHeld = false;
});

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  const clientX = event.touches ? event.touches[0].clientX : event.clientX;
  const clientY = event.touches ? event.touches[0].clientY : event.clientY;
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW_W,
    y: ((clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function pointerDown(event) {
  audio.unlock();
  const point = canvasPoint(event);
  if (game.screen !== 'play') {
    confirm();
    return;
  }
  if (paused) {
    paused = false;
    return;
  }
  for (const button of TOUCH_BUTTONS) {
    if (point.x >= button.x && point.x <= button.x + button.w && point.y >= button.y && point.y <= button.y + button.h) {
      if (button.id === 'jump') pressJump();
      if (button.id === 'dash') pressDash();
      if (button.id === 'duck') input.duckHeld = true;
      return;
    }
  }
  pressJump();
}

function pointerUp() {
  input.duckHeld = keysDown.has('ArrowDown') || keysDown.has('KeyS');
}

canvas.addEventListener('mousedown', pointerDown);
canvas.addEventListener('mouseup', pointerUp);
canvas.addEventListener('touchstart', (event) => {
  event.preventDefault();
  pointerDown(event);
}, { passive: false });
canvas.addEventListener('touchend', (event) => {
  event.preventDefault();
  pointerUp();
}, { passive: false });

if (shotName) {
  game = stageShot(shotName, seed);
  draw();
} else {
  let last = performance.now();
  let accumulator = 0;
  const step = 1 / 120;
  function frame(now) {
    accumulator += Math.min(0.1, (now - last) / 1000);
    last = now;
    while (accumulator >= step) {
      if (!paused) {
        updateGame(game, step, input);
        for (const eventName of game.events) audio.play(eventName);
      }
      input.jumpPressed = false;
      input.dashPressed = false;
      input.confirmPressed = false;
      accumulator -= step;
    }
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
