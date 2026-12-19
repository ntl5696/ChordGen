import guitarDb from '@tombatossals/chords-db/lib/guitar.json';
import { Chord, Key, Note } from 'tonal';

// Map common enharmonic equivalents to the keys used in @tombatossals/chords-db
const KEY_ALIASES = {
  Db: 'Csharp',
  'C#': 'Csharp',
  Eb: 'Eb',
  'D#': 'Eb',
  Gb: 'Fsharp',
  'F#': 'Fsharp',
  Ab: 'Ab',
  'G#': 'Ab',
  Bb: 'Bb',
  'A#': 'Bb',
};

const SUFFIX_ALIASES = {
  '': 'major',
  maj: 'major',
  M: 'major',
  m: 'minor',
  min: 'minor',
  '-': 'minor',
  maj7: 'maj7',
  M7: 'maj7',
  m7: 'm7',
  min7: 'm7',
  '7': '7',
  sus2: 'sus2',
  sus4: 'sus4',
  add9: 'add9',
  dim: 'dim',
  aug: 'aug',
  '5': '5',
};

function normalizeRoot(root) {
  if (!root) return null;
  const formatted = root.charAt(0).toUpperCase() + root.slice(1);
  return KEY_ALIASES[formatted] || formatted;
}

export function getChordVoicings(chordName) {
  const parsed = Chord.get(chordName.trim());
  if (!parsed || parsed.empty || !parsed.tonic) {
    return { chord: null, positions: [] };
  }

  const dbKey = normalizeRoot(parsed.tonic);
  const chordList = guitarDb.chords[dbKey];
  if (!chordList) {
    return { chord: parsed, positions: [] };
  }

  // Match suffix
  const rawSuffix = parsed.aliases[0] || '';
  const targetSuffix = SUFFIX_ALIASES[rawSuffix] || rawSuffix || 'major';

  const found =
    chordList.find((c) => c.suffix === targetSuffix) ||
    chordList.find((c) => c.suffix === rawSuffix);

  return {
    chord: parsed,
    positions: found ? found.positions : [],
  };
}

export function getRelatedChords(chordName) {
  const parsed = Chord.get(chordName.trim());
  if (!parsed || parsed.empty || !parsed.tonic) {
    return { keyName: '', nextChords: [], variations: [] };
  }

  const tonic = Note.simplify(parsed.tonic);
  const isMinor = parsed.quality === 'Minor';

  // Get diatonic chords in the matching major or minor key
  const keyInfo = isMinor ? Key.minorKey(tonic) : Key.majorKey(tonic);
  const keyName = isMinor ? `${tonic} Minor` : `${tonic} Major`;
  const scaleChords = isMinor ? keyInfo.natural.chords : keyInfo.chords;

  const nextChords = scaleChords.filter((c) => c !== parsed.symbol);

  // Common variations of the same root
  const variationSuffixes = isMinor
    ? ['m7', 'm9', 'sus2', 'sus4']
    : ['maj7', '7', 'add9', 'sus4', 'sus2'];

  const variations = variationSuffixes
    .map((s) => `${tonic}${s}`)
    .filter((name) => getChordVoicings(name).positions.length > 0);

  return { keyName, nextChords, variations };
}
