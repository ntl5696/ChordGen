import { useEffect, useState } from 'react';
import FretboardDiagram from './components/FretboardDiagram';
import PracticeTab from './components/PracticeTab';
import ShapeFinder, { OPEN_STRINGS } from './components/ShapeFinder';
import StringSetPicker from './components/StringSetPicker';
import WriteTab from './components/WriteTab';
import {
  SH,
  FL,
  CHORD_GROUPS,
  getChordTypeMeta,
  getChordDetails,
  dbVoicings,
  keysFor,
} from './utils/musicTheory';
import { getTriad, getTriadVoicings } from './utils/triads';
import { strumChord } from './utils/audio';
import { useProgression } from './utils/progression';
import './App.css';

const DISPLAY_MODES = [
  { id: 'fingers', label: 'Fingers' },
  { id: 'notes', label: 'Notes' },
  { id: 'degrees', label: 'Degrees' },
];

const TABS = [
  { id: 'explore', label: 'Explore' },
  { id: 'write', label: 'Write' },
  { id: 'practice', label: 'Practice' },
];

// The open tab lives in the URL (#write), so reload and the back button work
function readTab() {
  const id = window.location.hash.slice(1);
  return TABS.some((t) => t.id === id) ? id : 'explore';
}

export default function App() {
  const [tab, setTab] = useState(readTab);
  const progression = useProgression();
  const [scrollToChord, setScrollToChord] = useState(false);
  const [notice, setNotice] = useState(null); // confirms a chord was added from Explore
  const [root, setRoot] = useState(7); // G
  const [chordType, setChordType] = useState(''); // '' = Major, 'm' = Minor, 'maj7', etc.
  const [keyIdx, setKeyIdx] = useState(0);
  const [vIdx, setVIdx] = useState({});
  const [displayMode, setDisplayMode] = useState('fingers');
  const [isDark, setIsDark] = useState(() => localStorage.getItem('chordgen-theme') === 'dark');
  const [stringSet, setStringSet] = useState(3); // G B e
  const [byShape, setByShape] = useState(false);
  const [foundFrets, setFoundFrets] = useState(OPEN_STRINGS);
  const [keyAsTriads, setKeyAsTriads] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    localStorage.setItem('chordgen-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    const onHash = () => setTab(readTab());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Explore has no Stop button, so don't leave the loop running there
  useEffect(() => {
    if (tab === 'explore') progression.stop();
  }, [tab]);

  useEffect(() => {
    if (!notice) return undefined;
    const timeout = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (!scrollToChord) return;
    document.querySelector('.main-chord')?.scrollIntoView({ block: 'center' });
    setScrollToChord(false);
  }, [scrollToChord]);

  const addFromExplore = (chord) => {
    progression.add([chord]);
    setNotice({ text: `${chord.name} added to your progression` });
  };

  const openTab = (id) => {
    setNotice(null);
    window.location.hash = id;
    window.scrollTo(0, 0);
  };

  const typeMeta = getChordTypeMeta(chordType);
  const selectedDetails = getChordDetails(root, chordType);
  const keys = keysFor(root, typeMeta.base);
  const safeKeyIdx = keyIdx >= keys.length ? 0 : keyIdx;
  const K = keys[safeKeyIdx];
  const you = K.deg[K.d];
  const selectedName = `${SH[root]}${chordType}`;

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

  // Show a chord named by the shape finder, on the player's own shape when we have it
  const openFound = ({ pc, typeId, variation = 0 }) => {
    setRoot(pc);
    setChordType(typeId);
    setKeyIdx(0);
    selectShape(`${SH[pc]}${typeId}`, variation);
    setByShape(false);
    setScrollToChord(true);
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
          {isDark ? 'Light' : 'Dark'}
        </button>
      </div>
      <p className="lede">
        Look up a chord, write a progression with it, then practice playing it.
      </p>

      <nav className="tabs" aria-label="Sections">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className="tab"
            aria-current={tab === t.id ? 'page' : undefined}
            onClick={() => openTab(t.id)}
          >
            {t.label}
            {t.id === 'write' && progression.steps.length > 0 && ` (${progression.steps.length})`}
          </button>
        ))}
      </nav>

      {tab === 'explore' && (
        <>
          <section aria-labelledby="h-in" style={{ marginTop: 0 }}>
            <h2 id="h-in">Your chord</h2>
            <div className="triad-controls">
              <div className="mode-toggle" role="group" aria-label="Find a chord">
                <button type="button" className="mode-btn" aria-pressed={!byShape} onClick={() => setByShape(false)}>
                  By name
                </button>
                <button type="button" className="mode-btn" aria-pressed={byShape} onClick={() => setByShape(true)}>
                  By shape
                </button>
              </div>
            </div>
            {byShape && <ShapeFinder frets={foundFrets} onFrets={setFoundFrets} onOpen={openFound} />}
          </section>

          {!byShape && (
            <>
              <section aria-label="Chord picker" className="picker">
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
                    <div className="chord me main-chord">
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
                          <p className="hint">Drag across the strings to strum</p>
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
                            <button
                              type="button"
                              onClick={() =>
                                addFromExplore({
                              pc: root,
                              typeId: chordType,
                              name: selectedName,
                              shape: selectedShapeIdx,
                            })
                              }
                            >
                              Add to progression
                            </button>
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
                          playable={false}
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
                <p className="sub">Drag across any diagram to strum it. Use Other shape to see a different fingering.</p>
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
                  <button
                    type="button"
                    className="plain-btn"
                    onClick={() => {
                      progression.setKey({ k: K.k, mode: K.mode });
                      openTab('write');
                    }}
                  >
                    Write in {K.label}
                  </button>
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
                          {!keyAsTriads && (
                            <button
                              type="button"
                              aria-label={`Add ${c.name} to progression`}
                              onClick={() => addFromExplore({ pc: c.pc, typeId: c.q, name: c.name, shape: n })}
                            >
                              Add
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}
        </>
      )}

      {tab === 'write' && (
        <WriteTab
          progression={progression}
          displayMode={displayMode}
          stringSet={stringSet}
          onStringSet={setStringSet}
          onPractice={() => openTab('practice')}
        />
      )}

      {tab === 'practice' && (
        <PracticeTab progression={progression} displayMode={displayMode} onWrite={() => openTab('write')} />
      )}

      <div className="notice" role="status">
        {notice && (
          <div className="notice-box">
            {notice.text}
            <button type="button" onClick={() => openTab('write')}>
              Open Write
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
