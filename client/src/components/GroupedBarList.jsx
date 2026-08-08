// A bar list where each row's bar is itself a small stacked bar: row
// length compares categories against each other (like BarList, relative
// to the largest row total), while the segments inside each bar show that
// row's own composition (like the stacked bar chart type). A shared
// legend below explains what each segment color means, since it's the
// same mapping in every row.
export default function GroupedBarList({ rows, legend, emptyMessage, valueSuffix = '' }) {
  if (rows.length === 0) {
    return <p className="empty">{emptyMessage}</p>;
  }

  const max = Math.max(...rows.map((r) => r.total));

  return (
    <>
      <ul className="bar-list">
        {rows.map((row) => (
          <li key={row.key}>
            <span className="bar-list-label">{row.label}</span>
            <div className="bar-list-track">
              <div className="grouped-bar-fill" style={{ width: max === 0 ? 0 : `${(row.total / max) * 100}%` }}>
                {row.segments.map((seg) => (
                  <div
                    key={seg.key}
                    className="grouped-bar-segment"
                    style={{ width: `${(seg.value / row.total) * 100}%`, background: seg.color }}
                    title={`${seg.label}: ${seg.value}${valueSuffix}`}
                  />
                ))}
              </div>
            </div>
            <span className="bar-list-value">
              {row.total}
              {valueSuffix}
            </span>
          </li>
        ))}
      </ul>
      <ul className="distribution-legend">
        {legend.map((seg) => (
          <li key={seg.key}>
            <span className="legend-swatch" style={{ background: seg.color }} />
            <span className="legend-label">{seg.label}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
