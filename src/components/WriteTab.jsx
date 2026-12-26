import { useState } from 'react';
import Beats from './Beats';
import ChordShape from './ChordShape';
import FretboardDiagram from './FretboardDiagram';
import PlayerControls from './PlayerControls';
import StringSetPicker from './StringSetPicker';
import { FL, PROGS, SH, dbVoicings, getChordDetails, keyInfo, suggestChords } from '../utils/musicTheory';
import { getTriad, getTriadVoicings } from '../utils/triads';
import { BEAT_OPTIONS } from '../utils/progression';
import { strumChord } from '../utils/audio';

export default function WriteTab({ progression, displayMode, stringSet, onStringSet, onPractice }) {
  const { steps, position, key, setKey, add, change, move, remove, clear, canUndoClear, undoClear } = progression;
  const K = keyInfo(key.k, key.mode);

  const [count, setCount] = useState(4);
  const [includeTriads, setIncludeTriads] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [shapes, setShapes] = useState({});
  const [drag, setDrag] = useState(null); // { from, over } while a chord is being dragged

  const cycle = (id, length) => setShapes((prev) => ({ ...prev, [id]: ((prev[id] || 0) + 1) % length }));

  const changeKey = (next) => {
    setKey(next);
    setSuggestions([]);
  };

  return (
    <>
      <section aria-labelledby="h-write">
        <h2 id="h-write">Your progression</h2>
        <p className="sub">Add chords, set how long each one lasts, then loop it. Drag a chord’s name to move it. It’s saved in this browser.</p>

        <PlayerControls progression={progression}>
          {steps.length > 0 && (
            <>
              <button type="button" className="plain-btn" onClick={onPractice}>
                Practice this
              </button>
              <button type="button" className="plain-btn" onClick={clear}>
                Clear
              </button>
            </>
          )}
          {canUndoClear && (
            <button type="button" className="plain-btn" onClick={undoClear}>
              Undo clear
            </button>
          )}
        </PlayerControls>

        {steps.length ? (
          <ol className="grid steps">
            {steps.map((s, i) => {
              const voicings = dbVoicings(s.pc, s.typeId);
              return (
                <li
                  key={s.id}
                  className={[
                    'chord',
                    position?.index === i && 'me',
                    drag?.from === i && 'dragging',
                    drag && drag.over === i && drag.from !== i && (drag.from < i ? 'drop-after' : 'drop-before'),
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onDragOver={(e) => {
                    if (!drag) return;
                    e.preventDefault();
                    if (drag.over !== i) setDrag({ ...drag, over: i });
                  }}
                  onDrop={(e) => {
                    if (!drag) return;
                    e.preventDefault();
                    if (drag.from !== i) move(drag.from, i - drag.from);
                    setDrag(null);
                  }}
                >
                  <div
                    className="cname grip"
                    draggable
                    title="Drag to reorder"
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = 'move';
                      e.dataTransfer.setData('text/plain', s.name);
                      e.dataTransfer.setDragImage(e.currentTarget.parentElement, 40, 24);
                      setDrag({ from: i, over: i });
                    }}
                    onDragEnd={() => setDrag(null)}
                  >
                    {s.name}
                  </div>
                  <label className="step-beats">
                    <select value={s.beats} onChange={(e) => change(s.id, { beats: Number(e.target.value) })}>
                      {BEAT_OPTIONS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                    {s.beats === 1 ? 'beat' : 'beats'}
                  </label>
                  <ChordShape
                    chord={s}
                    displayMode={displayMode}
                    ring={position?.index === i ? position : null}
                  />
                  <Beats count={s.beats} beat={position?.index === i ? position.beat : null} />
                  <div className="acts">
                    <button type="button" aria-label={`Move ${s.name} earlier`} disabled={i === 0} onClick={() => move(i, -1)}>
                      ←
                    </button>
                    {voicings.length > 1 && (
                      <button type="button" onClick={() => change(s.id, { shape: (s.shape + 1) % voicings.length })}>
                        Shape
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`Move ${s.name} later`}
                      disabled={i === steps.length - 1}
                      onClick={() => move(i, 1)}
                    >
                      →
                    </button>
                    <button type="button" aria-label={`Remove ${s.name}`} onClick={() => remove(s.id)}>
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="empty">No chords yet. Add some from the key below, or start from a well-known progression.</p>
        )}
      </section>

      <section aria-labelledby="h-palette">
        <h2 id="h-palette">Add chords from a key</h2>
        <div className="key-choice">
          <select
            aria-label="Key note"
            value={key.k}
            onChange={(e) => changeKey({ ...key, k: Number(e.target.value) })}
          >
            {SH.map((s, i) => (
              <option key={s} value={i}>
                {s === FL[i] ? s : `${s} / ${FL[i]}`}
              </option>
            ))}
          </select>
          <select
            aria-label="Major or minor"
            value={key.mode}
            onChange={(e) => changeKey({ ...key, mode: e.target.value })}
          >
            <option value="major">major</option>
            <option value="minor">minor</option>
          </select>
        </div>
        <div className="keys">
          {K.deg.map((c) => (
            <button
              key={c.rn}
              type="button"
              className="key"
              aria-label={`Add ${c.name}`}
              onClick={() => {
                add([{ ...c, typeId: c.q }]);
                if (!position) strumChord(dbVoicings(c.pc, c.q)[0]);
              }}
            >
              {c.name} <span>({c.rn})</span>
            </button>
          ))}
        </div>

        <h3 className="group-label prog-label">Well-known progressions</h3>
        <div className="keys">
          {PROGS[key.mode].map((p) => (
            <button
              key={p.name}
              type="button"
              className="key"
              onClick={() => add(p.degrees.map((d) => ({ ...K.deg[d], typeId: K.deg[d].q })))}
            >
              {p.name} <span>{p.degrees.map((d) => K.deg[d].rn).join(' – ')}</span>
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="h-suggest">
        <h2 id="h-suggest">Suggest chords</h2>
        <p className="sub">Stuck? Draw a few chords at random from {K.label}, including 7ths, sus4s and add9s.</p>

        <form
          className="gen-form"
          onSubmit={(e) => {
            e.preventDefault();
            setSuggestions(suggestChords(key.k, key.mode, count));
          }}
        >
          <label className="gen-field gen-count">
            <span>How many</span>
            <input type="number" min="1" max="20" value={count} onChange={(e) => setCount(e.target.value)} />
          </label>
          <label className="gen-option">
            <input type="checkbox" checked={includeTriads} onChange={(e) => setIncludeTriads(e.target.checked)} />
            Include matching triads
          </label>
          <button type="submit" className="main-btn">
            Suggest chords
          </button>
        </form>

        {includeTriads && suggestions.length > 0 && (
          <div className="triad-controls">
            <StringSetPicker value={stringSet} onChange={onStringSet} />
          </div>
        )}

        <div className="grid">
          {suggestions.map((c) => {
            const voicings = dbVoicings(c.pc, c.typeId);
            const shape = shapes[c.name] || 0;
            const triad = includeTriads && getTriad(c.pc, c.typeId);
            const triadShapes = triad ? getTriadVoicings(c.pc, c.typeId, stringSet) : [];
            const triadShape = triadShapes[shapes[`triad-${c.name}`] || 0];
            const details = getChordDetails(c.pc, c.typeId);
            return (
              <div key={c.name} className="chord">
                <div className="cname">{c.name}</div>
                <div className="role">{c.role}</div>
                <ChordShape chord={{ ...c, shape }} displayMode={displayMode} />
                <div className="acts">
                  <button type="button" onClick={() => add([{ ...c, shape }])}>
                    Add
                  </button>
                  <button type="button" onClick={() => strumChord(voicings[shape])}>
                    Play
                  </button>
                  {voicings.length > 1 && (
                    <button type="button" onClick={() => cycle(c.name, voicings.length)}>
                      Other shape
                    </button>
                  )}
                </div>
                {triadShape && (
                  <div className="card-triad">
                    <div className="role">
                      {c.root}
                      {triad.suffix} triad, {triadShape.label}
                    </div>
                    <FretboardDiagram
                      voicing={triadShape}
                      rootPc={c.pc}
                      displayMode={displayMode}
                      noteNames={details.noteNames}
                      degreeByOffset={details.degreeByOffset}
                      ariaLabel={`${c.root}${triad.suffix} triad, ${triadShape.label}`}
                    />
                    <div className="acts">
                      <button type="button" onClick={() => strumChord(triadShape)}>
                        Play
                      </button>
                      <button type="button" onClick={() => cycle(`triad-${c.name}`, triadShapes.length)}>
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
    </>
  );
}
