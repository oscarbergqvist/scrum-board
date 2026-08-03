// Capacity only exists on in-progress items, so this view filters down to
// those and rolls each team member's assigned percentages into a total —
// flagging anyone over 100% across their in-progress work.
export default function CapacityView({ items, members }) {
  const inProgressItems = items.filter((item) => item.status === 'in_progress');
  const unassigned = inProgressItems.filter((item) => item.assignees.length === 0);

  const allocations = members
    .map((member) => {
      const entries = inProgressItems
        .map((item) => {
          const assignment = item.assignees.find((a) => a.team_member_id === member.id);
          return assignment ? { item, capacity: assignment.capacity_percent } : null;
        })
        .filter(Boolean);
      const total = entries.reduce((sum, e) => sum + (e.capacity ?? 0), 0);
      return { member, entries, total };
    })
    .filter((a) => a.entries.length > 0);

  if (allocations.length === 0 && unassigned.length === 0) {
    return <p className="empty">No in-progress items yet.</p>;
  }

  return (
    <div className="capacity-view">
      {allocations.map(({ member, entries, total }) => (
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

      {unassigned.length > 0 && (
        <div className="capacity-card">
          <div className="capacity-card-header">
            <h3>Unassigned in-progress items</h3>
          </div>
          <ul className="capacity-breakdown">
            {unassigned.map((item) => (
              <li key={item.id}>
                <span>{item.title}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
