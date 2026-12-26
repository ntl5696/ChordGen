import { OPEN_STR } from './musicTheory';

let audioCtx = null;

function getAudio() {
  audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function playNote(ctx, output, { type, frequency, start, volume, length }) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, start + length);
  osc.connect(gain);
  gain.connect(output);
  osc.start(start);
  osc.stop(start + length + 0.1);
}

function strum(ctx, output, voicing, { start, gap, volume, length }) {
  let n = 0;
  voicing.frets.forEach((fret, i) => {
    if (fret < 0) return;
    const frequency = 440 * Math.pow(2, (OPEN_STR[i] + fret - 69) / 12);
    playNote(ctx, output, { type: 'triangle', frequency, start: start + n++ * gap, volume, length });
  });
}

const strumListeners = new Set();

// Diagrams listen for strums so they can move the strings that sound
export function onStrum(listener) {
  strumListeners.add(listener);
  return () => strumListeners.delete(listener);
}

export function pluckString(string, fret) {
  try {
    const ctx = getAudio();
    playNote(ctx, ctx.destination, {
      type: 'triangle',
      frequency: 440 * Math.pow(2, (OPEN_STR[string] + fret - 69) / 12),
      start: ctx.currentTime,
      volume: 0.18,
      length: 1.8,
    });
  } catch {
    // Ignore audio errors if blocked
  }
}

export function strumChord(voicing) {
  strumListeners.forEach((listener) => listener(voicing));
  try {
    const ctx = getAudio();
    strum(ctx, ctx.destination, voicing, { start: ctx.currentTime, gap: 0.05, volume: 0.18, length: 1.8 });
  } catch {
    // Ignore audio errors if blocked
  }
}

const COUNT_IN_BEATS = 4;
const LOOKAHEAD = 0.15; // seconds of audio scheduled ahead of the clock

// Loops a progression until stopped. `getSong` is read on every beat, so edits are heard while playing.
// getSong() -> { steps: [{ voicing, beats }], tempo, click }
// `from` is the first chord to play.
// onBeat({ index, beat }) fires as each beat sounds; index is -1 during the count-in.
export function startLoop({ getSong, onBeat, countIn, from = 0 }) {
  const ctx = getAudio();
  const output = ctx.createDynamicsCompressor();
  output.connect(ctx.destination);

  const timeouts = new Set();
  let index = countIn ? -1 : from;
  let beat = 0;
  let nextTime = ctx.currentTime + 0.1;

  const tick = () => {
    // After the browser has paused timers, carry on from now instead of rushing to catch up
    if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05;

    while (nextTime < ctx.currentTime + LOOKAHEAD) {
      const { steps, tempo, click } = getSong();
      if (!steps.length) return;
      if (index >= steps.length) {
        index = 0;
        beat = 0;
      }
      const beatLength = 60 / tempo;
      const now = { index, beat };
      const step = steps[index];

      if (step?.voicing) {
        strum(ctx, output, step.voicing, {
          start: nextTime,
          gap: 0.015,
          volume: beat === 0 ? 0.13 : 0.07,
          length: Math.max(0.4, beatLength * 1.1),
        });
      }
      if (index < 0 || click) {
        const frequency = beat === 0 ? 1500 : 1000;
        playNote(ctx, output, { type: 'square', frequency, start: nextTime, volume: 0.05, length: 0.05 });
      }

      const timeout = setTimeout(() => {
        timeouts.delete(timeout);
        onBeat(now);
      }, Math.max(0, (nextTime - ctx.currentTime) * 1000));
      timeouts.add(timeout);

      nextTime += beatLength;
      beat += 1;
      if (beat >= (step ? step.beats : COUNT_IN_BEATS)) {
        beat = 0;
        index = index < 0 ? from : (index + 1) % steps.length;
      }
    }
  };

  const timer = setInterval(tick, 25);
  tick();

  return function stop() {
    clearInterval(timer);
    timeouts.forEach(clearTimeout);
    output.disconnect();
  };
}
