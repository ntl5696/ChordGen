import { useEffect, useRef, useState } from 'react';
import { dbVoicings } from './musicTheory';
import { startLoop } from './audio';

const STORAGE_KEY = 'chordgen-progression';
export const BEAT_OPTIONS = [1, 2, 3, 4, 6, 8];
export const MIN_TEMPO = 40;
export const MAX_TEMPO = 220;

const EMPTY = { steps: [], tempo: 90, click: true, key: { k: 7, mode: 'major' } };

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved) return EMPTY;
    const { key } = saved;
    return {
      steps: (Array.isArray(saved.steps) ? saved.steps : []).filter(
        (s) =>
          s && typeof s.name === 'string' && BEAT_OPTIONS.includes(s.beats) && dbVoicings(s.pc, s.typeId)[s.shape]
      ),
      tempo: saved.tempo >= MIN_TEMPO && saved.tempo <= MAX_TEMPO ? saved.tempo : EMPTY.tempo,
      click: saved.click !== false,
      key: key && key.k >= 0 && key.k < 12 && ['major', 'minor'].includes(key.mode) ? key : EMPTY.key,
    };
  } catch {
    return EMPTY;
  }
}

// The player's progression, saved in the browser, and its playback
export function useProgression() {
  const [song, setSong] = useState(load);
  const [cleared, setCleared] = useState(null);
  const [position, setPosition] = useState(null); // null when stopped
  const songRef = useRef(song);
  const stopRef = useRef(null);
  songRef.current = song;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(song));
    } catch {
      // Private browsing or full storage: keep working without saving
    }
  }, [song]);

  const stop = () => {
    stopRef.current?.();
    stopRef.current = null;
    setPosition(null);
  };

  useEffect(() => () => stopRef.current?.(), []);

  useEffect(() => {
    if (!song.steps.length) stop();
  }, [song.steps.length]);

  const play = (countIn, from = 0) => {
    stop();
    try {
      stopRef.current = startLoop({
        countIn,
        from,
        onBeat: setPosition,
        getSong: () => ({
          ...songRef.current,
          steps: songRef.current.steps.map((s) => ({
            beats: s.beats,
            voicing: dbVoicings(s.pc, s.typeId)[s.shape],
          })),
        }),
      });
      setPosition({ index: countIn ? -1 : from, beat: 0 });
    } catch {
      stop();
    }
  };

  const setSteps = (update) => setSong((prev) => ({ ...prev, steps: update(prev.steps) }));

  return {
    ...song,
    position,
    play,
    stop,
    canUndoClear: Boolean(cleared) && !song.steps.length,
    setTempo: (tempo) => setSong((prev) => ({ ...prev, tempo })),
    setClick: (click) => setSong((prev) => ({ ...prev, click })),
    setKey: (key) => setSong((prev) => ({ ...prev, key })),
    // chords: [{ pc, typeId, name, shape? }]
    add: (chords) =>
      setSteps((steps) => [
        ...steps,
        ...chords.map(({ pc, typeId, name, shape = 0 }) => ({
          id: `${Date.now()}-${Math.random()}`,
          pc,
          typeId,
          name,
          shape,
          beats: 4,
        })),
      ]),
    change: (id, changes) => setSteps((steps) => steps.map((s) => (s.id === id ? { ...s, ...changes } : s))),
    remove: (id) => setSteps((steps) => steps.filter((s) => s.id !== id)),
    move: (index, by) =>
      setSteps((steps) => {
        const next = [...steps];
        const [step] = next.splice(index, 1);
        next.splice(index + by, 0, step);
        return next;
      }),
    clear: () => {
      setCleared(song.steps);
      setSteps(() => []);
    },
    undoClear: () => {
      setSteps(() => cleared);
      setCleared(null);
    },
  };
}
