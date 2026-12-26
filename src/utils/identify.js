import { CHORD_GROUPS, FL, OPEN_STR, SH, STEP_SEMITONES, dbVoicings, getChordDetails } from './musicTheory';

const TYPES = CHORD_GROUPS.flatMap((g) => g.items);
const MAX_RESULTS = 6;

// Notes players often leave out of a shape without changing the chord's name
function canOmit(step, steps) {
  if (step === '5') return steps.length > 2;
  return (step === '9' || step === '11') && (steps.includes('11') || steps.includes('13')) && step !== steps.at(-1);
}

let shapeIndex = null;
// Known shapes, as 'frets' -> { 'root|type': variation }
function knownShapes(frets) {
  if (!shapeIndex) {
    shapeIndex = new Map();
    TYPES.forEach(({ id }) => {
      for (let pc = 0; pc < 12; pc++) {
        dbVoicings(pc, id).forEach((v, i) => {
          const key = v.frets.join();
          if (!shapeIndex.has(key)) shapeIndex.set(key, {});
          shapeIndex.get(key)[`${pc}|${id}`] = i;
        });
      }
    });
  }
  return shapeIndex.get(frets.join()) || {};
}

function matches(notes, bass, known) {
  const found = [];
  for (let pc = 0; pc < 12; pc++) {
    TYPES.forEach(({ id, name, steps }) => {
      const tones = steps.map((s) => (pc + STEP_SEMITONES[s]) % 12);
      if (![...notes].every((n) => tones.includes(n))) return;
      const variation = known[`${pc}|${id}`];
      const missing = steps.filter((_, i) => !notes.has(tones[i]));
      if (variation === undefined && !missing.every((s) => canOmit(s, steps))) return;
      found.push({
        pc,
        typeId: id,
        fullName: name,
        missing,
        variation,
        bass,
        cost:
          missing.length * 2 + (pc === bass ? 0 : 3) + steps.length * 0.1 - (variation === undefined ? 0 : 1.5),
      });
    });
  }
  return found;
}

// Names for a shape, best first. frets: six strings from low E, -1 = muted.
export function identifyShape(frets) {
  const sounding = frets.flatMap((f, i) => (f < 0 ? [] : [(OPEN_STR[i] + f) % 12]));
  const notes = new Set(sounding);
  if (notes.size < 2) return { notes: [...notes], results: [] };

  const [bass, ...upper] = sounding;
  let found = matches(notes, bass, knownShapes(frets));

  // A chord over a bass note that isn't part of it, like G/F#
  const upperNotes = new Set(upper);
  if (!found.length && upperNotes.size >= 3) {
    found = matches(upperNotes, bass, {}).filter((m) => !m.missing.length);
  }

  const results = found
    .sort((a, b) => a.cost - b.cost)
    .slice(0, MAX_RESULTS)
    .map((m) => {
      const label = (names) => names[m.pc] + m.typeId + (m.bass === m.pc ? '' : `/${names[m.bass]}`);
      const { noteNames } = getChordDetails(m.pc, m.typeId);
      // A root like A#/Bb has two everyday names; otherwise spell the bass note to suit the chord
      const twoNames = SH[m.pc] !== FL[m.pc];
      return { ...m, noteNames, name: label(twoNames ? SH : noteNames), alias: twoNames ? label(FL) : null };
    });
  return { notes: [...notes], results };
}

// 'x32010', 'x 3 2 0 1 0' or 'x-10-12-12-12-10' -> frets, or null while incomplete
export function parseFrets(text) {
  const clean = text.trim().toLowerCase();
  const parts = /[\s,-]/.test(clean) ? clean.split(/[\s,-]+/) : [...clean];
  if (parts.length !== 6 || !parts.every((p) => p === 'x' || /^\d{1,2}$/.test(p))) return null;
  const frets = parts.map((p) => (p === 'x' ? -1 : Number(p)));
  return frets.every((f) => f <= 24) ? frets : null;
}

export function formatFrets(frets) {
  const parts = frets.map((f) => (f < 0 ? 'x' : String(f)));
  return parts.join(frets.some((f) => f > 9) ? ' ' : '');
}
