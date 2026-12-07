// Golden Boot Derby — shots.js
// One job: the ball leaving a foot — passes that travel to a teammate,
// shots that rise towards goal, and the stamina sprinting costs.
// Returns small event objects the main loop turns into sound and feedback.

import {
  PASS_SPEED,
  SHOT_SPEED,
  STAMINA_MAX,
  STAMINA_DRAIN_PER_FRAME,
  STAMINA_REGEN_PER_FRAME,
  WALK_SPEED,
  SPRINT_SPEED,
  PITCH,
} from './config.js';
import { attackedGoalX, allPlayers } from './world.js';

/** Pick the teammate a pass should find: the one best placed ahead of the
 *  passer, towards the opponents' goal, with a clear lane. */
export function pickPassTarget(world, passer) {
  const goalX = attackedGoalX(passer.team);
  const forward = goalX > passer.x ? 1 : -1;
  let best = null;
  let bestScore = -Infinity;
  for (const mate of allPlayers(world)) {
    if (mate.team !== passer.team || mate === passer) continue;
    const dx = mate.x - passer.x;
    const dy = mate.y - passer.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 30) continue;
    // Ahead of the passer scores; sideways is fine, backwards is a last resort.
    const forwardness = (dx * forward) / distance;
    const score = forwardness * 2 - distance / 600;
    if (score > bestScore) {
      bestScore = score;
      best = mate;
    }
  }
  return best;
}

/** Kick the ball to a teammate. The ball leads the receiver so the pass
 *  travels and the receiver runs onto it. */
export function passBall(world, passer) {
  const target = pickPassTarget(world, passer);
  if (!target) return null;
  const ball = world.ball;
  // Aim a little ahead of the receiver's run.
  const aimX = target.x + target.vx * 8;
  const aimY = target.y + target.vy * 8;
  const dx = aimX - ball.x;
  const dy = aimY - ball.y;
  const distance = Math.hypot(dx, dy) || 1;
  ball.owner = null;
  ball.vx = (dx / distance) * PASS_SPEED;
  ball.vy = (dy / distance) * PASS_SPEED;
  ball.z = 0;
  ball.vz = 0;
  ball.cool = 14; // the pass travels before anyone can take it
  world.lastTouch = passer.team;
  return { type: 'pass', from: passer, to: target };
}

/** Shoot at the goal the passer attacks. Aim for the far corner from the
 *  shooter's angle, and lift the ball: it rises, then drops. */
export function shootBall(world, shooter) {
  const ball = world.ball;
  const goalX = attackedGoalX(shooter.team);
  const goalCentreY = PITCH.y + PITCH.height / 2; // pitch centre line
  // Pick the far post from the shooter's position for a placed finish.
  const farPost = shooter.y < goalCentreY
    ? goalCentreY + 55
    : goalCentreY - 55;
  const dx = goalX - ball.x;
  const dy = farPost - ball.y;
  const distance = Math.hypot(dx, dy) || 1;
  ball.owner = null;
  ball.vx = (dx / distance) * SHOT_SPEED;
  ball.vy = (dy / distance) * SHOT_SPEED;
  ball.z = 2;
  ball.vz = 3.2; // the shot rises, then falls back to the grass
  ball.cool = 14; // the shot travels before anyone can take it
  world.lastTouch = shooter.team;
  return { type: 'shot', from: shooter };
}

/** Apply sprint stamina for one frame. Returns the speed the player may
 *  use this frame: full sprint only while stamina remains. */
export function applyStamina(player, wantsSprint) {
  player.sprinting = false;
  if (wantsSprint && player.stamina > 0) {
    player.stamina = Math.max(0, player.stamina - STAMINA_DRAIN_PER_FRAME);
    player.sprinting = true;
    return SPRINT_SPEED;
  }
  player.stamina = Math.min(STAMINA_MAX, player.stamina + STAMINA_REGEN_PER_FRAME);
  return WALK_SPEED;
}
