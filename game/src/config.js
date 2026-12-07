// Golden Boot Derby — config.js
// One job: every tunable number for the pitch, the teams and the match.
// Nothing here reads the network, the clock or the DOM: pure constants.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

// The pitch rectangle, in canvas pixels. The crowd stands live in the
// strips above and below it; the goals stick out left and right.
export const PITCH = {
  x: 70,
  y: 108,
  width: 1140,
  height: 552,
  goalMouth: 150, // height of the opening in each goal, in pixels
  goalDepth: 30, // how far the net sticks out past the goal line
};

// How long a match lasts, in seconds of play.
export const MATCH_LENGTH_SECONDS = 120;

// Player and ball sizes, in pixels.
export const PLAYER_RADIUS = 13;
export const BALL_RADIUS = 7;

// Movement speeds, in pixels per frame at 60 frames a second.
export const WALK_SPEED = 2.6;
export const SPRINT_SPEED = 4.1;
export const AI_SPEED = 2.45;
export const KEEPER_SPEED = 2.9;

// Stamina: sprint drains it, standing still or walking restores it.
export const STAMINA_MAX = 100;
export const STAMINA_DRAIN_PER_FRAME = 0.55;
export const STAMINA_REGEN_PER_FRAME = 0.28;

// Ball physics.
export const BALL_FRICTION = 0.985; // velocity kept each frame
export const BALL_STOP_SPEED = 0.12;
export const PASS_SPEED = 11.5;
export const SHOT_SPEED = 16.5;
export const DRIBBLE_OFFSET = 17; // ball sits this far ahead of its owner

// How close a player must be to take or steal the ball, in pixels.
export const POSSESSION_RADIUS = 21;
export const TACKLE_RADIUS = 17;
export const TACKLE_COOLDOWN_FRAMES = 45;

// The two teams. Original names, kits and short codes — no real clubs.
export const HOME_TEAM = {
  name: 'Golden Strikers',
  short: 'GST',
  kit: '#f5b301', // gold shirts
  trim: '#7a5200',
  shorts: '#1c1c1c',
};

export const AWAY_TEAM = {
  name: 'Azure Rovers',
  short: 'AZR',
  kit: '#1e6fd9', // azure shirts
  trim: '#0b3d91',
  shorts: '#f2f2f2',
};

// Formation anchors, as fractions of the pitch (0..1 from each team's own
// goal line). Index 0 is the goalkeeper, the rest are outfield players.
export const FORMATION = [
  { x: 0.05, y: 0.5 },
  { x: 0.28, y: 0.22 },
  { x: 0.28, y: 0.78 },
  { x: 0.55, y: 0.35 },
  { x: 0.55, y: 0.65 },
];

// Crowd: how many spectator dots fill each stand, and how lively they get.
export const CROWD_PER_STAND = 260;
export const CROWD_MAX_BOUNCE = 9;
