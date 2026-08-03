// Categorical distribution of in-progress capacity across items: a single
// stacked bar (part-to-whole) plus a legend, so the team total and the
// per-item breakdown read as one figure instead of two separate blocks.
// Colors are the validated categorical palette (--series-1..8, index order);
// past 8 items the tail folds into a neutral "Other" segment rather than
// generating a 9th hue.
const MAX_SLOTS = 8;

export default function CapacityDistributionBar({ items }) {
  const perItem = items.map((item) => ({
    item,
    total: item.assignees.reduce((sum, a) => sum + (a.capacity_percent ?? 0), 0),
  }));
  const grandTotal = perItem.reduce((sum, i) => sum + i.total, 0);
  const sorted = [...perItem].sort((a, b) => b.total - a.total);

  const visible = sorted.slice(0, MAX_SLOTS).map((v, idx) => ({
    key: v.item.id,
    label: v.item.title,
    total: v.total,
    colorVar: `--series-${idx + 1}`,
  }));
  const overflow = sorted.slice(MAX_SLOTS);
  const segments =
    overflow.length > 0
      ? [
          ...visible,
          {
            key: 'other',
            label: `Other (${overflow.length} item${overflow.length === 1 ? '' : 's'})`,
            total: overflow.reduce((sum, i) => sum + i.total, 0),
            colorVar: '--series-other',
          },
        ]
      : visible;

  return (
    <div className="capacity-distribution">
      <div className="capacity-summary">
        <span className="capacity-summary-total">{grandTotal}%</span>
        <span className="capacity-summary-label">
          total capacity allocated across {items.length} in-progress item
          {items.length === 1 ? '' : 's'}
        </span>
      </div>

      {grandTotal === 0 ? (
        <p className="empty">Set capacity on in-progress items to see the distribution.</p>
      ) : (
        <>
          <div className="distribution-bar">
            {segments.map((seg) => (
              <div
                key={seg.key}
                className="distribution-segment"
                style={{ width: `${(seg.total / grandTotal) * 100}%`, background: `var(${seg.colorVar})` }}
                title={`${seg.label}: ${seg.total}%`}
              />
            ))}
          </div>
          <ul className="distribution-legend">
            {segments.map((seg) => (
              <li key={seg.key}>
                <span className="legend-swatch" style={{ background: `var(${seg.colorVar})` }} />
                <span className="legend-label">{seg.label}</span>
                <span className="legend-value">{seg.total}%</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
