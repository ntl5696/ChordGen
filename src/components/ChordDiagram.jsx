import { useEffect, useRef } from 'react';
import { SVGuitarChord } from 'svguitar';

export default function ChordDiagram({ position, title, isDark }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !position) return;

    el.innerHTML = '';

    const fingers = position.frets.map((fret, idx) => {
      const stringNum = 6 - idx;
      if (fret === -1) return [stringNum, 'x'];
      if (fret === 0) return [stringNum, 0];
      const finger = position.fingers?.[idx];
      return finger ? [stringNum, fret, String(finger)] : [stringNum, fret];
    });

    const barres = (position.barres || []).map((barreFret) => {
      const matchingStrings = position.frets
        .map((f, idx) => (f === barreFret ? 6 - idx : null))
        .filter(Boolean);
      const fromString = Math.max(...matchingStrings, 6);
      const toString = Math.min(...matchingStrings, 1);
      return {
        fromString,
        toString,
        fret: barreFret,
      };
    });

    const chart = new SVGuitarChord(el);
    chart
      .configure({
        strings: 6,
        frets: 4,
        position: position.baseFret || 1,
        tuning: ['E', 'A', 'D', 'G', 'B', 'e'],
        fingerSize: 0.65,
        titleFontSize: 16,
        color: isDark ? '#e2e8f0' : '#0f172a',
        backgroundColor: 'transparent',
        fingerColor: isDark ? '#38bdf8' : '#0284c7',
        fingerTextColor: isDark ? '#0f172a' : '#ffffff',
        barreChordRadius: 0.25,
      })
      .chord({
        fingers,
        barres,
        title: title || '',
      })
      .draw();
  }, [position, title, isDark]);

  return (
    <div className="chord-card">
      <div ref={containerRef} className="chord-svg" />
      <div className="chord-meta">
        {position.baseFret > 1 ? `Fret ${position.baseFret}` : 'Open'}
      </div>
    </div>
  );
}
