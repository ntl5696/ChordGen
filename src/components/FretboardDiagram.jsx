import { OPEN_STR, SH } from '../utils/musicTheory';

const STRING_LABELS = ['E', 'A', 'D', 'G', 'B', 'e'];

function getDotLabel({ fret, finger, pc, rootPc, displayMode, noteNames, degreeByOffset }) {
  if (displayMode === 'notes') {
    const names = noteNames || SH;
    return names[pc] || '';
  }
  if (displayMode === 'degrees' && rootPc !== undefined) {
    const offset = (pc - rootPc + 12) % 12;
    return degreeByOffset?.[offset] || (noteNames || SH)[pc] || '';
  }
  if (fret === 0) return '';
  return finger ? String(finger) : '';
}

function getLabelFontSize(text) {
  if (text.length >= 3) return 8.5;
  if (text.length === 2) return 10;
  return 11.5;
}

export default function FretboardDiagram({
  voicing,
  rootPc,
  displayMode = 'fingers',
  noteNames = SH,
  degreeByOffset,
  ariaLabel = 'Chord diagram',
}) {
  if (!voicing || !voicing.frets) return null;

  const frets = voicing.frets;
  const fingers = voicing.fingers || [];
  const used = frets.filter((x) => x > 0);
  const minF = used.length ? Math.min(...used) : 1;
  const maxF = used.length ? Math.max(...used) : 1;
  // Start at the lowest fretted note, or one fret below it when the shape spans only 1-2 frets
  const base = maxF - minF < 2 ? Math.max(1, minF - 1) : minF;
  const numFrets = Math.max(4, maxF - base + 1);

  const X = (i) => 42 + i * 24;
  const Y = (r) => 34 + r * 32;
  const width = 180;
  const height = Y(numFrets) + 26;

  // Normalize barres from either new `barres` array or legacy `bar`/`barFret` fields
  const barres =
    Array.isArray(voicing.barres) && voicing.barres.length > 0
      ? voicing.barres
      : voicing.bar !== null && voicing.bar !== undefined
        ? [{ fret: voicing.barFret ?? minF, from: voicing.bar, to: 5 }]
        : [];

  return (
    <svg
      className="fret-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={ariaLabel}
    >
      {/* Fretboard background */}
      <rect
        className="fret-board-bg"
        x={X(0)}
        y={Y(0)}
        width={X(5) - X(0)}
        height={Y(numFrets) - Y(0)}
      />

      {/* Fret numbers along the left side */}
      {Array.from({ length: numFrets }, (_, r) => (
        <text
          key={`fn-${r}`}
          className="fret-num"
          x="19"
          y={Y(r + 0.5)}
          dominantBaseline="central"
          textAnchor="middle"
        >
          {base + r}
        </text>
      ))}

      {/* Vertical strings (low E left to high e right) */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line
          key={`s-${i}`}
          className="fret-string"
          x1={X(i)}
          y1={Y(0)}
          x2={X(i)}
          y2={Y(numFrets)}
        />
      ))}

      {/* Horizontal fret lines */}
      {Array.from({ length: numFrets + 1 }, (_, r) => (
        <line
          key={`f-${r}`}
          className={r === 0 && base === 1 ? 'fret-nut' : 'fret-wire'}
          x1={X(0)}
          y1={Y(r)}
          x2={X(5)}
          y2={Y(r)}
        />
      ))}

      {/* Barres drawn behind finger circles (supports single, partial, and double barres) */}
      {barres.map((b, idx) => {
        if (b.fret < base || b.fret > base + numFrets - 1 || b.from >= b.to) return null;
        const cy = Y(b.fret - base + 0.5);
        return (
          <rect
            key={`bar-${idx}`}
            className="fret-barre"
            x={X(b.from)}
            y={cy - 10}
            width={X(b.to) - X(b.from)}
            height="20"
            rx="2"
          />
        );
      })}

      {/* Open/muted indicators and fretted dots */}
      {frets.map((fr, i) => {
        if (fr < 0) {
          return (
            <text
              key={`d-${i}`}
              className="fret-mute"
              x={X(i)}
              y="17"
              dominantBaseline="central"
              textAnchor="middle"
            >
              ×
            </text>
          );
        }

        const pc = (OPEN_STR[i] + fr) % 12;
        const isRoot = rootPc !== undefined && pc === rootPc;
        const cy = fr === 0 ? 16 : Y(fr - base + 0.5);
        const radius = fr === 0 ? 9.5 : 10;
        const label = getDotLabel({
          fret: fr,
          finger: fingers[i],
          pc,
          rootPc,
          displayMode,
          noteNames,
          degreeByOffset,
        });

        return (
          <g key={`d-${i}`}>
            <circle
              className={isRoot ? 'fret-dot root' : 'fret-dot'}
              cx={X(i)}
              cy={cy}
              r={radius}
            />
            {label && (
              <text
                className="fret-dot-label"
                x={X(i)}
                y={cy}
                fontSize={getLabelFontSize(label)}
                dominantBaseline="central"
                textAnchor="middle"
              >
                {label}
              </text>
            )}
          </g>
        );
      })}

      {/* String labels below the grid */}
      {STRING_LABELS.map((lbl, i) => (
        <text
          key={`lbl-${i}`}
          className="fret-str-label"
          x={X(i)}
          y={Y(numFrets) + 15}
          dominantBaseline="central"
          textAnchor="middle"
        >
          {lbl}
        </text>
      ))}
    </svg>
  );
}
