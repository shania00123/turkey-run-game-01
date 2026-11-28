// The turkey: a fixed-x runner whose height, duck and dash the player
// controls. Physics are plain integration with a double-flap jump so tall
// ovens stay clearable at high zone speeds.
export const GROUND_Y = 600;
export const TURKEY_X = 250;

const GRAVITY = 2500;
const JUMP_VELOCITY = -1020;
const FLAP_VELOCITY = -820;
const FAST_FALL = 1500;

export function createTurkey() {
  return {
    x: TURKEY_X,
    y: GROUND_Y,
    vy: 0,
    grounded: true,
    flapsLeft: 1,
    ducking: false,
    dashTime: 0,
    stamina: 100,
    invulnerable: 0,
    runPhase: 0,
    wingPhase: 0,
    stumbleTime: 0,
  };
}

export function turkeyHeight(turkey) {
  return turkey.ducking && turkey.grounded ? 52 : 96;
}

export function turkeyBox(turkey) {
  const height = turkeyHeight(turkey);
  return {
    x: turkey.x - 34,
    y: turkey.y - height,
    w: 72,
    h: height,
  };
}

export function updateTurkey(turkey, dt, input) {
  turkey.runPhase += dt * (turkey.grounded ? 11 : 3);
  turkey.wingPhase += dt * (turkey.grounded ? 6 : 22);
  if (turkey.invulnerable > 0) turkey.invulnerable -= dt;
  if (turkey.stumbleTime > 0) turkey.stumbleTime -= dt;

  turkey.ducking = Boolean(input.duckHeld);
  if (input.jumpPressed) {
    if (turkey.grounded) {
      turkey.vy = JUMP_VELOCITY;
      turkey.grounded = false;
      turkey.flapsLeft = 1;
      turkey.ducking = false;
    } else if (turkey.flapsLeft > 0) {
      turkey.vy = FLAP_VELOCITY;
      turkey.flapsLeft -= 1;
    }
  }
  if (turkey.ducking && !turkey.grounded) {
    turkey.vy = Math.max(turkey.vy, FAST_FALL);
  }
  if (input.dashPressed && turkey.dashTime <= 0 && turkey.stamina >= 30) {
    turkey.dashTime = 0.38;
    turkey.stamina -= 30;
  }
  if (turkey.dashTime > 0) turkey.dashTime -= dt;
  turkey.stamina = Math.min(100, turkey.stamina + dt * 16);

  if (!turkey.grounded || turkey.vy < 0) {
    turkey.vy += GRAVITY * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y) {
      turkey.y = GROUND_Y;
      turkey.vy = 0;
      turkey.grounded = true;
      turkey.flapsLeft = 1;
    }
  }
}

export function isDashing(turkey) {
  return turkey.dashTime > 0;
}
