import { STRING_SETS } from '../utils/triads';

export default function StringSetPicker({ value, onChange }) {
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
