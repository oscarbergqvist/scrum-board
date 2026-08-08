// Ranked list of horizontal bars, one per category, each sized relative to
// the largest bucket. Reads better than a stacked bar when the whole isn't
// meaningful on its own — just how categories compare to each other.
export default function BarList({ segments, emptyMessage, valueSuffix = '' }) {
  if (segments.length === 0) {
    return <p className="empty">{emptyMessage}</p>;
  }

  const max = Math.max(...segments.map((s) => s.value));

  return (
    <ul className="bar-list">
      {segments.map((seg) => (
        <li key={seg.key}>
          <span className="bar-list-label">{seg.label}</span>
          <div className="bar-list-track">
            <div
              className="bar-list-fill"
              style={{ width: max === 0 ? 0 : `${(seg.value / max) * 100}%`, background: seg.color }}
            />
          </div>
          <span className="bar-list-value">
            {seg.value}
            {valueSuffix}
          </span>
        </li>
      ))}
    </ul>
  );
}
