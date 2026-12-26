import { useState } from 'react';
import { SH, FL, OPEN_STR } from '../utils/musicTheory';
import { formatFrets, identifyShape, parseFrets } from '../utils/identify';
import { pluckString, strumChord } from '../utils/audio';

const STRINGS = ['Low E', 'A', 'D', 'G', 'B', 'High e'];
const ROWS = 5;
const LAST_START = 20;
export const OPEN_STRINGS = [0, 0, 0, 0, 0, 0];

const noteName = (pc) => (SH[pc] === FL[pc] ? SH[pc] : `${SH[pc]}/${FL[pc]}`);

export default function ShapeFinder({ frets, onFrets, onOpen }) {
  const [text, setText] = useState(null); // what's being typed, until it's a full shape
  const [start, setStart] = useState(() => viewFor(frets));

  const untouched = frets.every((f) => f === 0);
  const { notes, results } = identifyShape(frets);
  const [best, ...others] = results;

  const place = (string, fret) => {
    setText(null);
    onFrets(frets.map((f, i) => (i === string ? fret : f)));
    if (fret >= 0) pluckString(string, fret);
  };

  const type = (value) => {
    const parsed = parseFrets(value);
    setText(parsed ? null : value);
    if (!parsed) return;
    onFrets(parsed);
    setStart(viewFor(parsed));
  };

  return (
    <div className="finder">
      <div className="finder-board">
        <div className="finder-grid" role="group" aria-label="Your shape">
          <span />
          {frets.map((f, i) => (
            <button
              key={i}
              type="button"
              className={`finder-top${f < 0 ? ' muted' : ''}`}
              aria-label={`${STRINGS[i]} string: ${f < 0 ? 'muted' : f === 0 ? 'open' : `fret ${f}`}. ${
                f === 0 ? 'Mute it' : 'Make it open'
              }`}
              onClick={() => place(i, f === 0 ? -1 : 0)}
            >
              {f < 0 ? '×' : f === 0 ? '○' : ''}
            </button>
          ))}
          {Array.from({ length: ROWS }, (_, r) => start + r).map((fret) => (
            <FretRow key={fret} fret={fret} frets={frets} isNut={fret === 1} place={place} />
          ))}
        </div>
        <div className="finder-move">
          <button type="button" className="plain-btn" disabled={start === 1} onClick={() => setStart(start - 1)}>
            Lower frets
          </button>
          <button
            type="button"
            className="plain-btn"
            disabled={start === LAST_START}
            onClick={() => setStart(start + 1)}
          >
            Higher frets
          </button>
        </div>
      </div>

      <div className="finder-side">
        <p className="sub">
          Tap where your fingers go. Tap the symbol above a string to switch it between open (○) and muted (×).
        </p>
        <div className="finder-tools">
          <label className="gen-field">
            <span>Or type the frets, low E first</span>
            <input
              type="text"
              value={text ?? formatFrets(frets)}
              placeholder="x32010"
              autoComplete="off"
              spellCheck="false"
              onChange={(e) => type(e.target.value)}
              onBlur={() => setText(null)}
            />
          </label>
          <button type="button" className="plain-btn" onClick={() => strumChord({ frets })}>
            Play
          </button>
          <button
            type="button"
            className="plain-btn"
            disabled={untouched}
            onClick={() => {
              setText(null);
              setStart(1);
              onFrets(OPEN_STRINGS);
            }}
          >
            Clear
          </button>
        </div>

        <div className="finder-result" aria-live="polite">
          {untouched ? (
            <p className="empty">The chord’s name will show here.</p>
          ) : best ? (
            <>
              <div className="finder-name">
                {best.name}
                {best.alias && <small> or {best.alias}</small>}
              </div>
              <p className="sub">{describe(best)}</p>
              <p className="finder-notes">Notes: {notes.map((pc) => best.noteNames[pc]).join(' · ')}</p>
              <button type="button" className="main-btn" onClick={() => onOpen(best)}>
                {best.bass === best.pc ? `See ${best.name}` : `See ${SH[best.pc]}${best.typeId}`}
              </button>
              {others.length > 0 && (
                <>
                  <h3 className="group-label prog-label">Could also be called</h3>
                  <div className="keys">
                    {others.map((r) => (
                      <button key={r.name} type="button" className="key" title={describe(r)} onClick={() => onOpen(r)}>
                        {r.name}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <p className="empty">
              {notes.length < 2
                ? 'Add at least two different notes to name a chord.'
                : `These notes don’t form a chord ChordGen knows: ${notes.map(noteName).join(' · ')}. Check for a string that should be muted.`}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function FretRow({ fret, frets, isNut, place }) {
  return (
    <>
      <span className="finder-fret">{fret}</span>
      {frets.map((f, i) => (
        <button
          key={i}
          type="button"
          className={`finder-cell${isNut ? ' nut' : ''}`}
          aria-label={`${STRINGS[i]} string, fret ${fret}`}
          aria-pressed={f === fret}
          onClick={() => place(i, f === fret ? 0 : fret)}
        >
          <span className="finder-dot">{f === fret ? SH[(OPEN_STR[i] + fret) % 12] : ''}</span>
        </button>
      ))}
    </>
  );
}

// First fret to show so the whole shape is in view
function viewFor(frets) {
  const used = frets.filter((f) => f > 0);
  if (!used.length || Math.max(...used) <= ROWS) return 1;
  return Math.min(LAST_START, Math.min(...used));
}

function describe({ fullName, missing, bass, pc, noteNames }) {
  const parts = [fullName];
  if (missing.length) parts.push(`without the ${missing.map((s) => (s === '1' ? 'root' : s)).join(' and ')}`);
  if (bass !== pc) parts.push(`with ${noteNames[bass]} as the lowest note`);
  return parts.join(', ');
}
