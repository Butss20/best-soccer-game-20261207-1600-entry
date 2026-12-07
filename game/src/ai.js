// Golden Boot Derby — ai.js
// One job: move every player the human does not control — teammates holding
// a shape, opponents pressing the ball, and goalkeepers guarding the line.

import { AI_SPEED, KEEPER_SPEED, PITCH } from './config.js';
import {
  anchorPosition,
  attackedGoalX,
  defendedGoalX,
  nearestToBall,
  allPlayers,
} from './world.js';
import { shootBall, passBall } from './shots.js';

/** Steer a player towards a point at a speed, writing its velocity. */
function steerTowards(player, x, y, speed) {
  const dx = x - player.x;
  const dy = y - player.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 4) {
    player.vx = 0;
    player.vy = 0;
    return;
  }
  player.vx = (dx / distance) * speed;
  player.vy = (dy / distance) * speed;
}

/** Where a goalkeeper should stand: on the line between the ball and the
 *  centre of their goal, a step off the line, rushing out when the ball
 *  comes close. */
function keeperTarget(world, keeper) {
  const goalX = defendedGoalX(keeper.team);
  const centreY = PITCH.y + PITCH.height / 2;
  const ball = world.ball;
  const ballDistance = Math.hypot(ball.x - goalX, ball.y - centreY);
  const offLine = ballDistance < 190 ? 55 : 26;
  const direction = keeper.team === 'home' ? 1 : -1;
  const t = Math.max(0, Math.min(1, (ball.y - (PITCH.y + 60)) / (PITCH.height - 120)));
  return {
    x: goalX + direction * offLine,
    y: PITCH.y + 60 + t * (PITCH.height - 120),
  };
}

/** Run one AI frame for every player except `controlled` (the human's).
 *  `hasBall` says which team owns the ball right now. */
export function stepAI(world, controlled) {
  const ball = world.ball;
  const ballTeam = ball.owner ? ball.owner.team : world.lastTouch;

  for (const player of allPlayers(world)) {
    if (player === controlled) continue;

    if (player.isKeeper) {
      // After a save, the keeper does not hold the ball: they play it out
      // to an outfield teammate up the pitch.
      if (ball.owner === player) passBall(world, player);
      const target = keeperTarget(world, player);
      steerTowards(player, target.x, target.y, KEEPER_SPEED);
      continue;
    }

    // The ball carrier does not stand still: they dribble up the pitch in
    // their own lane, and shoot once they are in range of the goal.
    if (ball.owner === player) {
      const goalX = attackedGoalX(player.team);
      const centreY = PITCH.y + PITCH.height / 2;
      const distanceToGoal = Math.hypot(goalX - player.x, centreY - player.y);
      if (distanceToGoal < 280) {
        shootBall(world, player);
        steerTowards(player, goalX, centreY, AI_SPEED);
      } else {
        const laneY = centreY + (player.index - 2) * 55;
        steerTowards(player, goalX, laneY, AI_SPEED);
      }
      continue;
    }

    const anchor = anchorPosition(player.team, player.anchor);
    const isBallTeam = player.team === ballTeam;
    const nearest = nearestToBall(world, player.team);
    const isChaser = nearest === player;

    if (isBallTeam) {
      // Attacking shape: hold the formation, shifted up the pitch towards
      // the ball, and the two nearest outfielders make supporting runs.
      const push = 90;
      const direction = player.team === 'home' ? 1 : -1;
      let x = anchor.x + direction * push * 0.4;
      let y = anchor.y + (ball.y - anchor.y) * 0.25;
      if (isChaser && !ball.owner) {
        // The ball is loose: the nearest teammate goes and gets it.
        x = ball.x;
        y = ball.y;
      } else if (ball.owner && ball.owner.team === player.team && ball.owner !== player) {
        // Support the carrier: offer a lane ahead of the ball.
        x = ball.x + direction * 90;
        y = anchor.y + (ball.y - anchor.y) * 0.45;
      }
      steerTowards(player, x, y, AI_SPEED);
    } else {
      // Defending shape: the two nearest press the ball, the rest hold a
      // goal-side line between the ball and their own goal.
      if (isChaser || nearestToBall(world, player.team) === player) {
        const pressers = allPlayers(world)
          .filter((p) => p.team === player.team && !p.isKeeper)
          .sort((a, b) => Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y));
        if (pressers[0] === player || pressers[1] === player) {
          steerTowards(player, ball.x, ball.y, AI_SPEED * 1.08);
          continue;
        }
      }
      const goalX = defendedGoalX(player.team);
      const x = anchor.x * 0.6 + goalX * 0.4;
      const y = anchor.y * 0.55 + ball.y * 0.45;
      steerTowards(player, x, y, AI_SPEED);
    }
  }
}
