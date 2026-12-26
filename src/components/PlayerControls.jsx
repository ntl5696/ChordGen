import { useEffect, useRef } from 'react';
import { MAX_TEMPO, MIN_TEMPO } from '../utils/progression';

export default function PlayerControls({ progression, countIn = false, children }) {
  const { position, play, stop, tempo, setTempo, click, setClick, steps } = progression;
  const taps = useRef([]);
  const toggle = () => (position ? stop() : play(countIn));
  const toggleRef = useRef(toggle);
  toggleRef.current = toggle;
  const canPlay = steps.length > 0;

  // Space plays and stops, unless it's already doing something for the focused control
  useEffect(() => {
    if (!canPlay) return undefined;
    const onKey = (e) => {
      if (e.code !== 'Space' || e.repeat || e.target.closest?.('button, input, select, a')) return;
      e.preventDefault();
      toggleRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [canPlay]);

  const tapTempo = () => {
    const now = performance.now();
    const last = taps.current[taps.current.length - 1];
    // A pause of two seconds starts a new count
    taps.current = now - last < 2000 ? [...taps.current, now].slice(-5) : [now];
    if (taps.current.length < 2) return;
    const beatLength = (now - taps.current[0]) / (taps.current.length - 1);
    setTempo(Math.min(MAX_TEMPO, Math.max(MIN_TEMPO, Math.round(60000 / beatLength))));
  };

  return (
    <div className="player">
      <button type="button" className="main-btn" disabled={!canPlay} title="Space" onClick={toggle}>
        {position ? 'Stop' : 'Play'}
      </button>
      <label className="player-tempo">
        <span>{tempo} bpm</span>
        <input
          type="range"
          aria-label="Tempo"
          min={MIN_TEMPO}
          max={MAX_TEMPO}
          value={tempo}
          onChange={(e) => setTempo(Number(e.target.value))}
        />
      </label>
      <button type="button" className="plain-btn" title="Tap in time to set the tempo" onClick={tapTempo}>
        Tap tempo
      </button>
      <label className="gen-option">
        <input type="checkbox" checked={click} onChange={(e) => setClick(e.target.checked)} />
        Metronome
      </label>
      {children}
    </div>
  );
}
