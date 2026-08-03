// Capacity only exists on in-progress items, so this view filters down to
// those. "By item" shows how the team's capacity is spread across current
// work; "By team member" rolls each person's assigned percentages into a
// total, flagging anyone over 100%. The summary bar gives a single number
// for how much capacity is committed across the team right now.
export default function CapacityView({ items, members }) {
  const inProgressItems = items.filter((item) => item.status === 'in_progress');

  if (inProgressItems.length === 0) {
    return <p className="empty">No in-progress items yet.</p>;
  }

  const totalAllocated = inProgressItems.reduce(
    (sum, item) => sum + item.assignees.reduce((s, a) => s + (a.capacity_percent ?? 0), 0),
    0
  );

  const memberAllocations = members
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

  return (
    <div className="capacity-view">
      <div className="capacity-summary">
        <span className="capacity-summary-total">{totalAllocated}%</span>
        <span className="capacity-summary-label">
          total capacity allocated across {inProgressItems.length} in-progress item
          {inProgressItems.length === 1 ? '' : 's'}
        </span>
      </div>

      <h2 className="view-section-heading">By item</h2>
      <div className="capacity-view-grid">
        {inProgressItems.map((item) => {
          const total = item.assignees.reduce((sum, a) => sum + (a.capacity_percent ?? 0), 0);
          return (
            <div key={item.id} className="capacity-card">
              <div className="capacity-card-header">
                <h3>{item.title}</h3>
                <span className="capacity-total">{total}%</span>
              </div>
              {item.assignees.length === 0 ? (
                <p className="empty">No assignees yet.</p>
              ) : (
                <ul className="capacity-breakdown">
                  {item.assignees.map((a) => {
                    const member = members.find((m) => m.id === a.team_member_id);
                    return (
                      <li key={a.team_member_id}>
                        <span>{member ? member.name : 'Unknown'}</span>
                        <span className="capacity-value">
                          {a.capacity_percent == null ? 'not set' : `${a.capacity_percent}%`}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>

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
