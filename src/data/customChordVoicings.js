// Verified guitar chord voicings (shapes referencing standard fingerings from all-guitar-chords.com)
// for the 18 chord types not present in @tombatossals/chords-db.
//
// Each base shape is defined on root C (pitch class 0) with strings ordered [E, A, D, G, B, e].
// frets: -1 = muted, 0 = open, >= 1 = fret number
// fingers: 0 = muted/open, 1-4 = fretting finger, 'T' = thumb
// barres: optional array of { fret, from, to, finger } with 0-based string indices (0=E, 5=e)
//
// Shapes without open strings transpose cleanly across all 12 keys.
// Key-specific open-string voicings live in `rootShapes` (keyed by pitch class 0..11).

export const CUSTOM_CHORD_VOICINGS = {
  m: {
    rootShapes: {
      0: [
        {
          frets: [-1, 3, 5, 5, 4, 3],
          fingers: [0, 1, 3, 4, 2, 1],
          barres: [{ fret: 3, from: 1, to: 5, finger: 1 }],
        },
      ],
    },
  },

  'maj7#11': {
    rootShapes: {
      0: [
        { frets: [-1, 3, 2, 0, 0, 2], fingers: [0, 3, 1, 0, 0, 2], barres: [] },
      ],
      4: [
        { frets: [0, 2, 2, 3, 4, 4], fingers: [0, 1, 1, 2, 3, 4], barres: [{ fret: 2, from: 1, to: 2, finger: 1 }] },
      ],
      7: [
        { frets: [3, 2, 0, 0, 2, 2], fingers: [2, 1, 0, 0, 3, 4], barres: [] },
      ],
    },
    movable: [
      { frets: [-1, 3, 4, 4, 5, 3], fingers: [0, 1, 2, 3, 4, 1], barres: [{ fret: 3, from: 1, to: 5, finger: 1 }] },
      { frets: [-1, -1, 4, 5, 5, 7], fingers: [0, 0, 1, 2, 2, 4], barres: [{ fret: 5, from: 3, to: 4, finger: 2 }] },
      { frets: [8, -1, 9, 9, 7, 7], fingers: [2, 0, 3, 4, 1, 1], barres: [{ fret: 7, from: 4, to: 5, finger: 1 }] },
      { frets: [-1, -1, 10, 11, 12, 12], fingers: [0, 0, 1, 2, 3, 4], barres: [] },
    ],
  },

  'maj9#11': {
    movable: [
      { frets: [-1, 3, 2, 4, 3, 2], fingers: [0, 2, 1, 4, 3, 1], barres: [{ fret: 2, from: 2, to: 5, finger: 1 }] },
      { frets: [8, 7, 9, 7, 7, 7], fingers: [2, 1, 3, 1, 1, 1], barres: [{ fret: 7, from: 1, to: 5, finger: 1 }] },
    ],
  },

  'maj13#11': {
    movable: [
      { frets: [-1, 3, 2, 2, 3, 2], fingers: [0, 2, 1, 1, 3, 1], barres: [{ fret: 2, from: 2, to: 5, finger: 1 }] },
      { frets: [8, 7, 7, 7, 7, 7], fingers: [2, 1, 1, 1, 1, 1], barres: [{ fret: 7, from: 1, to: 5, finger: 1 }] },
    ],
  },

  m13: {
    movable: [
      { frets: [-1, 3, 5, 3, 4, 5], fingers: [0, 1, 3, 1, 2, 4], barres: [{ fret: 3, from: 1, to: 3, finger: 1 }] },
      { frets: [-1, 1, 1, 2, 3, 3], fingers: [0, 1, 1, 2, 3, 4], barres: [{ fret: 1, from: 1, to: 2, finger: 1 }] },
      { frets: [-1, 3, 1, 3, 3, 5], fingers: [0, 2, 1, 3, 3, 4], barres: [{ fret: 3, from: 3, to: 4, finger: 3 }] },
      { frets: [-1, 3, -1, 3, 4, 5], fingers: [0, 1, 0, 2, 3, 4], barres: [] },
      { frets: [8, -1, 8, 8, -1, 5], fingers: [2, 0, 3, 4, 0, 1], barres: [] },
    ],
  },

  'm7#5': {
    movable: [
      { frets: [-1, 3, -1, 3, 4, 4], fingers: [0, 1, 0, 2, 3, 4], barres: [] },
      { frets: [8, -1, 8, 8, 9, -1], fingers: [1, 0, 2, 3, 4, 0], barres: [] },
    ],
  },

  '7#11': {
    rootShapes: {
      0: [
        { frets: [-1, 1, 2, 0, 1, 2], fingers: [0, 1, 3, 0, 2, 4], barres: [] },
      ],
    },
    movable: [
      { frets: [-1, 3, 4, 3, 5, 3], fingers: [0, 1, 2, 1, 3, 1], barres: [{ fret: 3, from: 1, to: 5, finger: 1 }] },
      { frets: [-1, 3, 2, 3, 5, 2], fingers: [0, 2, 1, 3, 4, 1], barres: [{ fret: 2, from: 2, to: 5, finger: 1 }] },
      { frets: [-1, 3, 5, 3, 7, 6], fingers: [0, 1, 2, 1, 4, 3], barres: [{ fret: 3, from: 1, to: 3, finger: 1 }] },
      { frets: [6, -1, 4, 5, 5, -1], fingers: [4, 0, 1, 2, 3, 0], barres: [] },
    ],
  },

  '13#11': {
    movable: [
      { frets: [-1, 3, 4, 3, 5, 5], fingers: [0, 1, 2, 1, 3, 4], barres: [{ fret: 3, from: 1, to: 3, finger: 1 }] },
      { frets: [8, 9, 8, 9, 10, 10], fingers: [1, 2, 1, 3, 4, 4], barres: [{ fret: 8, from: 0, to: 2, finger: 1 }, { fret: 10, from: 4, to: 5, finger: 4 }] },
    ],
  },

  '13b9': {
    movable: [
      { frets: [-1, 3, 2, 3, 2, 5], fingers: [0, 2, 1, 3, 1, 4], barres: [{ fret: 2, from: 2, to: 4, finger: 1 }] },
      { frets: [8, -1, 8, 6, 5, 5], fingers: [3, 0, 4, 2, 1, 1], barres: [{ fret: 5, from: 4, to: 5, finger: 1 }] },
      { frets: [8, -1, 8, 9, 10, 9], fingers: ['T', 0, 1, 2, 4, 3], barres: [] },
    ],
  },

  '5': {
    rootShapes: {
      0: [
        { frets: [-1, -1, -1, 0, 1, -1], fingers: [0, 0, 0, 0, 1, 0], barres: [] },
      ],
      2: [
        { frets: [-1, -1, 0, 2, 3, -1], fingers: [0, 0, 0, 1, 3, 0], barres: [] },
      ],
      4: [
        { frets: [0, 2, 2, -1, -1, -1], fingers: [0, 1, 2, 0, 0, 0], barres: [] },
        { frets: [0, 7, 9, 9, -1, -1], fingers: [0, 1, 3, 4, 0, 0], barres: [] },
      ],
      7: [
        { frets: [3, -1, 0, 0, 3, 3], fingers: [1, 0, 0, 0, 3, 4], barres: [] },
      ],
      9: [
        { frets: [-1, 0, 2, 2, -1, -1], fingers: [0, 0, 1, 2, 0, 0], barres: [] },
      ],
    },
    movable: [
      { frets: [-1, 3, 5, 5, -1, -1], fingers: [0, 1, 3, 4, 0, 0], barres: [] },
      { frets: [8, 10, 10, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], barres: [] },
      { frets: [-1, -1, 5, 5, 8, 8], fingers: [0, 0, 1, 1, 4, 4], barres: [{ fret: 5, from: 2, to: 3, finger: 1 }, { fret: 8, from: 4, to: 5, finger: 4 }] },
      { frets: [-1, -1, 10, 12, 13, -1], fingers: [0, 0, 1, 3, 4, 0], barres: [] },
    ],
  },

  sus2sus4: {
    movable: [
      { frets: [-1, 3, 3, 5, 3, 3], fingers: [0, 1, 1, 4, 1, 1], barres: [{ fret: 3, from: 1, to: 5, finger: 1 }] },
      { frets: [8, 8, 10, 10, 8, 10], fingers: [1, 1, 2, 3, 1, 4], barres: [{ fret: 8, from: 0, to: 4, finger: 1 }] },
      { frets: [-1, -1, 10, 10, 13, 10], fingers: [0, 0, 1, 1, 4, 1], barres: [{ fret: 10, from: 2, to: 5, finger: 1 }] },
    ],
  },

  '9sus4': {
    movable: [
      { frets: [-1, 3, 3, 3, 3, 3], fingers: [0, 1, 1, 1, 1, 1], barres: [{ fret: 3, from: 1, to: 5, finger: 1 }] },
      { frets: [-1, 3, -1, 3, 3, 1], fingers: [0, 2, 0, 3, 4, 1], barres: [] },
      { frets: [8, -1, 8, 7, 6, -1], fingers: [3, 0, 4, 2, 1, 0], barres: [] },
      { frets: [-1, 8, 8, 7, 8, -1], fingers: [0, 2, 3, 1, 4, 0], barres: [] },
      { frets: [8, 10, 8, 10, 8, 10], fingers: [1, 2, 1, 3, 1, 4], barres: [{ fret: 8, from: 0, to: 4, finger: 1 }] },
    ],
  },

  '13sus4': {
    movable: [
      { frets: [-1, 3, 3, 3, 3, 5], fingers: [0, 1, 1, 1, 1, 3], barres: [{ fret: 3, from: 1, to: 4, finger: 1 }] },
      { frets: [-1, 1, 3, 2, 1, 1], fingers: [0, 1, 3, 2, 1, 1], barres: [{ fret: 1, from: 1, to: 5, finger: 1 }] },
      { frets: [-1, 1, -1, 2, 1, 1], fingers: [0, 1, 0, 4, 2, 3], barres: [] },
      { frets: [-1, -1, 8, 5, 6, 5], fingers: [0, 0, 4, 1, 2, 1], barres: [{ fret: 5, from: 3, to: 5, finger: 1 }] },
      { frets: [8, 10, 8, 10, 10, 8], fingers: [1, 2, 1, 3, 4, 1], barres: [{ fret: 8, from: 0, to: 5, finger: 1 }] },
    ],
  },

  '-5': {
    movable: [
      { frets: [-1, 3, 4, 5, 5, -1], fingers: [0, 1, 2, 4, 4, 0], barres: [{ fret: 5, from: 3, to: 4, finger: 4 }] },
      { frets: [8, 9, 10, 9, -1, -1], fingers: [1, 2, 4, 3, 0, 0], barres: [] },
    ],
  },

  '7(b5,b9)': {
    movable: [
      { frets: [-1, 3, 2, 3, 2, 2], fingers: [0, 2, 1, 3, 1, 1], barres: [{ fret: 2, from: 2, to: 5, finger: 1 }] },
      { frets: [8, -1, 8, 6, 7, -1], fingers: [3, 0, 4, 1, 2, 0], barres: [] },
    ],
  },

  '7(b5,#9)': {
    movable: [
      { frets: [-1, 3, 2, 3, 4, 2], fingers: [0, 2, 1, 3, 4, 1], barres: [{ fret: 2, from: 2, to: 5, finger: 1 }] },
      { frets: [-1, 7, 8, 8, 7, -1], fingers: [0, 1, 3, 4, 2, 0], barres: [] },
      { frets: [-1, 9, 10, 9, 11, 11], fingers: [0, 1, 2, 1, 3, 4], barres: [{ fret: 9, from: 1, to: 3, finger: 1 }] },
      { frets: [-1, -1, 13, 11, 11, 12], fingers: [0, 0, 3, 1, 1, 2], barres: [{ fret: 11, from: 3, to: 4, finger: 1 }] },
      { frets: [-1, -1, 14, 15, 16, 14], fingers: [0, 0, 1, 2, 3, 1], barres: [{ fret: 14, from: 2, to: 5, finger: 1 }] },
    ],
  },

  '7(#5,b9)': {
    movable: [
      { frets: [-1, 3, 2, 3, 2, 4], fingers: [0, 2, 1, 3, 1, 4], barres: [{ fret: 2, from: 2, to: 4, finger: 1 }] },
      { frets: [6, -1, 6, 6, 5, -1], fingers: [2, 0, 3, 4, 1, 0], barres: [] },
      { frets: [8, 7, 6, 6, 9, 6], fingers: [3, 2, 1, 1, 4, 1], barres: [{ fret: 6, from: 2, to: 5, finger: 1 }] },
      { frets: [-1, -1, 8, 9, 9, 9], fingers: [0, 0, 1, 3, 3, 3], barres: [{ fret: 9, from: 3, to: 5, finger: 3 }] },
      { frets: [9, -1, 8, 9, 9, -1], fingers: [2, 0, 1, 3, 4, 0], barres: [] },
    ],
  },

  '7(#5,#9)': {
    movable: [
      { frets: [-1, 3, 2, 3, 4, 4], fingers: [0, 2, 1, 3, 4, 4], barres: [{ fret: 4, from: 4, to: 5, finger: 4 }] },
      { frets: [-1, 6, 6, 5, 5, 6], fingers: [0, 2, 3, 1, 1, 4], barres: [{ fret: 5, from: 3, to: 4, finger: 1 }] },
      { frets: [8, -1, 8, 9, 9, 11], fingers: [1, 0, 2, 3, 3, 4], barres: [{ fret: 9, from: 3, to: 4, finger: 3 }] },
      { frets: [-1, -1, 8, 9, 9, 11], fingers: [0, 0, 1, 2, 3, 4], barres: [] },
      { frets: [-1, -1, 13, 13, 11, 12], fingers: [0, 0, 3, 4, 1, 2], barres: [] },
    ],
  },

  '11b9': {
    movable: [
      { frets: [-1, 3, 3, 3, 2, -1], fingers: [0, 2, 3, 4, 1, 0], barres: [] },
      { frets: [8, -1, 8, 6, 6, -1], fingers: [3, 0, 4, 1, 1, 0], barres: [{ fret: 6, from: 3, to: 4, finger: 1 }] },
      { frets: [-1, -1, 10, 10, 11, 9], fingers: [0, 0, 2, 3, 4, 1], barres: [] },
    ],
  },
};

function transposeShape(shape, delta) {
  const raw = shape.frets.map((f) => (f < 0 ? -1 : f + delta));
  const used = raw.filter((f) => f > 0);
  const minFret = used.length ? Math.min(...used) : 0;
  // Drop an octave when the shape shifts above the 12th fret so diagrams stay practical
  const octaveDrop = minFret >= 12 ? 12 : 0;
  const frets = raw.map((f) => (f < 0 ? -1 : f - octaveDrop));
  const fingers = shape.fingers.map((fn, i) => (frets[i] <= 0 ? 0 : fn));
  const barres = (shape.barres || [])
    .map((b) => ({
      fret: b.fret + delta - octaveDrop,
      from: b.from,
      to: b.to,
      finger: b.finger,
    }))
    .filter((b) => b.fret > 0);

  return { frets, fingers, barres };
}

const OPEN_STR_MIDI = [40, 45, 50, 55, 59, 64];

function hasRootInBass(frets, pc) {
  const first = frets.findIndex((f) => f >= 0);
  return first >= 0 && (OPEN_STR_MIDI[first] + frets[first]) % 12 === pc;
}

function hasRoot(frets, pc) {
  return frets.some((f, i) => f >= 0 && (OPEN_STR_MIDI[i] + f) % 12 === pc);
}

export function getCustomVoicings(pc, typeId) {
  const entry = CUSTOM_CHORD_VOICINGS[typeId];
  if (!entry) return null;

  const openShapes = (entry.rootShapes?.[pc] || []).map((s) => ({
    frets: [...s.frets],
    fingers: [...s.fingers],
    barres: (s.barres || []).map((b) => ({ ...b })),
  }));

  const transposed = (entry.movable || []).map((s) => transposeShape(s, pc));

  const seen = new Set();
  const combined = [...openShapes, ...transposed].filter((v) => {
    const key = v.frets.join(',');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Prefer root-in-bass voicings, then open-string shapes, then lowest position
  return combined.sort((a, b) => {
    const aBass = hasRootInBass(a.frets, pc) ? 0 : 1;
    const bBass = hasRootInBass(b.frets, pc) ? 0 : 1;
    if (aBass !== bBass) return aBass - bBass;
    const aRoot = hasRoot(a.frets, pc) ? 0 : 1;
    const bRoot = hasRoot(b.frets, pc) ? 0 : 1;
    if (aRoot !== bRoot) return aRoot - bRoot;
    const aHasOpen = a.frets.some((f) => f === 0) ? 0 : 1;
    const bHasOpen = b.frets.some((f) => f === 0) ? 0 : 1;
    if (aHasOpen !== bHasOpen) return aHasOpen - bHasOpen;
    const aMin = Math.min(...a.frets.filter((f) => f > 0));
    const bMin = Math.min(...b.frets.filter((f) => f > 0));
    if (aMin !== bMin) return aMin - bMin;
    const aMax = Math.max(...a.frets.filter((f) => f > 0));
    const bMax = Math.max(...b.frets.filter((f) => f > 0));
    return aMax - bMax;
  });
}
