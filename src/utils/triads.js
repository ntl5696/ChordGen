import { OPEN_STR, STEP_SEMITONES, getChordDetails } from './musicTheory';

// Three neighbouring strings each, as indices into E A D G B e
export const STRING_SETS = [
  { first: 0, label: 'E A D' },
  { first: 1, label: 'A D G' },
  { first: 2, label: 'D G B' },
  { first: 3, label: 'G B e' },
];

const INVERSIONS = ['Root position', '1st inversion', '2nd inversion'];

const SUFFIXES = {
  '3,5': '',
  'b3,5': 'm',
  'b3,b5': 'dim',
  '3,#5': 'aug',
  '3,b5': '-5',
  'b3,#5': 'm#5',
  '4,5': 'sus4',
  '2,5': 'sus2',
};

// The three-note chord a chord is built on, or null when it has no 3rd (or suspended note), e.g. C5
export function getTriad(pc, typeId) {
  const { steps } = getChordDetails(pc, typeId);
  const middle = ['3', 'b3', '4', '2'].find((s) => steps.includes(s));
  const fifth = ['5', 'b5', '#5'].find((s) => steps.includes(s));
  if (!middle || !fifth) return null;
  return {
    suffix: SUFFIXES[`${middle},${fifth}`],
    offsets: [0, STEP_SEMITONES[middle], STEP_SEMITONES[fifth]],
  };
}

function assignFingers(frets) {
  const fingers = frets.map(() => 0);
  const fretted = frets
    .map((fret, i) => ({ fret, i }))
    .filter((n) => n.fret > 0)
    .sort((a, b) => a.fret - b.fret || a.i - b.i);
  if (!fretted.length) return { fingers, barres: [] };

  const low = fretted[0].fret;
  const onLow = fretted.filter((n) => n.fret === low);
  // Lay the index finger flat unless that would choke an open string
  const barred = onLow.length > 1 && !frets.includes(0);
  const rest = fretted.slice(barred ? onLow.length : 1);

  fingers[fretted[0].i] = 1;
  if (barred) onLow.forEach((n) => { fingers[n.i] = 1; });

  let previous = 1;
  rest.forEach((n, k) => {
    const highest = 4 - (rest.length - 1 - k);
    previous = Math.min(highest, Math.max(previous + 1, n.fret - low + 1));
    fingers[n.i] = previous;
  });

  const barres = barred ? [{ fret: low, from: onLow[0].i, to: onLow[onLow.length - 1].i, finger: 1 }] : [];
  return { fingers, barres };
}

// Root position, 1st and 2nd inversion of a chord's triad on one string set, lowest place on the neck
export function getTriadVoicings(pc, typeId, firstString) {
  const triad = getTriad(pc, typeId);
  if (!triad) return [];

  return INVERSIONS.map((label, inversion) => {
    const stack = triad.offsets.map((_, i) => {
      const n = inversion + i;
      return pc + triad.offsets[n % 3] + (n >= 3 ? 12 : 0);
    });
    const raw = stack.map((pitch, i) => pitch - OPEN_STR[firstString + i]);
    const shift = Math.ceil(-Math.min(...raw) / 12) * 12;

    const frets = [-1, -1, -1, -1, -1, -1];
    raw.forEach((fret, i) => { frets[firstString + i] = fret + shift; });
    return { label, frets, ...assignFingers(frets) };
  });
}
