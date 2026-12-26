// One dot per beat, filling as the beats sound. `beat` is null when this chord isn't playing.
export default function Beats({ count, beat }) {
  return (
    <div className="beats" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={`beat${beat !== null && i <= beat ? ' on' : ''}${i === beat ? ' now' : ''}`} />
      ))}
    </div>
  );
}
