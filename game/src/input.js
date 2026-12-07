// Golden Boot Derby — input.js
// One job: read the keyboard and the mouse, and hand the game a clean
// picture of what the player is asking for this frame. No game logic here.

/** Fresh input state, bound to a canvas. */
export function createInput(canvas) {
  const input = {
    keys: new Set(),
    moveX: 0, // -1..1, from WASD or the arrow keys
    moveY: 0,
    sprint: false,
    passPressed: false, // Space or a mouse click, edge-triggered
    shootPressed: false, // J, K or X, edge-triggered
    restartPressed: false, // R, edge-triggered
    anyPressed: false, // any key or click, edge-triggered
    clickX: 0, // last click, in canvas pixels
    clickY: 0,
    clicked: false, // edge-triggered click flag
    mouseX: 0,
    mouseY: 0,
  };

  const KEY_ACTIONS = {
    Space: 'pass',
    KeyJ: 'shoot',
    KeyK: 'shoot',
    KeyX: 'shoot',
    KeyR: 'restart',
  };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    input.keys.add(event.code);
    input.anyPressed = true;
    const action = KEY_ACTIONS[event.code];
    if (action === 'pass') input.passPressed = true;
    if (action === 'shoot') input.shootPressed = true;
    if (action === 'restart') input.restartPressed = true;
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.code);
  });
  window.addEventListener('blur', () => input.keys.clear());

  canvas.addEventListener('mousedown', (event) => {
    const point = canvasPoint(event);
    input.mouseX = point.x;
    input.mouseY = point.y;
    input.clickX = point.x;
    input.clickY = point.y;
    input.clicked = true;
    input.anyPressed = true;
    // A click passes towards the clicked spot; Shift-click shoots at goal.
    if (event.shiftKey) input.shootPressed = true;
    else input.passPressed = true;
  });
  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(event);
    input.mouseX = point.x;
    input.mouseY = point.y;
  });

  return input;
}

/** Read the held keys into a movement vector and a sprint flag. */
export function pollMovement(input) {
  const keys = input.keys;
  const left = keys.has('KeyA') || keys.has('ArrowLeft');
  const right = keys.has('KeyD') || keys.has('ArrowRight');
  const up = keys.has('KeyW') || keys.has('ArrowUp');
  const down = keys.has('KeyS') || keys.has('ArrowDown');
  let x = (right ? 1 : 0) - (left ? 1 : 0);
  let y = (down ? 1 : 0) - (up ? 1 : 0);
  const length = Math.hypot(x, y);
  if (length > 0) {
    x /= length;
    y /= length;
  }
  input.moveX = x;
  input.moveY = y;
  input.sprint = keys.has('ShiftLeft') || keys.has('ShiftRight');
}

/** Clear the edge-triggered flags at the end of a frame. */
export function endFrame(input) {
  input.passPressed = false;
  input.shootPressed = false;
  input.restartPressed = false;
  input.anyPressed = false;
  input.clicked = false;
}
