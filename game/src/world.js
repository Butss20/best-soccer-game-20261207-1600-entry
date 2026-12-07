// Golden Boot Derby — world.js
// One job: the state of the match — the pitch, the two teams, the ball —
// and the physics that move them. No drawing and no input here.

import {
  PITCH,
  PLAYER_RADIUS,
  BALL_RADIUS,
  BALL_FRICTION,
  BALL_STOP_SPEED,
  DRIBBLE_OFFSET,
  POSSESSION_RADIUS,
  TACKLE_RADIUS,
  TACKLE_COOLDOWN_FRAMES,
  HOME_TEAM,
  AWAY_TEAM,
  FORMATION,
  MATCH_LENGTH_SECONDS,
} from './config.js';

/** A player on the pitch. */
export function makePlayer(team, index, anchor) {
  return {
    team, // 'home' | 'away'
    index,
    number: index + 1,
    anchor, // formation spot, as pitch fractions from the team's own goal
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    stamina: 100,
    sprinting: false,
    tackleCooldown: 0,
    isKeeper: index === 0,
  };
}

/** A fresh match state: teams placed for kick-off, ball at the centre. */
export function createWorld() {
  const world = {
    home: FORMATION.map((a, i) => makePlayer('home', i, a)),
    away: FORMATION.map((a, i) => makePlayer('away', i, a)),
    ball: { x: 0, y: 0, vx: 0, vy: 0, z: 0, vz: 0, owner: null, cool: 0 },
    scoreHome: 0,
    scoreAway: 0,
    clockSeconds: MATCH_LENGTH_SECONDS,
    phase: 'title', // title | play | goal | fulltime
    phaseTimer: 0,
    goalScorer: null, // 'home' | 'away' | null, while celebrating a goal
    crowdExcitement: 0.25,
    lastTouch: 'home',
  };
  resetForKickoff(world, 'home');
  return world;
}

/** Where a formation anchor sits on the pitch for a team. Home defends the
 *  left goal and attacks right; away is the mirror image. */
export function anchorPosition(team, anchor) {
  const fx = team === 'home' ? anchor.x : 1 - anchor.x;
  return {
    x: PITCH.x + fx * PITCH.width,
    y: PITCH.y + anchor.y * PITCH.height,
  };
}

/** Place both teams for a kick-off. `kickingOff` takes the centre. */
export function resetForKickoff(world, kickingOff) {
  for (const player of [...world.home, ...world.away]) {
    const spot = anchorPosition(player.team, player.anchor);
    player.x = spot.x;
    player.y = spot.y;
    player.vx = 0;
    player.vy = 0;
    player.stamina = 100;
    player.tackleCooldown = 0;
  }
  // The kick-off taker stands beside the ball at the centre spot.
  const taker = (kickingOff === 'home' ? world.home : world.away)[3];
  taker.x = PITCH.x + PITCH.width / 2 - 24;
  taker.y = PITCH.y + PITCH.height / 2;
  world.ball.x = PITCH.x + PITCH.width / 2;
  world.ball.y = PITCH.y + PITCH.height / 2;
  world.ball.vx = 0;
  world.ball.vy = 0;
  world.ball.z = 0;
  world.ball.vz = 0;
  world.ball.owner = taker;
  world.lastTouch = kickingOff;
}

/** All ten players, home first. */
export function allPlayers(world) {
  return [...world.home, ...world.away];
}

/** The goal a team attacks: home attacks the right goal, away the left. */
export function attackedGoalX(team) {
  return team === 'home' ? PITCH.x + PITCH.width : PITCH.x;
}

/** The goal a team defends. */
export function defendedGoalX(team) {
  return team === 'home' ? PITCH.x : PITCH.x + PITCH.width;
}

function goalMouthTop() {
  return PITCH.y + (PITCH.height - PITCH.goalMouth) / 2;
}

function goalMouthBottom() {
  return PITCH.y + (PITCH.height + PITCH.goalMouth) / 2;
}

/** Is the ball inside a goal mouth's vertical span? */
function inMouth(y) {
  return y > goalMouthTop() && y < goalMouthBottom();
}

/** Move the ball one frame: friction, height, and the pitch walls. A ball
 *  only leaves the pitch through a goal mouth; everywhere else it bounces.
 *  Returns 'home' or 'away' when a goal is scored, else null. */
export function stepBall(world) {
  const ball = world.ball;
  if (ball.owner) {
    // Dribbling: the ball rides ahead of its owner.
    const owner = ball.owner;
    const moving = Math.hypot(owner.vx, owner.vy) > 0.3;
    const angle = moving
      ? Math.atan2(owner.vy, owner.vx)
      : owner.team === 'home'
        ? 0
        : Math.PI;
    ball.x = owner.x + Math.cos(angle) * DRIBBLE_OFFSET;
    ball.y = owner.y + Math.sin(angle) * DRIBBLE_OFFSET;
    ball.vx = 0;
    ball.vy = 0;
    ball.z = 0;
    return null;
  }

  ball.x += ball.vx;
  ball.y += ball.vy;
  ball.vx *= BALL_FRICTION;
  ball.vy *= BALL_FRICTION;
  if (Math.hypot(ball.vx, ball.vy) < BALL_STOP_SPEED) {
    ball.vx = 0;
    ball.vy = 0;
  }
  // The ball rises on a shot and falls back to the grass.
  ball.z += ball.vz;
  ball.vz -= 0.35;
  if (ball.z <= 0) {
    ball.z = 0;
    ball.vz = 0;
  }

  const left = PITCH.x;
  const right = PITCH.x + PITCH.width;
  const top = PITCH.y;
  const bottom = PITCH.y + PITCH.height;

  // Goal detection first: the ball crossed a goal line inside the mouth.
  if (ball.x - BALL_RADIUS < left && inMouth(ball.y)) return 'away';
  if (ball.x + BALL_RADIUS > right && inMouth(ball.y)) return 'home';
  // Otherwise the walls bounce it back into play.
  if (ball.x - BALL_RADIUS < left) {
    ball.x = left + BALL_RADIUS;
    ball.vx = Math.abs(ball.vx) * 0.7;
  }
  if (ball.x + BALL_RADIUS > right) {
    ball.x = right - BALL_RADIUS;
    ball.vx = -Math.abs(ball.vx) * 0.7;
  }
  if (ball.y - BALL_RADIUS < top) {
    ball.y = top + BALL_RADIUS;
    ball.vy = Math.abs(ball.vy) * 0.7;
  }
  if (ball.y + BALL_RADIUS > bottom) {
    ball.y = bottom - BALL_RADIUS;
    ball.vy = -Math.abs(ball.vy) * 0.7;
  }
  return null;
}

/** Move a player one frame, keeping them on the pitch (keepers may step a
 *  little into their own goal mouth to collect the ball). */
export function stepPlayer(player) {
  player.x += player.vx;
  player.y += player.vy;
  const margin = PLAYER_RADIUS;
  const minX = PITCH.x - (player.isKeeper ? PITCH.goalDepth : 0) - margin + PLAYER_RADIUS;
  const maxX = PITCH.x + PITCH.width + (player.isKeeper ? PITCH.goalDepth : 0) + margin - PLAYER_RADIUS;
  player.x = Math.max(minX, Math.min(maxX, player.x));
  player.y = Math.max(PITCH.y + margin, Math.min(PITCH.y + PITCH.height - margin, player.y));
  if (player.tackleCooldown > 0) player.tackleCooldown -= 1;
}

/** The nearest player to the ball, optionally of one team only. */
export function nearestToBall(world, team = null) {
  let best = null;
  let bestDistance = Infinity;
  for (const player of allPlayers(world)) {
    if (team && player.team !== team) continue;
    const d = Math.hypot(player.x - world.ball.x, player.y - world.ball.y);
    if (d < bestDistance) {
      bestDistance = d;
      best = player;
    }
  }
  return best;
}

/** Give the ball to the closest player when it is loose and close enough.
 *  A tackle steals it from an opponent who holds it. A ball just passed or
 *  shot is "cool" for a few frames, so the passer cannot take it straight
 *  back and the pass actually travels. */
export function resolvePossession(world) {
  const ball = world.ball;
  if (ball.cool > 0) {
    ball.cool -= 1;
    return null;
  }
  if (ball.owner) {
    const owner = ball.owner;
    for (const player of allPlayers(world)) {
      if (player.team === owner.team || player.tackleCooldown > 0) continue;
      const d = Math.hypot(player.x - ball.x, player.y - ball.y);
      if (d < TACKLE_RADIUS) {
        ball.owner = player;
        player.tackleCooldown = TACKLE_COOLDOWN_FRAMES;
        owner.tackleCooldown = TACKLE_COOLDOWN_FRAMES; // the victim cannot steal it straight back
        world.lastTouch = player.team;
        return 'steal';
      }
    }
    return null;
  }
  const near = nearestToBall(world);
  if (!near) return null;
  const d = Math.hypot(near.x - ball.x, near.y - ball.y);
  // A goalkeeper reaches further than an outfielder: that is how saves
  // happen when a shot flies at the goal.
  const reach = near.isKeeper ? 30 : POSSESSION_RADIUS;
  if (d < reach) {
    ball.owner = near;
    world.lastTouch = near.team;
    return 'take';
  }
  return null;
}

/** Award a goal: bump the score, lift the crowd, and start celebrating. */
export function awardGoal(world, scoringTeam) {
  if (scoringTeam === 'home') world.scoreHome += 1;
  else world.scoreAway += 1;
  world.goalScorer = scoringTeam;
  world.phase = 'goal';
  world.phaseTimer = 150; // frames of celebration, about 2.5 seconds
  world.crowdExcitement = 1;
  world.ball.owner = null;
  world.ball.vx = 0;
  world.ball.vy = 0;
}

/** Tick the match clock down by one frame while the ball is in play. */
export function tickClock(world) {
  if (world.phase !== 'play') return;
  world.clockSeconds -= 1 / 60;
  if (world.clockSeconds <= 0) {
    world.clockSeconds = 0;
    world.phase = 'fulltime';
    world.phaseTimer = 0;
  }
}

/** Let the crowd calm down after a goal. */
export function tickCrowd(world) {
  const target = world.phase === 'goal' ? 1 : 0.25;
  world.crowdExcitement += (target - world.crowdExcitement) * 0.01;
}

/** Format the clock as M:SS for the scoreboard. */
export function clockText(world) {
  const total = Math.max(0, Math.ceil(world.clockSeconds));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/** Team colours and names, by team key. */
export function teamInfo(team) {
  return team === 'home' ? HOME_TEAM : AWAY_TEAM;
}
