// Game state and rules: spawning, collisions, the farmer chase, scoring
// and zone progression. Rendering reads this state; it never writes it.
import { createRandom } from './random.js';
import { ZONES, zoneAt } from './zones.js';
import { GROUND_Y, createTurkey, isDashing, turkeyBox, updateTurkey } from './turkey.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
const PIXELS_PER_METER = 12;
const MAX_LIVES = 5;

export const OBSTACLE_SIZES = {
  fence: { w: 76, h: 66 },
  hay: { w: 92, h: 54 },
  oven: { w: 116, h: 100 },
  dog: { w: 96, h: 58 },
  knife: { w: 30, h: 170 },
};

export function createGame(seed) {
  const game = {
    screen: 'title',
    random: createRandom(seed),
    seed,
    time: 0,
    zoneIndex: 0,
    zoneMeters: 0,
    totalMeters: 0,
    score: 0,
    feathers: 0,
    corn: 0,
    nearMisses: 0,
    combo: 0,
    bestCombo: 0,
    lives: 3,
    farmerGap: 250,
    hidden: false,
    hideTimer: 0,
    turkey: createTurkey(),
    obstacles: [],
    pickups: [],
    particles: [],
    floaters: [],
    nextSpawnIn: 420,
    nextPickupIn: 260,
    zoneClearTimer: 0,
    scrollX: 0,
    caughtReason: '',
    muted: false,
    events: [],
  };
  return game;
}

export function startRun(game) {
  const fresh = createGame(game.seed);
  fresh.screen = 'play';
  fresh.muted = game.muted;
  return fresh;
}

export function currentZone(game) {
  return zoneAt(game.zoneIndex);
}

// The farmer's visible state: cornering the turkey when the gap is
// small, searching when the turkey has just hidden in a haystack, and
// chasing otherwise. The HUD and the farmer's alert bubble read this.
export function farmerAlertState(game) {
  if (game.hideTimer > 0) return 'search';
  if (game.farmerGap < 160) return 'corner';
  return 'chase';
}

// Ducking inside a haystack hides the turkey: the farmer loses the
// trail, the gap grows back, and each haystack pays a hide bonus once.
function updateHaystackHide(game, dt) {
  const turkey = game.turkey;
  let hiding = false;
  for (const obstacle of game.obstacles) {
    if (obstacle.kind !== 'hay') continue;
    const inHay = Math.abs(obstacle.x - turkey.x) < 72 && turkey.ducking && turkey.grounded;
    if (!inHay) continue;
    hiding = true;
    if (!obstacle.hideScored) {
      obstacle.hideScored = true;
      game.score += 40;
      game.events.push('hide');
      addFloater(game, turkey.x + 30, turkey.y - 120, 'HIDDEN! +40', '#2a9d8f');
      burst(game, turkey.x, turkey.y - 30, '#e8c766', 6);
    }
  }
  game.hidden = hiding;
  if (hiding) game.hideTimer = 1.4;
  else if (game.hideTimer > 0) game.hideTimer -= dt;
}

export function scrollSpeed(game) {
  const zone = currentZone(game);
  const ramp = Math.min(70, game.zoneMeters * 0.05);
  const stumble = game.turkey.stumbleTime > 0 ? 0.55 : 1;
  return (zone.speed + ramp) * stumble * (isDashing(game.turkey) ? 1.45 : 1);
}

function obstacleBox(obstacle) {
  if (obstacle.kind === 'knife') {
    return { x: obstacle.x - 12, y: GROUND_Y - 176, w: 24, h: 118 };
  }
  const size = OBSTACLE_SIZES[obstacle.kind];
  return { x: obstacle.x - size.w / 2 + 8, y: GROUND_Y - size.h + 6, w: size.w - 16, h: size.h - 6 };
}

function pickupBox(pickup) {
  return { x: pickup.x - 16, y: pickup.y - 16, w: 32, h: 32 };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function spawnObstacle(game, x) {
  const zone = currentZone(game);
  const kind = game.random.pick(zone.obstacles);
  const obstacle = { kind, x, passed: false, phase: game.random.range(0, 6.28) };
  game.obstacles.push(obstacle);
  return obstacle;
}

export function spawnPickup(game, x) {
  const roll = game.random.next();
  const kind = roll < 0.62 ? 'feather' : roll < 0.9 ? 'corn' : 'pardon';
  const high = game.random.chance(0.45);
  const pickup = {
    kind,
    x,
    y: high ? GROUND_Y - 190 : GROUND_Y - 70,
    phase: game.random.range(0, 6.28),
    taken: false,
  };
  game.pickups.push(pickup);
  return pickup;
}

function addFloater(game, x, y, text, color) {
  game.floaters.push({ x, y, text, color, life: 1.1 });
}

function burst(game, x, y, color, count) {
  for (let i = 0; i < count; i += 1) {
    game.particles.push({
      x,
      y,
      vx: game.random.range(-160, 220),
      vy: game.random.range(-260, -40),
      life: game.random.range(0.4, 0.9),
      color,
      size: game.random.range(3, 7),
    });
  }
}

export function applyStumble(game, obstacle) {
  const turkey = game.turkey;
  turkey.stumbleTime = 0.7;
  turkey.invulnerable = 1.4;
  game.combo = 0;
  game.farmerGap -= 95;
  game.events.push('hit');
  addFloater(game, turkey.x, turkey.y - 130, 'STUMBLE!', '#e74c3c');
  burst(game, turkey.x, turkey.y - 40, '#c98a4b', 10);
  obstacle.passed = true;
  if (game.farmerGap <= 30) applyFarmerCatch(game);
}

export function applyFarmerCatch(game) {
  game.lives -= 1;
  game.events.push('caught-hit');
  if (game.lives <= 0) {
    game.screen = 'caught';
    game.caughtReason = 'The farmer netted you at the fence line.';
    return;
  }
  game.farmerGap = 230;
  game.turkey.invulnerable = 2;
  addFloater(game, game.turkey.x, game.turkey.y - 150, 'NETTED! -1 LIFE', '#c0392b');
}

function collectPickup(game, pickup) {
  pickup.taken = true;
  const turkey = game.turkey;
  if (pickup.kind === 'feather') {
    game.feathers += 1;
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const points = 25 + Math.min(50, game.combo * 5);
    game.score += points;
    addFloater(game, pickup.x, pickup.y - 24, `+${points}`, '#f39c12');
    game.events.push('feather');
  } else if (pickup.kind === 'corn') {
    game.corn += 1;
    game.score += 50;
    turkey.stamina = Math.min(100, turkey.stamina + 45);
    addFloater(game, pickup.x, pickup.y - 24, 'CORN +STAMINA', '#f1c40f');
    game.events.push('corn');
  } else {
    game.score += 150;
    if (game.lives < MAX_LIVES) game.lives += 1;
    addFloater(game, pickup.x, pickup.y - 24, 'PARDON FEATHER +1 LIFE', '#2a9d8f');
    game.events.push('pardon');
  }
  burst(game, pickup.x, pickup.y, '#f7dc6f', 6);
}

export function advanceZone(game) {
  game.score += 500;
  game.events.push('zone-clear');
  if (game.zoneIndex >= ZONES.length - 1) {
    game.screen = 'escaped';
    return;
  }
  game.zoneIndex += 1;
  game.zoneMeters = 0;
  game.obstacles = [];
  game.pickups = [];
  game.nextSpawnIn = 520;
  game.screen = 'zoneClear';
  game.zoneClearTimer = 2.2;
}

export function updateGame(game, dt, input) {
  game.events = [];
  if (game.screen === 'title') {
    game.time += dt;
    game.turkey.runPhase += dt * 8;
    game.turkey.wingPhase += dt * 5;
    return;
  }
  if (game.screen === 'zoneClear') {
    game.time += dt;
    game.zoneClearTimer -= dt;
    if (game.zoneClearTimer <= 0 || input.confirmPressed) game.screen = 'play';
    return;
  }
  if (game.screen !== 'play') return;

  game.time += dt;
  updateTurkey(game.turkey, dt, input);
  const speed = scrollSpeed(game);
  game.scrollX += speed * dt;
  const meters = (speed * dt) / PIXELS_PER_METER;
  game.zoneMeters += meters;
  game.totalMeters += meters;
  game.score += meters * 2;

  updateHaystackHide(game, dt);
  if (game.hidden) {
    game.farmerGap += dt * 55;
  } else {
    game.farmerGap -= dt * (7 + game.zoneIndex * 2.2);
    if (game.farmerGap < 160) game.farmerGap -= dt * 6;
  }
  if (isDashing(game.turkey)) game.farmerGap += dt * 130;
  game.farmerGap = Math.min(300, game.farmerGap);
  if (game.farmerGap <= 30) applyFarmerCatch(game);
  if (game.screen !== 'play') return;

  game.nextSpawnIn -= speed * dt;
  if (game.nextSpawnIn <= 0) {
    spawnObstacle(game, VIEW_W + 120);
    const gap = currentZone(game).spawnGap;
    game.nextSpawnIn = game.random.range(gap[0], gap[1]);
  }
  game.nextPickupIn -= speed * dt;
  if (game.nextPickupIn <= 0) {
    spawnPickup(game, VIEW_W + 80);
    game.nextPickupIn = game.random.range(340, 640);
  }

  const box = turkeyBox(game.turkey);
  for (const obstacle of game.obstacles) {
    obstacle.x -= speed * dt + (obstacle.kind === 'dog' ? 150 * dt : 0);
    obstacle.phase += dt * 6;
    if (!obstacle.passed && obstacle.x < game.turkey.x - 60) {
      obstacle.passed = true;
      const clearance = Math.abs(obstacleBox(obstacle).y - (box.y + box.h));
      if (clearance < 46 && game.turkey.invulnerable <= 0) {
        game.nearMisses += 1;
        game.combo += 1;
        game.bestCombo = Math.max(game.bestCombo, game.combo);
        game.score += 15;
        addFloater(game, game.turkey.x + 40, game.turkey.y - 140, 'NEAR MISS +15', '#2980b9');
        game.events.push('near-miss');
      }
    }
    const shelteredByHay = obstacle.kind === 'hay' && game.hidden;
    if (!shelteredByHay && game.turkey.invulnerable <= 0 && overlaps(box, obstacleBox(obstacle))) {
      applyStumble(game, obstacle);
      if (game.screen !== 'play') return;
    }
  }
  game.obstacles = game.obstacles.filter((obstacle) => obstacle.x > -160);

  for (const pickup of game.pickups) {
    pickup.x -= speed * dt;
    pickup.phase += dt * 4;
    if (!pickup.taken && overlaps(box, pickupBox(pickup))) collectPickup(game, pickup);
  }
  game.pickups = game.pickups.filter((pickup) => !pickup.taken && pickup.x > -80);

  for (const particle of game.particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 700 * dt;
    particle.life -= dt;
  }
  game.particles = game.particles.filter((particle) => particle.life > 0);
  for (const floater of game.floaters) {
    floater.y -= 42 * dt;
    floater.life -= dt;
  }
  game.floaters = game.floaters.filter((floater) => floater.life > 0);

  if (game.zoneMeters >= currentZone(game).goalMeters) advanceZone(game);
}

export function finalScore(game) {
  return Math.floor(game.score);
}
