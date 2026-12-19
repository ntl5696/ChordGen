import guitarDb from '@tombatossals/chords-db/lib/guitar.json';
import { Chord, Note } from 'tonal';
import { getCustomVoicings } from '../data/customChordVoicings';

export const SH = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const FL = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
export const OPEN_STR = [40, 45, 50, 55, 59, 64];

const DB_KEYS = ['C', 'Csharp', 'D', 'Eb', 'E', 'F', 'Fsharp', 'G', 'Ab', 'A', 'Bb', 'B'];

const STEP_SEMITONES = {
  '1': 0,
  b2: 1,
  b9: 1,
  '2': 2,
  '9': 2,
  '#2': 3,
  '#9': 3,
  b3: 3,
  '3': 4,
  '4': 5,
  '11': 5,
  '#4': 6,
  '#11': 6,
  b5: 6,
  '5': 7,
  '#5': 8,
  b6: 8,
  '6': 9,
  '13': 9,
  bb7: 9,
  b7: 10,
  '7': 11,
};

export const CHORD_GROUPS = [
  {
    label: 'Major',
    items: [
      { id: '', label: 'Major', db: 'major', base: '', name: 'Major triad', symbols: 'M, maj', steps: ['1', '3', '5'] },
      { id: 'maj7', label: 'maj7', db: 'maj7', base: '', name: 'Major 7th', symbols: 'maj7, M7', steps: ['1', '3', '5', '7'] },
      { id: '6', label: '6', db: '6', base: '', name: 'Major 6th', symbols: '6, M6', steps: ['1', '3', '5', '6'] },
      { id: 'add9', label: 'add9', db: 'add9', base: '', name: 'Added 9th', symbols: 'add9, add2', steps: ['1', '3', '5', '9'] },
      { id: '6add9', label: '6add9', db: '69', base: '', name: '6th, added 9th', symbols: '6/9, 6add9', steps: ['1', '3', '5', '6', '9'] },
      { id: 'maj9', label: 'maj9', db: 'maj9', base: '', name: 'Major 9th', symbols: 'maj9, M9', steps: ['1', '3', '5', '7', '9'] },
      { id: 'maj11', label: 'maj11', db: 'maj11', base: '', name: 'Major 11th', symbols: 'maj11, M11', steps: ['1', '3', '5', '7', '9', '11'] },
      { id: 'maj13', label: 'maj13', db: 'maj13', base: '', name: 'Major 13th', symbols: 'maj13, M13', steps: ['1', '3', '5', '7', '9', '11', '13'] },
      { id: 'maj7#11', label: 'maj7#11', db: 'maj7#11', base: '', name: 'Major 7th, sharp 11th', symbols: 'maj7(#11), maj7+11, M7#11', steps: ['1', '3', '5', '7', '#11'] },
      { id: 'maj9#11', label: 'maj9#11', db: 'maj9#11', base: '', name: 'Major 9th, sharp 11th', symbols: 'maj9(#11), maj7(9,#11)', steps: ['1', '3', '5', '7', '9', '#11'] },
      { id: 'maj13#11', label: 'maj13#11', db: 'maj13#11', base: '', name: 'Major 13th, sharp 11th', symbols: 'maj13(#11), maj7(13,#11), maj9(#11,13)', steps: ['1', '3', '5', '7', '9', '#11', '13'] },
      { id: 'maj7b5', label: 'maj7b5', db: 'maj7b5', base: '', name: 'Major 7th, flat 5th', symbols: 'maj7(b5), M7b5', steps: ['1', '3', 'b5', '7'] },
      { id: 'maj7#5', label: 'maj7#5', db: 'maj7#5', base: '', name: 'Major 7th, sharp 5th', symbols: 'maj7(#5), M7+5', steps: ['1', '3', '#5', '7'] },
    ],
  },
  {
    label: 'Minor',
    items: [
      { id: 'm', label: 'Minor', db: 'minor', base: 'm', name: 'Minor triad', symbols: 'm, min, -', steps: ['1', 'b3', '5'] },
      { id: 'm7', label: 'm7', db: 'm7', base: 'm', name: 'Minor 7th', symbols: 'm7, min7, -7', steps: ['1', 'b3', '5', 'b7'] },
      { id: 'm6', label: 'm6', db: 'm6', base: 'm', name: 'Minor 6th', symbols: 'm6, min6, -6', steps: ['1', 'b3', '5', '6'] },
      { id: 'madd9', label: 'madd9', db: 'madd9', base: 'm', name: 'Minor, added 9th', symbols: 'm(add9), madd9', steps: ['1', 'b3', '5', '9'] },
      { id: 'm6add9', label: 'm6add9', db: 'm69', base: 'm', name: 'Minor 6th, added 9th', symbols: 'm6/9, m6add9', steps: ['1', 'b3', '5', '6', '9'] },
      { id: 'm9', label: 'm9', db: 'm9', base: 'm', name: 'Minor 9th', symbols: 'm9, min9, -9', steps: ['1', 'b3', '5', 'b7', '9'] },
      { id: 'm11', label: 'm11', db: 'm11', base: 'm', name: 'Minor 11th', symbols: 'm11, min11, -11', steps: ['1', 'b3', '5', 'b7', '9', '11'] },
      { id: 'm13', label: 'm13', db: 'm13', base: 'm', name: 'Minor 13th', symbols: 'm13, min13, -13', steps: ['1', 'b3', '5', 'b7', '9', '11', '13'] },
      { id: 'mmaj7', label: 'mmaj7', db: 'mmaj7', base: 'm', name: 'Minor, major 7th', symbols: 'm(maj7), mM7, -Δ7', steps: ['1', 'b3', '5', '7'] },
      { id: 'mmaj9', label: 'mmaj9', db: 'mmaj9', base: 'm', name: 'Minor, major 9th', symbols: 'm(maj9), mM9', steps: ['1', 'b3', '5', '7', '9'] },
      { id: 'm7#5', label: 'm7#5', db: 'm7#5', base: 'm', name: 'Minor 7th, sharp 5th', symbols: 'm7#5, m7+', steps: ['1', 'b3', '#5', 'b7'] },
    ],
  },
  {
    label: 'Dominant',
    items: [
      { id: '7', label: '7', db: '7', base: '', name: 'Dominant 7th', symbols: '7, dom7', steps: ['1', '3', '5', 'b7'] },
      { id: '9', label: '9', db: '9', base: '', name: 'Dominant 9th', symbols: '9, dom9', steps: ['1', '3', '5', 'b7', '9'] },
      { id: '11', label: '11', db: '11', base: '', name: 'Dominant 11th', symbols: '11, dom11', steps: ['1', '3', '5', 'b7', '9', '11'] },
      { id: '13', label: '13', db: '13', base: '', name: 'Dominant 13th', symbols: '13, dom13', steps: ['1', '3', '5', 'b7', '9', '11', '13'] },
      { id: '7#11', label: '7#11', db: '7#11', base: '', name: 'Dominant 7th, sharp 11th', symbols: '7(#11), 7+11', steps: ['1', '3', '5', 'b7', '#11'] },
      { id: '13#11', label: '13#11', db: '13#11', base: '', name: 'Dominant 13th, sharp 11th', symbols: '13#11, 13+11, 7(9,#11,13)', steps: ['1', '3', '5', 'b7', '9', '#11', '13'] },
      { id: '13b9', label: '13b9', db: '13b9', base: '', name: 'Dominant 13th, flat 9th', symbols: '13b9, 13-9, 7(b9,13)', steps: ['1', '3', '5', 'b7', 'b9', '13'] },
    ],
  },
  {
    label: 'Suspended & Power',
    items: [
      { id: '5', label: '5', db: '5', base: '', name: 'Fifth, power chord', symbols: '5', steps: ['1', '5'] },
      { id: 'sus2', label: 'sus2', db: 'sus2', base: '', name: 'Suspended 2nd', symbols: 'sus2', steps: ['1', '2', '5'] },
      { id: 'sus4', label: 'sus4', db: 'sus4', base: '', name: 'Suspended 4th', symbols: 'sus4, sus', steps: ['1', '4', '5'] },
      { id: 'sus2sus4', label: 'sus2sus4', db: 'sus2sus4', base: '', name: 'Suspended 2nd & 4th', symbols: 'sus2sus4', steps: ['1', '2', '4', '5'] },
      { id: '7sus4', label: '7sus4', db: '7sus4', base: '', name: 'Dominant 7th, suspended 4th', symbols: '7sus4, 7sus', steps: ['1', '4', '5', 'b7'] },
      { id: '9sus4', label: '9sus4', db: '9sus4', base: '', name: 'Dominant 9th, suspended 4th', symbols: '9sus4, 9sus', steps: ['1', '4', '5', 'b7', '9'] },
      { id: '13sus4', label: '13sus4', db: '13sus4', base: '', name: 'Dominant 13th, suspended 4th', symbols: '13sus4, 13sus', steps: ['1', '4', '5', 'b7', '9', '13'] },
    ],
  },
  {
    label: 'Diminished & Augmented',
    items: [
      { id: 'dim', label: 'dim', db: 'dim', base: 'dim', name: 'Diminished triad', symbols: 'dim, °', steps: ['1', 'b3', 'b5'] },
      { id: 'dim7', label: 'dim7', db: 'dim7', base: 'dim', name: 'Diminished 7th', symbols: 'dim7, °7', steps: ['1', 'b3', 'b5', 'bb7'] },
      { id: 'm7b5', label: 'm7b5', db: 'm7b5', base: 'm', name: 'Half-diminished 7th', symbols: 'm7b5, ø7', steps: ['1', 'b3', 'b5', 'b7'] },
      { id: 'aug', label: 'aug', db: 'aug', base: '', name: 'Augmented triad', symbols: 'aug, +', steps: ['1', '3', '#5'] },
      { id: '-5', label: '-5', db: 'b5', base: '', name: 'Major diminished 5th', symbols: '-5', steps: ['1', '3', 'b5'] },
    ],
  },
  {
    label: 'Altered Dominant',
    items: [
      { id: '7b5', label: '7b5', db: '7b5', base: '', name: 'Dominant 7th, flat 5th', symbols: '7b5, 7-5', steps: ['1', '3', 'b5', 'b7'] },
      { id: '7#5', label: '7#5', db: 'aug7', base: '', name: 'Dominant 7th, sharp 5th', symbols: '7#5, 7+5, +7', steps: ['1', '3', '#5', 'b7'] },
      { id: '7b9', label: '7b9', db: '7b9', base: '', name: 'Dominant 7th, flat 9th', symbols: '7b9, 7-9', steps: ['1', '3', '5', 'b7', 'b9'] },
      { id: '7#9', label: '7#9', db: '7#9', base: '', name: 'Dominant 7th, sharp 9th', symbols: '7#9, 7+9', steps: ['1', '3', '5', 'b7', '#9'] },
      { id: '7(b5,b9)', label: '7(b5,b9)', db: '7b5b9', base: '', name: 'Dominant 7th, flat 5th, flat 9th', symbols: '7(b5,b9), 7(-5,-9)', steps: ['1', '3', 'b5', 'b7', 'b9'] },
      { id: '7(b5,#9)', label: '7(b5,#9)', db: '7b5#9', base: '', name: 'Dominant 7th, flat 5th, sharp 9th', symbols: '7(b5,#9), 7(-5,+9)', steps: ['1', '3', 'b5', 'b7', '#9'] },
      { id: '7(#5,b9)', label: '7(#5,b9)', db: '7#5b9', base: '', name: 'Dominant 7th, sharp 5th, flat 9th', symbols: '7(#5,b9), 7(+5,-9), +7b9', steps: ['1', '3', '#5', 'b7', 'b9'] },
      { id: '7(#5,#9)', label: '7(#5,#9)', db: '7#5#9', base: '', name: 'Dominant 7th, sharp 5th, sharp 9th', symbols: '7(#5,#9), 7(+5,+9), +7#9', steps: ['1', '3', '#5', 'b7', '#9'] },
      { id: '9b5', label: '9b5', db: '9b5', base: '', name: 'Dominant 9th, flat 5th', symbols: '9b5, 9-5', steps: ['1', '3', 'b5', 'b7', '9'] },
      { id: '9#5', label: '9#5', db: 'aug9', base: '', name: 'Dominant 9th, sharp 5th', symbols: '9#5, 7(#5,9), 9+5, +9', steps: ['1', '3', '#5', 'b7', '9'] },
      { id: '11b9', label: '11b9', db: '11b9', base: '', name: 'Dominant 11th, flat 9th', symbols: '11b9, 7sus4(b9)', steps: ['1', '5', 'b7', 'b9', '11'] },
    ],
  },
];

export function getChordDetails(pc, typeId) {
  const meta = getChordTypeMeta(typeId);
  const steps = meta.steps || ['1', '3', '5'];
  const usesFlats = steps.some((s) => s.includes('b')) || [5, 10, 3, 8, 1].includes(pc);
  const noteNames = usesFlats ? FL : SH;
  const degreeByOffset = {};
  steps.forEach((step) => {
    const semi = STEP_SEMITONES[step];
    if (semi !== undefined && degreeByOffset[semi] === undefined) {
      degreeByOffset[semi] = step;
    }
  });
  const notes = steps.map((step) => noteNames[(pc + (STEP_SEMITONES[step] ?? 0)) % 12]);
  return {
    ...meta,
    notes,
    degreeByOffset,
    noteNames,
  };
}

export function getChordTypeMeta(id) {
  for (const g of CHORD_GROUPS) {
    const found = g.items.find((item) => item.id === id);
    if (found) return found;
  }
  return CHORD_GROUPS[0].items[0];
}

function generateVoicingsFromTonal(pc, typeId) {
  const chordName = `${SH[pc]}${typeId}`;
  const parsed = Chord.get(chordName);
  if (!parsed || parsed.empty || !parsed.notes.length) return [];

  const targetPcs = [...new Set(parsed.notes.map((n) => Note.chroma(n)).filter((c) => c !== undefined))];
  if (!targetPcs.length) return [];

  const results = [];
  // Try open position (0..4) and movable 4-fret windows (1..9)
  for (let start = 0; start <= 9; start++) {
    const frets = OPEN_STR.map((openMidi) => {
      const openPc = openMidi % 12;
      if (start === 0 && targetPcs.includes(openPc)) return 0;
      for (let f = Math.max(1, start); f <= start + 3; f++) {
        if (targetPcs.includes((openMidi + f) % 12)) return f;
      }
      return -1;
    });

    // Ensure lowest sounding note is the root (pc)
    const firstSounding = frets.findIndex((f) => f >= 0);
    if (firstSounding === -1) continue;
    if ((OPEN_STR[firstSounding] + frets[firstSounding]) % 12 !== pc) continue;

    const soundingPcs = new Set(
      frets.map((f, i) => (f >= 0 ? (OPEN_STR[i] + f) % 12 : null)).filter((x) => x !== null)
    );

    // Require at least 3 distinct chord tones (or all if triad/power)
    const minTones = Math.min(targetPcs.length, 4);
    if (soundingPcs.size >= minTones) {
      const key = frets.join(',');
      if (!results.some((r) => r.frets.join(',') === key)) {
        results.push({ frets, bar: null });
      }
    }
    if (results.length >= 3) break;
  }

  return results;
}

function extractBarres(pos, baseFret) {
  const result = [];
  const rawBarres = pos.barres || [];
  const fingers = pos.fingers || [];

  for (const barreFretRel of rawBarres) {
    if (!barreFretRel || barreFretRel <= 0) continue;
    const absFret = baseFret + barreFretRel - 1;
    const matchingIdxs = pos.frets
      .map((f, i) => (f === barreFretRel ? i : -1))
      .filter((i) => i >= 0);

    if (matchingIdxs.length < 2) continue;

    // Group strings at this fret by fretting finger so partial/double barres don't span unrelated fingers
    const byFinger = new Map();
    matchingIdxs.forEach((i) => {
      const fn = fingers[i] || 0;
      if (!byFinger.has(fn)) byFinger.set(fn, []);
      byFinger.get(fn).push(i);
    });

    let emitted = false;
    byFinger.forEach((idxs, fn) => {
      if (fn > 0 && idxs.length >= 2) {
        result.push({
          fret: absFret,
          from: Math.min(...idxs),
          to: Math.max(...idxs),
          finger: fn,
        });
        emitted = true;
      }
    });

    if (!emitted && matchingIdxs.length >= 2 && byFinger.size === 1) {
      result.push({
        fret: absFret,
        from: Math.min(...matchingIdxs),
        to: Math.max(...matchingIdxs),
        finger: 0,
      });
    }
  }

  return result;
}

export function dbVoicings(pc, typeId) {
  const custom = getCustomVoicings(pc, typeId);

  const meta = getChordTypeMeta(typeId);
  const dbKey = DB_KEYS[pc];
  const list = guitarDb.chords[dbKey] || [];
  const found =
    list.find((c) => c.suffix === meta.db) ||
    list.find((c) => c.suffix === meta.id);

  if (!found || !found.positions?.length) {
    if (typeId === '' || typeId === 'm' || typeId === 'dim') {
      const fallback = voicings(pc, meta.base === 'dim' ? 'dim' : meta.base);
      return custom && custom.length > 0 ? [...custom, ...fallback] : fallback;
    }
    const generated = generateVoicingsFromTonal(pc, typeId);
    return custom && custom.length > 0 ? [...custom, ...generated] : generated;
  }

  const databasePositions = found.positions.map((pos) => {
    const baseFret = pos.baseFret || 1;
    const frets = pos.frets.map((f) => (f <= 0 ? f : baseFret + f - 1));
    const fingers = pos.fingers
      ? pos.fingers.map((fn, i) => (frets[i] <= 0 ? 0 : fn))
      : frets.map(() => 0);
    const barres = extractBarres(pos, baseFret);
    return {
      frets,
      fingers,
      barres,
    };
  });

  if (!custom?.length) return databasePositions;

  const seen = new Set(databasePositions.map((v) => v.frets.join(',')));
  const uniqueCustom = custom.filter((v) => {
    const key = v.frets.join(',');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return [...uniqueCustom, ...databasePositions];
}

const MAJOR = [
  [0, '', 'I'],
  [2, 'm', 'ii'],
  [4, 'm', 'iii'],
  [5, '', 'IV'],
  [7, '', 'V'],
  [9, 'm', 'vi'],
  [11, 'dim', 'vii°'],
];

const MINOR = [
  [0, 'm', 'i'],
  [2, 'dim', 'ii°'],
  [3, '', 'III'],
  [5, 'm', 'iv'],
  [7, 'm', 'v'],
  [8, '', 'VI'],
  [10, '', 'VII'],
];

const FLAT_MAJ = [5, 10, 3, 8, 1, 6];
const FLAT_MIN = [2, 7, 0, 5, 10, 3];

export const PROGS = {
  major: [
    [0, 4, 5, 3],
    [0, 3, 4, 0],
    [1, 4, 0],
    [5, 3, 0, 4],
  ],
  minor: [
    [0, 5, 2, 6],
    [0, 3, 4, 0],
    [0, 6, 5, 6],
  ],
};

// Shapes: frets from 6th string to 1st string, -1 = muted
const OPEN = {
  '': {
    0: [-1, 3, 2, 0, 1, 0],
    2: [-1, -1, 0, 2, 3, 2],
    4: [0, 2, 2, 1, 0, 0],
    7: [3, 2, 0, 0, 0, 3],
    9: [-1, 0, 2, 2, 2, 0],
  },
  m: {
    2: [-1, -1, 0, 2, 3, 1],
    4: [0, 2, 2, 0, 0, 0],
    9: [-1, 0, 2, 2, 1, 0],
  },
  dim: {},
};

const MOVE = {
  '': [
    { root: 4, f: [0, 2, 2, 1, 0, 0], bar: 0 },
    { root: 9, f: [-1, 0, 2, 2, 2, 0], bar: 1 },
  ],
  m: [
    { root: 4, f: [0, 2, 2, 0, 0, 0], bar: 0 },
    { root: 9, f: [-1, 0, 2, 2, 1, 0], bar: 1 },
  ],
  dim: [{ root: 9, f: [-1, 0, 1, 2, 1, -1], bar: null }],
};

// Duplicate OPEN_STR export removed (moved to top of module)

export function voicings(pc, q) {
  const out = [];
  const o = OPEN[q]?.[pc];
  if (o) out.push({ frets: o, bar: null });

  (MOVE[q] || []).forEach((s) => {
    const off = (pc - s.root + 12) % 12;
    if (off === 0 && o) return;
    out.push({
      frets: s.f.map((x) => (x < 0 ? x : x + off)),
      bar: s.bar !== null && off > 0 ? s.bar : null,
      off,
    });
  });

  return out.sort((a, b) => Math.max(...a.frets) - Math.max(...b.frets));
}

let audioCtx = null;
export function strumChord(v) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime;
    let n = 0;
    v.frets.forEach((fr, i) => {
      if (fr < 0) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const st = t + n++ * 0.05;
      osc.type = 'triangle';
      osc.frequency.value = 440 * Math.pow(2, (OPEN_STR[i] + fr - 69) / 12);
      gain.gain.setValueAtTime(0, st);
      gain.gain.linearRampToValueAtTime(0.18, st + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 1.8);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(st);
      osc.stop(st + 1.9);
    });
  } catch {
    // Ignore audio errors if blocked
  }
}

function keyInfo(k, mode) {
  const flat = (mode === 'major' ? FLAT_MAJ : FLAT_MIN).includes(k);
  const N = flat ? FL : SH;
  const deg = (mode === 'major' ? MAJOR : MINOR).map(([off, q, rn]) => ({
    pc: (k + off) % 12,
    q,
    rn,
    name: N[(k + off) % 12] + q,
  }));
  return { k, mode, deg, label: N[k] + (mode === 'major' ? ' major' : ' minor') };
}

export function keysFor(pc, q) {
  const list = [];
  for (let k = 0; k < 12; k++) {
    for (const mode of ['major', 'minor']) {
      const ki = keyInfo(k, mode);
      const d = ki.deg.findIndex((c) => c.pc === pc && c.q === q);
      if (d >= 0) list.push({ ...ki, d });
    }
  }
  const tonicFirst = (x) => (x.d === 0 ? 0 : 1);
  const rel = (x) => {
    const r = x.mode === 'major' ? x.k : (x.k + 3) % 12;
    return Math.min((r * 7 - pc * 7 + 144) % 12, (pc * 7 - r * 7 + 144) % 12);
  };
  return list.sort(
    (a, b) => tonicFirst(a) - tonicFirst(b) || rel(a) - rel(b) || (a.mode === 'major' ? -1 : 1)
  );
}

export function generateCompatibleChords(chordInput, count, includeTriads = false) {
  const parsed = Chord.get((chordInput || '').trim());
  if (!parsed || parsed.empty || !parsed.tonic) {
    return { error: `Could not recognize "${chordInput}". Try C, Am, G7, or Fmaj7.`, chords: [] };
  }

  const pc = Note.chroma(parsed.tonic);
  if (pc === undefined) {
    return { error: `Could not recognize "${chordInput}".`, chords: [] };
  }

  const isMinor = parsed.quality === 'Minor';
  const baseQual = isMinor ? 'm' : '';
  const keys = keysFor(pc, baseQual);
  const K = keys[0];
  if (!K) return { error: 'No matching key found.', chords: [] };

  const pool = [];
  // 1. All diatonic chords in the key (excluding the exact input chord if possible)
  K.deg.forEach((c) => {
    if (c.name.toLowerCase() !== parsed.symbol.toLowerCase()) {
      pool.push({ name: c.name, pc: c.pc, typeId: c.q, role: c.rn });
    }
  });

  // 2. If user wants more chords, add 7th / sus / add9 colorings of diatonic chords
  const extraTypes = isMinor ? ['m7', '7', 'maj7', 'sus4', 'add9'] : ['maj7', 'm7', '7', 'sus4', 'add9'];
  for (const deg of K.deg) {
    for (const ext of extraTypes) {
      if (deg.q === 'dim') continue;
      const typeId = deg.q === 'm' && !ext.startsWith('m') ? `m${ext}` : ext;
      const name = `${SH[deg.pc]}${typeId}`;
      if (!pool.some((p) => p.name === name)) {
        pool.push({ name, pc: deg.pc, typeId, role: `${deg.rn} color` });
      }
    }
  }

  const safeCount = Math.max(1, Math.min(20, Number(count) || 4));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const chords = pool.slice(0, safeCount);
  if (includeTriads) {
    K.deg.forEach((chord) => {
      if (
        chord.name.toLowerCase() !== parsed.symbol.toLowerCase() &&
        !chords.some((result) => result.name === chord.name)
      ) {
        chords.push({
          name: chord.name,
          pc: chord.pc,
          typeId: chord.q,
          role: `${chord.rn} triad`,
        });
      }
    });
  }

  return {
    error: null,
    keyLabel: K.label,
    chords,
  };
}
