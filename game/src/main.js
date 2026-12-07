// Golden Boot Derby — main.js
// One job: run the match. It owns the loop and the match states — title,
// play, goal celebration, full time — and wires input, AI, physics,
// rendering, sound and the scoreboard together. It also honours the
// ?scene= parameter, so a scene can be staged for a screenshot.

import { CANVAS_WIDTH, CANVAS_HEIGHT, MATCH_LENGTH_SECONDS } from './config.js';
import {
  createWorld,
  resetForKickoff,
  stepBall,
  stepPlayer,
  resolvePossession,
  awardGoal,
  tickClock,
  tickCrowd,
  nearestToBall,
  allPlayers,
} from './world.js';
import { createInput, pollMovement, endFrame } from './input.js';
import { stepAI } from './ai.js';
import { passBall, shootBall, applyStamina } from './shots.js';
import { renderWorld } from './render.js';
import { drawScoreboard, drawHelpBar, drawTitleScreen, drawGoalBanner, drawFullTimeScreen } from './ui.js';
import { createAudio, unlockAudio, playKick, playWhistle, playCheer } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const world = createWorld();
const input = createInput(canvas);
const audio = createAudio();
let frame = 0;
let controlled = world.home[3]; // the human plays for the Golden Strikers

/** The Striker the human controls: the nearest outfield Striker to the
 *  ball, so the game always hands you the player who can shape the move. */
function chooseControlled() {
  let best = null;
  let bestDistance = Infinity;
  for (const player of world.home) {
    if (player.isKeeper) continue;
    const d = Math.hypot(player.x - world.ball.x, player.y - world.ball.y);
    if (d < bestDistance) {
      bestDistance = d;
      best = player;
    }
  }
  return best || world.home[3];
}

/** Stage a scene from the ?scene= parameter, for screenshots. Each scene
 *  is a real position of the same match, set up before the first frame. */
function applyScene() {
  const scene = new URLSearchParams(window.location.search).get('scene');
  if (!scene) return;
  if (scene === 'play') {
    // Mid-match: Strikers lead 1-0, the ball is loose in midfield, and
    // the clock is running with 1:12 left.
    world.phase = 'play';
    world.scoreHome = 1;
    world.scoreAway = 0;
    world.clockSeconds = 72;
    resetForKickoff(world, 'away');
    world.ball.owner = null;
    world.ball.x = 760;
    world.ball.y = 300;
    world.ball.vx = 2.2;
    world.ball.vy = 1.1;
    world.home[2].x = 700;
    world.home[2].y = 320;
    world.home[3].x = 820;
    world.home[3].y = 280;
    world.away[3].x = 800;
    world.away[3].y = 380;
    world.crowdExcitement = 0.5;
  } else if (scene === 'goal') {
    // The moment after a goal: 1-0 to the Strikers, the crowd on its feet,
    // the ball resting in the Azure net.
    world.phase = 'goal';
    world.phaseTimer = 120;
    world.scoreHome = 1;
    world.scoreAway = 0;
    world.goalScorer = 'home';
    world.clockSeconds = 64;
    resetForKickoff(world, 'away');
    world.ball.owner = null;
    world.ball.x = 1215;
    world.ball.y = 384;
    world.ball.vx = 0;
    world.ball.vy = 0;
    world.home[3].x = 980;
    world.home[3].y = 350;
    world.home[4].x = 1010;
    world.home[4].y = 430;
    world.crowdExcitement = 1;
  } else if (scene === 'fulltime') {
    // The final whistle: a 2-1 derby win for the Golden Strikers.
    world.phase = 'fulltime';
    world.scoreHome = 2;
    world.scoreAway = 1;
    world.clockSeconds = 0;
    resetForKickoff(world, 'home');
    world.ball.owner = null;
    world.ball.x = 640;
    world.ball.y = 384;
  } else if (scene === 'kickoff') {
    world.phase = 'title';
  }
}

/** One frame of the match. */
function step() {
  frame += 1;
  pollMovement(input);
  if (input.anyPressed) unlockAudio(audio);

  if (world.phase === 'title') {
    if (input.anyPressed) {
      world.phase = 'play';
      world.clockSeconds = MATCH_LENGTH_SECONDS;
      playWhistle(audio, 2);
    }
  } else if (world.phase === 'play') {
    controlled = chooseControlled();

    // The human's player: move, sprint, pass, shoot.
    const speed = applyStamina(controlled, input.sprint);
    controlled.vx = input.moveX * speed;
    controlled.vy = input.moveY * speed;
    if (input.passPressed && world.ball.owner === controlled) {
      const event = passBall(world, controlled);
      if (event) playKick(audio);
    }
    if (input.shootPressed && world.ball.owner === controlled) {
      const event = shootBall(world, controlled);
      if (event) playKick(audio);
    }

    stepAI(world, controlled);
    for (const player of allPlayers(world)) stepPlayer(player);
    const goal = stepBall(world);
    if (goal) {
      awardGoal(world, goal);
      playCheer(audio);
      playWhistle(audio, 1);
    } else {
      const touch = resolvePossession(world);
      if (touch === 'take' || touch === 'steal') playKick(audio);
    }
    tickClock(world);
    if (world.phase === 'fulltime') playWhistle(audio, 1);
  } else if (world.phase === 'goal') {
    world.phaseTimer -= 1;
    // The players jog back towards their halves while the crowd cheers.
    stepAI(world, null);
    for (const player of allPlayers(world)) stepPlayer(player);
    if (world.phaseTimer <= 0) {
      resetForKickoff(world, world.goalScorer === 'home' ? 'away' : 'home');
      world.goalScorer = null;
      world.phase = 'play';
      playWhistle(audio, 2);
    }
  } else if (world.phase === 'fulltime') {
    if (input.restartPressed || input.clicked) {
      world.scoreHome = 0;
      world.scoreAway = 0;
      world.clockSeconds = MATCH_LENGTH_SECONDS;
      resetForKickoff(world, 'home');
      world.phase = 'play';
      playWhistle(audio, 2);
    }
  }

  tickCrowd(world);
  renderWorld(ctx, world, world.phase === 'play' ? controlled : null, frame);
  drawScoreboard(ctx, world);
  drawHelpBar(ctx);
  if (world.phase === 'title') drawTitleScreen(ctx);
  if (world.phase === 'goal') drawGoalBanner(ctx, world);
  if (world.phase === 'fulltime') drawFullTimeScreen(ctx, world);
  endFrame(input);
}

applyScene();
// A read-only handle for play-testing: the live match state, nothing more.
window.__derby = { world, get controlled() { return controlled; } };
requestAnimationFrame(function loop() {
  step();
  requestAnimationFrame(loop);
});
