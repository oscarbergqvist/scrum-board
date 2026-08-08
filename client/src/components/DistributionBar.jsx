// Single segmented part-to-whole bar plus a legend. Segments are
// pre-colored and pre-sorted by the caller (see lib/pivot.js) — the
// widget's total already appears in the card's summary line above this,
// so this component only lays out the bar itself.
export default function DistributionBar({ total, segments, emptyMessage, valueSuffix = '' }) {
  if (segments.length === 0) {
    return <p className="empty">{emptyMessage}</p>;
  }

  return (
    <>
      <div className="distribution-bar">
        {segments.map((seg) => (
          <div
            key={seg.key}
            className="distribution-segment"
            style={{ width: `${(seg.value / total) * 100}%`, background: seg.color }}
            title={`${seg.label}: ${seg.value}${valueSuffix}`}
          />
        ))}
      </div>
      <ul className="distribution-legend">
        {segments.map((seg) => (
          <li key={seg.key}>
            <span className="legend-swatch" style={{ background: seg.color }} />
            <span className="legend-label">{seg.label}</span>
            <span className="legend-value">
              {seg.value}
              {valueSuffix}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
