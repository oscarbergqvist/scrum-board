// Donut rendered with a single conic-gradient div and a CSS mask cut out
// of the center — no SVG or charting library needed for a shape this
// simple.
export default function DonutChart({ segments, total, emptyMessage, valueSuffix = '' }) {
  if (segments.length === 0 || total === 0) {
    return <p className="empty">{emptyMessage}</p>;
  }

  let cumulative = 0;
  const stops = segments
    .map((seg) => {
      const start = (cumulative / total) * 360;
      cumulative += seg.value;
      const end = (cumulative / total) * 360;
      return `${seg.color} ${start}deg ${end}deg`;
    })
    .join(', ');

  return (
    <div className="donut-chart">
      <div className="donut-ring" style={{ background: `conic-gradient(${stops})` }} />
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
    </div>
  );
}
