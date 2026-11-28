// Staged screenshot scenes. Each one builds a real game state with the
// game's own rules and actors placed mid-action, so a screenshot taken
// with ?shot=<name> (or recorded by tools/record-shots.mjs) shows exactly
// what the game draws in play.
import { createGame } from './world.js';
import { GROUND_Y } from './turkey.js';

function stagedBase(seed) {
  const game = createGame(seed);
  game.screen = 'play';
  game.time = 12.4;
  game.turkey.runPhase = 3.1;
  game.turkey.wingPhase = 5.2;
  return game;
}

function addObstacle(game, kind, x, phase) {
  game.obstacles.push({ kind, x, passed: false, phase: phase || 1.3 });
}

function addPickup(game, kind, x, y, phase) {
  game.pickups.push({ kind, x, y, phase: phase || 0.8, taken: false });
}

export function stageCoverShot(seed) {
  const game = stagedBase(seed);
  game.zoneIndex = 2;
  game.zoneMeters = 640;
  game.totalMeters = 2440;
  game.score = 5210;
  game.feathers = 23;
  game.combo = 6;
  game.bestCombo = 9;
  game.lives = 3;
  game.farmerGap = 150;
  game.scrollX = 4550;
  game.turkey.y = GROUND_Y - 148;
  game.turkey.grounded = false;
  game.turkey.vy = -260;
  game.turkey.stamina = 72;
  addObstacle(game, 'oven', 350, 2.1);
  addObstacle(game, 'knife', 730, 1.4);
  addObstacle(game, 'hay', 905, 1.9);
  addObstacle(game, 'dog', 1095, 4.2);
  addPickup(game, 'feather', 455, GROUND_Y - 285, 1.1);
  addPickup(game, 'feather', 525, GROUND_Y - 315, 2.0);
  addPickup(game, 'feather', 595, GROUND_Y - 285, 1.6);
  addPickup(game, 'corn', 985, GROUND_Y - 90, 0.4);
  game.floaters.push({ x: 430, y: GROUND_Y - 335, text: 'NEAR MISS +15', color: '#2980b9', life: 1 });
  game.floaters.push({ x: 175, y: GROUND_Y - 300, text: 'SPOTTED!', color: '#e74c3c', life: 1 });
  return game;
}

export function stageTitleShot(seed) {
  const game = stagedBase(seed);
  game.screen = 'title';
  game.zoneIndex = 0;
  game.scrollX = 900;
  game.farmerGap = 190;
  addObstacle(game, 'fence', 980, 0.9);
  addPickup(game, 'feather', 700, GROUND_Y - 90, 1.4);
  return game;
}

export function stageKitchenShot(seed) {
  const game = stagedBase(seed);
  game.zoneIndex = 3;
  game.zoneMeters = 905;
  game.totalMeters = 3905;
  game.score = 8840;
  game.feathers = 41;
  game.combo = 4;
  game.bestCombo = 12;
  game.lives = 2;
  game.farmerGap = 148;
  game.scrollX = 9450;
  game.turkey.ducking = true;
  game.turkey.stamina = 48;
  addObstacle(game, 'knife', 300, 0.6);
  addObstacle(game, 'oven', 700, 3.3);
  addObstacle(game, 'knife', 1060, 2.2);
  addPickup(game, 'pardon', 880, GROUND_Y - 200, 1.9);
  addPickup(game, 'feather', 520, GROUND_Y - 70, 0.2);
  game.floaters.push({ x: 170, y: GROUND_Y - 300, text: 'SPOTTED!', color: '#e74c3c', life: 1 });
  return game;
}

export function stageEscapedShot(seed) {
  const game = stagedBase(seed);
  game.screen = 'escaped';
  game.zoneIndex = 4;
  game.zoneMeters = 1600;
  game.totalMeters = 6000;
  game.score = 14980;
  game.feathers = 87;
  game.nearMisses = 31;
  game.bestCombo = 14;
  game.lives = 2;
  game.farmerGap = 285;
  game.scrollX = 14355;
  addObstacle(game, 'fence', 1040, 1.0);
  addPickup(game, 'feather', 820, GROUND_Y - 120, 1.2);
  return game;
}

export function stageShot(name, seed) {
  if (name === 'title') return stageTitleShot(seed);
  if (name === 'kitchen') return stageKitchenShot(seed);
  if (name === 'escaped') return stageEscapedShot(seed);
  return stageCoverShot(seed);
}
