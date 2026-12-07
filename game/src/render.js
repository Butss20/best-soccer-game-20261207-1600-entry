// Golden Boot Derby — render.js
// One job: draw everything the match shows — the stands and crowd, the
// marked pitch, the goals, the players, and the ball with its shadow.

import { CANVAS_WIDTH, CANVAS_HEIGHT, PITCH, PLAYER_RADIUS, BALL_RADIUS, CROWD_PER_STAND, CROWD_MAX_BOUNCE } from './config.js';
import { allPlayers, teamInfo } from './world.js';

// The crowd is fixed for a match: each dot has a home in the stands, a
// shirt colour and a bounce phase, so the stands look alive but steady.
let crowdDots = null;
function buildCrowd() {
  if (crowdDots) return crowdDots;
  const colours = ['#e8e8e8', '#f5b301', '#1e6fd9', '#d94f4f', '#3fae5a', '#e88ac0', '#f2f2f2'];
  const dots = [];
  let seed = 20261207;
  const random = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  for (let stand = 0; stand < 2; stand++) {
    const top = stand === 0;
    for (let i = 0; i < CROWD_PER_STAND; i++) {
      dots.push({
        x: 40 + random() * (CANVAS_WIDTH - 80),
        y: top ? 18 + random() * 72 : CANVAS_HEIGHT - 90 + random() * 72,
        colour: colours[Math.floor(random() * colours.length)],
        phase: random() * Math.PI * 2,
        size: 3 + random() * 2.5,
      });
    }
  }
  crowdDots = dots;
  return dots;
}

/** Paint the stands: dark boards with rows of spectator dots that bounce
 *  higher the more excited the crowd is. */
function drawCrowd(ctx, excitement, frame) {
  ctx.fillStyle = '#101d33';
  ctx.fillRect(0, 0, CANVAS_WIDTH, PITCH.y - 14);
  ctx.fillRect(0, PITCH.y + PITCH.height + 14, CANVAS_WIDTH, CANVAS_HEIGHT - PITCH.y - PITCH.height - 14);
  for (const dot of buildCrowd()) {
    const bounce = Math.abs(Math.sin(frame / 14 + dot.phase)) * CROWD_MAX_BOUNCE * excitement;
    ctx.fillStyle = dot.colour;
    ctx.beginPath();
    ctx.arc(dot.x, dot.y - bounce, dot.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Paint the grass in mowing stripes. */
function drawGrass(ctx) {
  const stripes = 12;
  const stripeWidth = PITCH.width / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2f9e44' : '#2a8f3d';
    ctx.fillRect(PITCH.x + i * stripeWidth, PITCH.y, stripeWidth + 1, PITCH.height);
  }
}

/** Paint every marked line: boundary, halfway line, centre circle and spot,
 *  penalty boxes and spots, and the four corner arcs. */
function drawLines(ctx) {
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.width, PITCH.height);
  // Halfway line and centre circle.
  ctx.beginPath();
  ctx.moveTo(PITCH.x + PITCH.width / 2, PITCH.y);
  ctx.lineTo(PITCH.x + PITCH.width / 2, PITCH.y + PITCH.height);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.width / 2, PITCH.y + PITCH.height / 2, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.width / 2, PITCH.y + PITCH.height / 2, 4, 0, Math.PI * 2);
  ctx.fill();
  // Penalty and six-yard boxes, both ends.
  for (const side of [0, 1]) {
    const left = side === 0;
    const boxW = 150;
    const boxH = 300;
    const sixW = 62;
    const sixH = 180;
    const x0 = left ? PITCH.x : PITCH.x + PITCH.width - boxW;
    const y0 = PITCH.y + (PITCH.height - boxH) / 2;
    ctx.strokeRect(x0, y0, boxW, boxH);
    const sx0 = left ? PITCH.x : PITCH.x + PITCH.width - sixW;
    const sy0 = PITCH.y + (PITCH.height - sixH) / 2;
    ctx.strokeRect(sx0, sy0, sixW, sixH);
    const spotX = left ? PITCH.x + 108 : PITCH.x + PITCH.width - 108;
    ctx.beginPath();
    ctx.arc(spotX, PITCH.y + PITCH.height / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    // The arc outside each penalty box.
    ctx.beginPath();
    ctx.arc(spotX, PITCH.y + PITCH.height / 2, 62, left ? -Math.PI / 3 : Math.PI - Math.PI / 3, left ? Math.PI / 3 : Math.PI + Math.PI / 3);
    ctx.stroke();
  }
  // Corner arcs.
  for (const [cx, cy, start] of [
    [PITCH.x, PITCH.y, 0],
    [PITCH.x + PITCH.width, PITCH.y, Math.PI / 2],
    [PITCH.x + PITCH.width, PITCH.y + PITCH.height, Math.PI],
    [PITCH.x, PITCH.y + PITCH.height, -Math.PI / 2],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 14, start, start + Math.PI / 2);
    ctx.stroke();
  }
}

/** Paint a goal: white posts and a net that sticks out past the line. */
function drawGoal(ctx, side) {
  const left = side === 'left';
  const mouthTop = PITCH.y + (PITCH.height - PITCH.goalMouth) / 2;
  const mouthBottom = PITCH.y + (PITCH.height + PITCH.goalMouth) / 2;
  const lineX = left ? PITCH.x : PITCH.x + PITCH.width;
  const netX = left ? lineX - PITCH.goalDepth : lineX;
  // Net: pale mesh inside the frame.
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(netX, mouthTop, PITCH.goalDepth, PITCH.goalMouth);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1;
  for (let x = netX; x <= netX + PITCH.goalDepth; x += 7) {
    ctx.beginPath();
    ctx.moveTo(x, mouthTop);
    ctx.lineTo(x, mouthBottom);
    ctx.stroke();
  }
  for (let y = mouthTop; y <= mouthBottom; y += 7) {
    ctx.beginPath();
    ctx.moveTo(netX, y);
    ctx.lineTo(netX + PITCH.goalDepth, y);
    ctx.stroke();
  }
  // Posts and crossbar, bright white.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(lineX, mouthTop);
  ctx.lineTo(netX, mouthTop);
  ctx.lineTo(netX, mouthBottom);
  ctx.lineTo(lineX, mouthBottom);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(lineX, mouthTop, 5, 0, Math.PI * 2);
  ctx.arc(lineX, mouthBottom, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
}

/** Paint one player: a kit-coloured disc with trim, shirt number, and a
 *  ring plus stamina bar when this is the player the human controls. */
function drawPlayer(ctx, player, controlled) {
  const info = teamInfo(player.team);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(player.x + 2, player.y + PLAYER_RADIUS - 2, PLAYER_RADIUS, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Controlled-player ring.
  if (controlled) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(player.x, player.y, PLAYER_RADIUS + 6, 0, Math.PI * 2);
    ctx.stroke();
    // Stamina bar under the controlled player.
    const barWidth = 34;
    const barX = player.x - barWidth / 2;
    const barY = player.y + PLAYER_RADIUS + 10;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(barX - 1, barY - 1, barWidth + 2, 7);
    ctx.fillStyle = player.stamina > 30 ? '#7CFC66' : '#ffcf3f';
    ctx.fillRect(barX, barY, barWidth * (player.stamina / 100), 5);
  }
  // Kit.
  ctx.fillStyle = info.kit;
  ctx.strokeStyle = info.trim;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(player.x, player.y, PLAYER_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Shirt number.
  ctx.fillStyle = info.shorts === '#1c1c1c' ? '#ffffff' : '#1c1c1c';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(player.number), player.x, player.y + 0.5);
  // A small tick shows which way the player faces.
  const facing = player.vx !== 0 || player.vy !== 0
    ? Math.atan2(player.vy, player.vx)
    : player.team === 'home' ? 0 : Math.PI;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(player.x + Math.cos(facing) * (PLAYER_RADIUS - 2), player.y + Math.sin(facing) * (PLAYER_RADIUS - 2));
  ctx.lineTo(player.x + Math.cos(facing) * (PLAYER_RADIUS + 5), player.y + Math.sin(facing) * (PLAYER_RADIUS + 5));
  ctx.stroke();
}

/** Paint the ball: a soft shadow, a white disc with black patches, and a
 *  short trail when it flies. Lifted by its height `z` so shots rise. */
function drawBall(ctx, ball) {
  const lift = ball.z * 1.6;
  // Trail.
  if (Math.hypot(ball.vx, ball.vy) > 6) {
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ball.x - ball.vx * 1.6, ball.y - ball.vy * 1.6);
    ctx.lineTo(ball.x, ball.y);
    ctx.stroke();
  }
  // Shadow stays on the grass; the ball rises above it.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + BALL_RADIUS - 1, BALL_RADIUS, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#222222';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y - lift, BALL_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#222222';
  ctx.beginPath();
  ctx.arc(ball.x - 2, ball.y - lift - 1, 2.2, 0, Math.PI * 2);
  ctx.arc(ball.x + 3, ball.y - lift + 2, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

/** Draw one frame of the match: stands, pitch, goals, players, ball. */
export function renderWorld(ctx, world, controlled, frame) {
  ctx.fillStyle = '#0b1526';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawCrowd(ctx, world.crowdExcitement, frame);
  drawGrass(ctx);
  drawLines(ctx);
  drawGoal(ctx, 'left');
  drawGoal(ctx, 'right');
  for (const player of allPlayers(world)) {
    drawPlayer(ctx, player, player === controlled);
  }
  drawBall(ctx, world.ball);
}
