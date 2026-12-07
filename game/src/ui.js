// Golden Boot Derby — ui.js
// One job: everything drawn over the match — the scoreboard and clock, the
// help bar, and the title, goal and full-time screens.

import { CANVAS_WIDTH, PITCH } from './config.js';
import { clockText, teamInfo } from './world.js';

/** Round a rectangle path, for panels and banners. */
function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

/** The scoreboard: both teams, the score, and the clock, top centre. */
export function drawScoreboard(ctx, world) {
  const home = teamInfo('home');
  const away = teamInfo('away');
  const panelWidth = 430;
  const panelHeight = 56;
  const x = (CANVAS_WIDTH - panelWidth) / 2;
  const y = 14;
  ctx.fillStyle = 'rgba(8,18,36,0.88)';
  roundRect(ctx, x, y, panelWidth, panelHeight, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 22px system-ui, sans-serif';
  // Home kit chip and name.
  ctx.fillStyle = home.kit;
  ctx.beginPath();
  ctx.arc(x + 28, y + panelHeight / 2, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText(home.short, x + 48, y + panelHeight / 2 + 1);
  // Away kit chip and name.
  ctx.fillStyle = away.kit;
  ctx.beginPath();
  ctx.arc(x + panelWidth - 28, y + panelHeight / 2, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'right';
  ctx.fillText(away.short, x + panelWidth - 48, y + panelHeight / 2 + 1);
  // Score, big in the middle.
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${world.scoreHome}  –  ${world.scoreAway}`, CANVAS_WIDTH / 2, y + panelHeight / 2 - 8);
  // Clock, small beneath the score.
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(clockText(world), CANVAS_WIDTH / 2, y + panelHeight - 15);
}

/** The control hints along the bottom of the screen, on a dark strip so the
 *  crowd dots behind it never fight the text. */
export function drawHelpBar(ctx) {
  const barY = PITCH.y + PITCH.height + 22;
  ctx.fillStyle = 'rgba(6,12,24,0.85)';
  ctx.fillRect(0, barY, CANVAS_WIDTH, 26);
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText(
    'WASD / arrows — move    Space / click — pass    J or Shift+click — shoot    Shift — sprint    R — restart',
    CANVAS_WIDTH / 2,
    barY + 13,
  );
}

/** A dim veil over the pitch for the overlay screens. */
function veil(ctx, alpha = 0.55) {
  ctx.fillStyle = `rgba(6,12,24,${alpha})`;
  ctx.fillRect(0, 0, CANVAS_WIDTH, PITCH.y + PITCH.height + 14);
}

/** Big centred text with a soft shadow, for titles and banners. */
function bigText(ctx, text, y, size, colour = '#ffffff') {
  ctx.font = `bold ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillText(text, CANVAS_WIDTH / 2 + 3, y + 3);
  ctx.fillStyle = colour;
  ctx.fillText(text, CANVAS_WIDTH / 2, y);
}

/** The title screen: the game's name, the fixture, and how to start. */
export function drawTitleScreen(ctx) {
  veil(ctx, 0.6);
  bigText(ctx, 'GOLDEN BOOT DERBY', 250, 64, '#ffd94d');
  bigText(ctx, 'Golden Strikers  vs  Azure Rovers', 330, 30);
  ctx.font = '20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('A two-minute derby. Pass, press, sprint — and put it in the net.', CANVAS_WIDTH / 2, 400);
  ctx.fillText('You control the ringed player. The game switches to the', CANVAS_WIDTH / 2, 438);
  ctx.fillText('Striker nearest the ball, so shape the move, then finish it.', CANVAS_WIDTH / 2, 466);
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillStyle = '#7CFC66';
  ctx.fillText('Press any key or click to kick off', CANVAS_WIDTH / 2, 540);
}

/** The goal banner: who scored, and the new score, while the crowd roars. */
export function drawGoalBanner(ctx, world) {
  const scorer = teamInfo(world.goalScorer);
  ctx.fillStyle = 'rgba(6,12,24,0.45)';
  ctx.fillRect(0, 250, CANVAS_WIDTH, 150);
  bigText(ctx, 'GOAL!', 300, 72, '#ffd94d');
  bigText(ctx, `${scorer.name} score — ${world.scoreHome} : ${world.scoreAway}`, 360, 30);
}

/** The full-time screen: the result, the scoreline, and how to play again. */
export function drawFullTimeScreen(ctx, world) {
  veil(ctx, 0.62);
  const home = teamInfo('home');
  const away = teamInfo('away');
  let result;
  let colour = '#ffffff';
  if (world.scoreHome > world.scoreAway) {
    result = `${home.name} win the derby!`;
    colour = '#ffd94d';
  } else if (world.scoreAway > world.scoreHome) {
    result = `${away.name} win the derby!`;
    colour = '#8db8ff';
  } else {
    result = 'Honours even — a derby draw!';
  }
  bigText(ctx, 'FULL TIME', 250, 60, '#ffffff');
  bigText(ctx, `${home.short}  ${world.scoreHome}  –  ${world.scoreAway}  ${away.short}`, 330, 46, '#ffd94d');
  bigText(ctx, result, 410, 32, colour);
  ctx.font = '20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Press R or click to play again', CANVAS_WIDTH / 2, 500);
}
