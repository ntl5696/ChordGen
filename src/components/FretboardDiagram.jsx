import { useEffect, useRef } from 'react';
import { onStrum, pluckString } from '../utils/audio';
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

const stringX = (i) => 42 + i * 24;
const WIDTH = 180;

function ringString(svg, string, delay = 0) {
  if (!svg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const swing = [0, 2.4, -2, 1.5, -1.1, 0.7, -0.4, 0].map((x) => ({ transform: `translateX(${x}px)` }));
  svg.querySelectorAll('.fret-string')[string]?.animate(swing, { duration: 520, delay });
  svg
    .querySelector(`[data-dot="${string}"]`)
    ?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }], {
      duration: 260,
      delay,
      easing: 'ease-out',
    });
}

export default function FretboardDiagram({
  voicing,
  rootPc,
  displayMode = 'fingers',
  noteNames = SH,
  degreeByOffset,
  ariaLabel = 'Chord diagram',
  playable = true, // strum by dragging across the strings
  ring = null, // pass a new value to show the whole chord sounding
}) {
  const svgRef = useRef(null);
  const lastString = useRef(null);
  const shapeKey = voicing?.frets?.join();

  useEffect(() => {
    if (!shapeKey) return undefined;
    return onStrum((strummed) => {
      if (strummed.frets.join() !== shapeKey) return;
      let n = 0;
      strummed.frets.forEach((fret, i) => {
        if (fret >= 0) ringString(svgRef.current, i, n++ * 50);
      });
    });
  }, [shapeKey]);

  useEffect(() => {
    if (!ring || !shapeKey) return;
    shapeKey.split(',').forEach((fret, i) => {
      if (Number(fret) >= 0) ringString(svgRef.current, i, i * 15);
    });
  }, [ring]);

  if (!voicing || !voicing.frets) return null;

  const pluck = (i) => {
    if (voicing.frets[i] < 0) return;
    pluckString(i, voicing.frets[i]);
    ringString(svgRef.current, i);
  };

  const pointerString = (e) => {
    const box = svgRef.current.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * WIDTH;
    return Math.max(0, Math.min(5, Math.round((x - stringX(0)) / 24)));
  };

  const strumHandlers = playable && {
    onPointerDown: (e) => {
      if (e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      lastString.current = pointerString(e);
      pluck(lastString.current);
    },
    onPointerMove: (e) => {
      if (lastString.current === null) return;
      const target = pointerString(e);
      // A fast drag can skip strings between two events, so sound each one crossed
      while (lastString.current !== target) {
        lastString.current += Math.sign(target - lastString.current);
        pluck(lastString.current);
      }
    },
    onPointerUp: () => { lastString.current = null; },
    onPointerCancel: () => { lastString.current = null; },
  };

  const frets = voicing.frets;
  const fingers = voicing.fingers || [];
  const used = frets.filter((x) => x > 0);
  const minF = used.length ? Math.min(...used) : 1;
  const maxF = used.length ? Math.max(...used) : 1;
  // Start at the lowest fretted note, or one fret below it when the shape spans only 1-2 frets
  const base = maxF - minF < 2 ? Math.max(1, minF - 1) : minF;
  const numFrets = Math.max(4, maxF - base + 1);

  const X = stringX;
  const Y = (r) => 34 + r * 32;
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
      ref={svgRef}
      className={playable ? 'fret-svg playable' : 'fret-svg'}
      {...strumHandlers}
      viewBox={`0 0 ${WIDTH} ${height}`}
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
          <g key={`d-${i}`} data-dot={i}>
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
