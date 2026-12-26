import { useState } from 'react';
import Beats from './Beats';
import ChordShape from './ChordShape';
import PlayerControls from './PlayerControls';

export default function PracticeTab({ progression, displayMode, onWrite }) {
  const { steps, position, play } = progression;
  const [start, setStart] = useState(0);

  if (!steps.length) {
    return (
      <section aria-labelledby="h-practice">
        <h2 id="h-practice">Play along</h2>
        <p className="sub">Write a progression first, then come back to practice changing between its chords.</p>
        <button type="button" className="main-btn" onClick={onWrite}>
          Write a progression
        </button>
      </section>
    );
  }

  const countingIn = position?.index === -1;
  const index = (position && !countingIn ? position.index : start) % steps.length;
  const current = steps[index];
  const next = steps[(index + 1) % steps.length];

  return (
    <section aria-labelledby="h-practice">
      <h2 id="h-practice">Play along</h2>
      <p className="sub">
        You get four clicks, then the progression loops. Start slow, and speed up once every change is clean.
        Tap a chord below to start from it.
      </p>
      <PlayerControls progression={{ ...progression, play: (countIn) => { setStart(0); play(countIn); } }} countIn />

      <div className="practice">
        <div className="chord me">
          <div className="role">{countingIn ? `Get ready: ${4 - position.beat}` : 'Now'}</div>
          <div className="cname">{current.name}</div>
          <ChordShape chord={current} displayMode={displayMode} ring={countingIn ? null : position} />
          <Beats count={countingIn ? 4 : current.beats} beat={position ? position.beat : null} />
        </div>
        {steps.length > 1 && (
          <div className="chord">
            <div className="role">Next</div>
            <div className="cname">{next.name}</div>
            <ChordShape chord={next} displayMode={displayMode} />
          </div>
        )}
      </div>

      <ol className="practice-order" aria-label="Chord order">
        {steps.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              aria-current={i === index ? 'step' : undefined}
              title={`Start from ${s.name}`}
              onClick={() => {
                setStart(i);
                play(true, i);
              }}
            >
              {s.name}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
