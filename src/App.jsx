import { useEffect, useState } from 'react';
import FretboardDiagram from './components/FretboardDiagram';
import {
  SH,
  FL,
  CHORD_GROUPS,
  getChordTypeMeta,
  getChordDetails,
  dbVoicings,
  keysFor,
  strumChord,
  generateCompatibleChords,
} from './utils/musicTheory';
import { STRING_SETS, getTriad, getTriadVoicings } from './utils/triads';
import './App.css';

const DISPLAY_MODES = [
  { id: 'fingers', label: 'Fingers' },
  { id: 'notes', label: 'Notes' },
  { id: 'degrees', label: 'Degrees' },
];

function StringSetPicker({ value, onChange }) {
  return (
    <div className="mode-toggle" role="group" aria-label="Triad strings">
      {STRING_SETS.map((set) => (
        <button
          key={set.first}
          type="button"
          className="mode-btn"
          aria-pressed={value === set.first}
          onClick={() => onChange(set.first)}
        >
          {set.label}
        </button>
      ))}
    </div>
  );
}

export default function App() {
  const [root, setRoot] = useState(7); // G
  const [chordType, setChordType] = useState(''); // '' = Major, 'm' = Minor, 'maj7', etc.
  const [keyIdx, setKeyIdx] = useState(0);
  const [vIdx, setVIdx] = useState({});
  const [displayMode, setDisplayMode] = useState('fingers');
  const [isDark, setIsDark] = useState(() => localStorage.getItem('chordgen-theme') === 'dark');
  const [genCount, setGenCount] = useState(4);
  const [includeTriads, setIncludeTriads] = useState(false);
  const [stringSet, setStringSet] = useState(3); // G B e
  const [keyAsTriads, setKeyAsTriads] = useState(false);
  const [genResult, setGenResult] = useState(() => generateCompatibleChords(7, '', 4));

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    localStorage.setItem('chordgen-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const typeMeta = getChordTypeMeta(chordType);
  const selectedDetails = getChordDetails(root, chordType);
  const keys = keysFor(root, typeMeta.base);
  const safeKeyIdx = keyIdx >= keys.length ? 0 : keyIdx;
  const K = keys[safeKeyIdx];
  const you = K.deg[K.d];
  const selectedName = `${SH[root]}${chordType}`;

  const handleGenerate = (e) => {
    e.preventDefault();
    setGenResult(generateCompatibleChords(root, chordType, genCount));
  };

  const selectedVoicings = dbVoicings(root, chordType);
  const selectedShapeIdx = selectedVoicings.length
    ? (vIdx[selectedName] || 0) % selectedVoicings.length
    : 0;

  const triad = getTriad(root, chordType);
  const triadName = triad && `${SH[root]}${triad.suffix}`;
  const triadVoicings = getTriadVoicings(root, chordType, stringSet);

  const selectShape = (id, idx) => {
    setVIdx((prev) => ({ ...prev, [id]: idx }));
  };

  const handleRoot = (i) => {
    setRoot(i);
    setKeyIdx(0);
  };

  const handleChordType = (id) => {
    setChordType(id);
    setKeyIdx(0);
  };

  const cycleShape = (id, len) => {
    setVIdx((prev) => ({ ...prev, [id]: ((prev[id] || 0) + 1) % len }));
  };

  return (
    <main>
      <div className="top-bar">
        <h1>
          <img className="brand-guitar" src="/chordgen-icon.png" alt="" />
          <span className="brand-name"><span className="brand-chord">Chord</span><span className="brand-gen">gen</span></span>
        </h1>
        <button
          type="button"
          className="theme-toggle"
          onClick={() => setIsDark((d) => !d)}
          aria-label="Toggle dark mode"
        >
          {isDark ? '☀️ Light' : '🌙 Dark'}
        </button>
      </div>
      <p className="lede">
        Pick a chord you know. You’ll see the keys it belongs to and every chord that sounds good
        alongside it, with a guitar diagram for each.
      </p>

      <section aria-labelledby="h-in" style={{ marginTop: 0 }}>
        <h2 id="h-in">Your chord</h2>
        <div className="roots" role="group" aria-label="Root note">
          {SH.map((s, i) => (
            <button
              key={s}
              type="button"
              className="pick"
              aria-pressed={i === root}
              onClick={() => handleRoot(i)}
            >
              {s === FL[i] ? (
                <b>{s}</b>
              ) : (
                <>
                  {s}
                  <small>{FL[i]}</small>
                </>
              )}
            </button>
          ))}
        </div>
        <div className="chord-groups" role="group" aria-label="Chord type">
          {CHORD_GROUPS.map((group) => (
            <div key={group.label} className="chord-group">
              <div className="group-label">{group.label}</div>
              <div className="group-pills">
                {group.items.map((item) => (
                  <button
                    key={item.id || 'major'}
                    type="button"
                    className="pick type-pick"
                    aria-pressed={chordType === item.id}
                    onClick={() => handleChordType(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="diagram-toolbar">
          <div className="mode-toggle" role="group" aria-label="Diagram labels">
            {DISPLAY_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                className="mode-btn"
                aria-pressed={displayMode === m.id}
                onClick={() => setDisplayMode(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
          <div className="dot-legend" aria-hidden="true">
            <span className="legend-item">
              <span className="legend-swatch root" />
              Root
            </span>
            <span className="legend-item">
              <span className="legend-swatch" />
              Chord tone
            </span>
          </div>
        </div>

        <div className="selected-showcase">
          <div className="selected-preview">
            <div className="chord me">
              <div className="cname">{selectedName}</div>
              {selectedVoicings.length > 0 ? (
                <>
                  <div className="role">
                    Variation {selectedShapeIdx + 1} of {selectedVoicings.length}
                  </div>
                  <FretboardDiagram
                    voicing={selectedVoicings[selectedShapeIdx]}
                    rootPc={root}
                    displayMode={displayMode}
                    noteNames={selectedDetails.noteNames}
                    degreeByOffset={selectedDetails.degreeByOffset}
                    ariaLabel={`${selectedName} chord diagram, variation ${selectedShapeIdx + 1}`}
                  />
                  <div className="acts">
                    <button
                      type="button"
                      onClick={() => strumChord(selectedVoicings[selectedShapeIdx])}
                    >
                      Play
                    </button>
                    {selectedVoicings.length > 1 && (
                      <button
                        type="button"
                        onClick={() => cycleShape(selectedName, selectedVoicings.length)}
                      >
                        Other shape
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div className="role">No diagram available for {selectedName}</div>
              )}
            </div>
          </div>

          <div className="chord-info-panel">
            <h3>{selectedName} — {selectedDetails.name}</h3>
            <dl className="chord-meta-list">
              <div>
                <dt>Symbols</dt>
                <dd>{selectedDetails.symbols}</dd>
              </div>
              <div>
                <dt>Steps</dt>
                <dd>{selectedDetails.steps.join(' – ')}</dd>
              </div>
              <div>
                <dt>Notes</dt>
                <dd>{selectedDetails.notes.join(' · ')}</dd>
              </div>
            </dl>

            {selectedVoicings.length > 1 && (
              <div className="variation-picker" role="group" aria-label="Chord variations">
                <div className="group-label">Variations</div>
                <div className="variation-buttons">
                  {selectedVoicings.map((_, idx) => (
                    <button
                      key={`vb-${idx}`}
                      type="button"
                      className="var-btn"
                      aria-pressed={idx === selectedShapeIdx}
                      onClick={() => {
                        selectShape(selectedName, idx);
                        strumChord(selectedVoicings[idx]);
                      }}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {selectedVoicings.length > 1 && (
          <div className="variation-strip" aria-label={`All variations of ${selectedName}`}>
            {selectedVoicings.map((v, idx) => (
              <button
                key={`vs-${idx}`}
                type="button"
                className={`variation-card${idx === selectedShapeIdx ? ' active' : ''}`}
                aria-pressed={idx === selectedShapeIdx}
                onClick={() => {
                  selectShape(selectedName, idx);
                  strumChord(v);
                }}
              >
                <span className="variation-label">Variation {idx + 1}</span>
                <FretboardDiagram
                  voicing={v}
                  rootPc={root}
                  displayMode={displayMode}
                  noteNames={selectedDetails.noteNames}
                  degreeByOffset={selectedDetails.degreeByOffset}
                  ariaLabel={`${selectedName} variation ${idx + 1}`}
                />
              </button>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="h-triads">
        <h2 id="h-triads">Triads</h2>
        {triad ? (
          <>
            <p className="sub">
              {triadName === selectedName
                ? `${selectedName} as small three-note shapes.`
                : `${selectedName} is built on ${triadName}. Play these small shapes in its place, or over it.`}{' '}
              Each inversion puts a different note at the bottom.
            </p>
            <div className="triad-controls">
              <StringSetPicker value={stringSet} onChange={setStringSet} />
            </div>
            <div className="grid">
              {triadVoicings.map((v) => (
                <div key={v.label} className="chord">
                  <div className="cname">{triadName}</div>
                  <div className="role">{v.label}</div>
                  <FretboardDiagram
                    voicing={v}
                    rootPc={root}
                    displayMode={displayMode}
                    noteNames={selectedDetails.noteNames}
                    degreeByOffset={selectedDetails.degreeByOffset}
                    ariaLabel={`${triadName} triad, ${v.label}`}
                  />
                  <div className="acts">
                    <button type="button" onClick={() => strumChord(v)}>
                      Play
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className="sub">{selectedName} has no 3rd, so it isn’t built on a triad.</p>
        )}
      </section>

      <section aria-labelledby="h-keys">
        <h2 id="h-keys">Keys that use this chord</h2>
        <p className="sub">
          {you.name} fits in {keys.length} keys. Pick the one that matches the song you’re playing.
        </p>
        <div className="keys">
          {keys.map((k, i) => (
            <button
              key={k.label}
              type="button"
              className="key"
              aria-pressed={i === safeKeyIdx}
              onClick={() => setKeyIdx(i)}
            >
              {k.label} <span>({k.deg[k.d].rn})</span>
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="h-chords">
        <h2 id="h-chords">Chords in {K.label}</h2>
        <p className="sub">Tap Play to hear a strum. Use Other shape to see a different fingering.</p>
        <div className="triad-controls">
          <div className="mode-toggle" role="group" aria-label="Shapes in this key">
            <button
              type="button"
              className="mode-btn"
              aria-pressed={!keyAsTriads}
              onClick={() => setKeyAsTriads(false)}
            >
              Full chords
            </button>
            <button
              type="button"
              className="mode-btn"
              aria-pressed={keyAsTriads}
              onClick={() => setKeyAsTriads(true)}
            >
              Triads
            </button>
          </div>
          {keyAsTriads && <StringSetPicker value={stringSet} onChange={setStringSet} />}
        </div>
        <div className="grid">
          {K.deg.map((c, i) => {
            // Lowest shape first, so the key's triads sit close together on the neck
            const vs = keyAsTriads
              ? getTriadVoicings(c.pc, c.q, stringSet).sort(
                  (a, b) => Math.max(...a.frets) - Math.max(...b.frets)
                )
              : dbVoicings(c.pc, c.q);
            const shapeId = keyAsTriads ? `triad-${c.name}` : c.name;
            const details = getChordDetails(c.pc, c.q);
            const n = (vIdx[shapeId] || 0) % vs.length;
            return (
              <div key={c.name} className={`chord${i === K.d ? ' me' : ''}`}>
                <div className="cname">{c.name}</div>
                <div className="role">
                  {i === K.d ? 'your chord, ' : ''}
                  {c.rn}
                  {keyAsTriads && `, ${vs[n].label}`}
                </div>
                <FretboardDiagram
                  voicing={vs[n]}
                  rootPc={c.pc}
                  displayMode={displayMode}
                  noteNames={details.noteNames}
                  degreeByOffset={details.degreeByOffset}
                  ariaLabel={`${c.name} chord diagram, variation ${n + 1}`}
                />
                <div className="acts">
                  <button type="button" onClick={() => strumChord(vs[n])}>
                    Play
                  </button>
                  {vs.length > 1 && (
                    <button type="button" onClick={() => cycleShape(shapeId, vs.length)}>
                      Other shape
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="h-gen">
        <h2 id="h-gen">Generate chords that play well together</h2>
        <p className="sub">
          Generate chords that work well with your selected chord above.
        </p>

        <form className="gen-form" onSubmit={handleGenerate}>
          <label className="gen-field gen-count">
            <span>How many</span>
            <input
              type="number"
              min="1"
              max="20"
              value={genCount}
              onChange={(e) => setGenCount(e.target.value)}
            />
          </label>
          <label className="gen-option">
            <input
              type="checkbox"
              checked={includeTriads}
              onChange={(e) => setIncludeTriads(e.target.checked)}
            />
            Include matching triads
          </label>
          <button type="submit" className="gen-btn">
            Generate
          </button>
        </form>

        <div className="grid">
          {genResult.chords.map((c) => {
            const vs = dbVoicings(c.pc, c.typeId);
            const details = getChordDetails(c.pc, c.typeId);
            const shapeIdx = vs.length ? (vIdx[`gen-${c.name}`] || 0) % vs.length : 0;
            const shape = vs[shapeIdx];
            const cardTriad = includeTriads && getTriad(c.pc, c.typeId);
            const triadShapes = cardTriad ? getTriadVoicings(c.pc, c.typeId, stringSet) : [];
            const triadIdx = (vIdx[`gen-triad-${c.name}`] || 0) % 3;
            const triadShape = triadShapes[triadIdx];
            return (
              <div key={`gen-${c.name}`} className="chord">
                <div className="cname">{c.name}</div>
                <div className="role">{c.role}</div>
                {shape && (
                  <FretboardDiagram
                    voicing={shape}
                    rootPc={c.pc}
                    displayMode={displayMode}
                    noteNames={details.noteNames}
                    degreeByOffset={details.degreeByOffset}
                    ariaLabel={`${c.name} chord diagram, variation ${shapeIdx + 1}`}
                  />
                )}
                <div className="acts">
                  {shape && (
                    <button type="button" onClick={() => strumChord(shape)}>
                      Play
                    </button>
                  )}
                  {vs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => cycleShape(`gen-${c.name}`, vs.length)}
                    >
                      Other shape
                    </button>
                  )}
                </div>
                {triadShape && (
                  <div className="card-triad">
                    <div className="role">
                      {c.root}
                      {cardTriad.suffix} triad, {triadShape.label}
                    </div>
                    <FretboardDiagram
                      voicing={triadShape}
                      rootPc={c.pc}
                      displayMode={displayMode}
                      noteNames={details.noteNames}
                      degreeByOffset={details.degreeByOffset}
                      ariaLabel={`${c.root}${cardTriad.suffix} triad, ${triadShape.label}`}
                    />
                    <div className="acts">
                      <button type="button" onClick={() => strumChord(triadShape)}>
                        Play
                      </button>
                      <button
                        type="button"
                        onClick={() => cycleShape(`gen-triad-${c.name}`, triadShapes.length)}
                      >
                        Next inversion
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
