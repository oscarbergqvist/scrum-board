// Same layout as BarList, but each bar's width is the bucket's own
// done-percentage (0-100%, absolute) rather than sized relative to the
// largest bucket — this is a progress readout, not a comparison.
export default function ProgressBarList({ segments, emptyMessage }) {
  if (segments.length === 0) {
    return <p className="empty">{emptyMessage}</p>;
  }

  return (
    <ul className="bar-list">
      {segments.map((seg) => (
        <li key={seg.key}>
          <span className="bar-list-label">{seg.label}</span>
          <div className="bar-list-track">
            <div className="bar-list-fill" style={{ width: `${seg.pct}%`, background: seg.color }} />
          </div>
          <span className="bar-list-value">
            {seg.done}/{seg.total} ({seg.pct}%)
          </span>
        </li>
      ))}
    </ul>
  );
}
