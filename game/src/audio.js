// Golden Boot Derby — audio.js
// One job: every sound the game makes, synthesized live with WebAudio.
// No audio files, no network: whistle, kick and crowd cheer are all built
// from oscillators and filtered noise, and start only after a gesture.

/** Create the sound board. Nothing plays until unlock() runs from a user
 *  gesture, because browsers block audio before one. */
export function createAudio() {
  return {
    context: null,
    master: null,
    muted: false,
  };
}

/** Build the AudioContext on the first key press or click. Safe to call
 *  repeatedly; later calls do nothing. */
export function unlockAudio(audio) {
  if (audio.context) {
    if (audio.context.state === 'suspended') audio.context.resume();
    return;
  }
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    audio.context = new Context();
    audio.master = audio.context.createGain();
    audio.master.gain.value = 0.5;
    audio.master.connect(audio.context.destination);
  } catch {
    // No audio on this browser: the game plays on silently.
    audio.context = null;
  }
}

function noiseBuffer(context, seconds) {
  const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

/** A short thump when a foot meets the ball. */
export function playKick(audio) {
  if (!audio.context || audio.muted) return;
  const ctx = audio.context;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(160, now);
  osc.frequency.exponentialRampToValueAtTime(55, now + 0.12);
  gain.gain.setValueAtTime(0.7, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
  osc.connect(gain).connect(audio.master);
  osc.start(now);
  osc.stop(now + 0.15);
}

/** A referee's whistle: two short blasts for kick-off, one long for goals
 *  and full time. */
export function playWhistle(audio, blasts = 1) {
  if (!audio.context || audio.muted) return;
  const ctx = audio.context;
  for (let i = 0; i < blasts; i++) {
    const start = ctx.currentTime + i * 0.32;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const length = blasts === 1 ? 0.7 : 0.22;
    osc.type = 'square';
    osc.frequency.setValueAtTime(2350, start);
    osc.frequency.setValueAtTime(2150, start + length * 0.5);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.22, start + 0.02);
    gain.gain.setValueAtTime(0.22, start + length - 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(audio.master);
    osc.start(start);
    osc.stop(start + length + 0.05);
  }
}

/** The crowd rising: filtered noise that swells, holds, and fades. */
export function playCheer(audio) {
  if (!audio.context || audio.muted) return;
  const ctx = audio.context;
  const now = ctx.currentTime;
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx, 2.4);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 900;
  filter.Q.value = 0.6;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.55, now + 0.35);
  gain.gain.setValueAtTime(0.55, now + 1.1);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
  source.connect(filter).connect(gain).connect(audio.master);
  source.start(now);
  source.stop(now + 2.4);
}
