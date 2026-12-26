import FretboardDiagram from './FretboardDiagram';
import { dbVoicings, getChordDetails } from '../utils/musicTheory';

// Diagram for a chord given as { pc, typeId, name, shape }
export default function ChordShape({ chord, displayMode, ring }) {
  const details = getChordDetails(chord.pc, chord.typeId);
  return (
    <FretboardDiagram
      voicing={dbVoicings(chord.pc, chord.typeId)[chord.shape]}
      rootPc={chord.pc}
      displayMode={displayMode}
      noteNames={details.noteNames}
      degreeByOffset={details.degreeByOffset}
      ring={ring}
      ariaLabel={`${chord.name} chord diagram, variation ${chord.shape + 1}`}
    />
  );
}
