import CapacityDistributionBar from '../components/CapacityDistributionBar.jsx';
import { inProgressCapacityEntries, sumCapacity } from '../lib/capacity.js';

// Capacity only exists on in-progress items, so this view filters down to
// those. The distribution bar shows the team total and how it's spread
// across items together; "By team member" rolls each person's assigned
// percentages into a total, flagging anyone over 100%.
export default function DashboardView({ items, members }) {
  const inProgressItems = items.filter((item) => item.status === 'in_progress');

  if (inProgressItems.length === 0) {
    return <p className="empty">No in-progress items yet.</p>;
  }

  const memberAllocations = members
    .map((member) => {
      const entries = inProgressCapacityEntries(items, member.id);
      return { member, entries, total: sumCapacity(entries) };
    })
    .filter((a) => a.entries.length > 0);

  return (
    <div className="capacity-view">
      <CapacityDistributionBar items={inProgressItems} />

      <h2 className="view-section-heading">By team member</h2>
      {memberAllocations.length === 0 ? (
        <p className="empty">No one is assigned to in-progress items yet.</p>
      ) : (
        <div className="capacity-view-grid">
          {memberAllocations.map(({ member, entries, total }) => (
            <div key={member.id} className="capacity-card">
              <div className="capacity-card-header">
                <span className="dot" style={{ background: member.color }} />
                <h3>{member.name}</h3>
                <span className={`capacity-total ${total > 100 ? 'over' : ''}`}>{total}%</span>
              </div>
              <ul className="capacity-breakdown">
                {entries.map(({ item, capacity }) => (
                  <li key={item.id}>
                    <span>{item.title}</span>
                    <span className="capacity-value">
                      {capacity == null ? 'not set' : `${capacity}%`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
