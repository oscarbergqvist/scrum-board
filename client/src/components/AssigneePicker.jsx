// Multi-assignee editor. Capacity inputs only render when `showCapacity` is
// true (the caller decides that based on item.status === 'in_progress') —
// capacity is meaningless outside of in-progress work.
export default function AssigneePicker({ members, selectedAssignees, onChange, showCapacity }) {
  const availableMembers = members.filter(
    (m) => !selectedAssignees.some((a) => a.team_member_id === m.id)
  );

  const updateCapacity = (teamMemberId, rawValue) => {
    const capacity = rawValue === '' ? null : Math.max(0, Math.min(100, Number(rawValue)));
    onChange(
      selectedAssignees.map((a) =>
        a.team_member_id === teamMemberId ? { ...a, capacity_percent: capacity } : a
      )
    );
  };

  const removeAssignee = (teamMemberId) => {
    onChange(selectedAssignees.filter((a) => a.team_member_id !== teamMemberId));
  };

  const addAssignee = (e) => {
    const teamMemberId = Number(e.target.value);
    if (!teamMemberId) return;
    onChange([...selectedAssignees, { team_member_id: teamMemberId, capacity_percent: null }]);
    e.target.value = '';
  };

  return (
    <div className="assignee-picker">
      {selectedAssignees.map((a) => {
        const member = members.find((m) => m.id === a.team_member_id);
        if (!member) return null;
        return (
          <div key={a.team_member_id} className="assignee-row">
            <span className="dot" style={{ background: member.color }} />
            <span className="assignee-name">{member.name}</span>
            {showCapacity && (
              <span className="capacity-field">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="5"
                  placeholder="%"
                  value={a.capacity_percent ?? ''}
                  onChange={(e) => updateCapacity(a.team_member_id, e.target.value)}
                />
                %
              </span>
            )}
            <button type="button" onClick={() => removeAssignee(a.team_member_id)}>
              ×
            </button>
          </div>
        );
      })}
      {availableMembers.length > 0 && (
        <select value="" onChange={addAssignee}>
          <option value="">+ Add assignee...</option>
          {availableMembers.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      )}
      {selectedAssignees.length === 0 && availableMembers.length === 0 && (
        <span className="empty">No team members yet.</span>
      )}
    </div>
  );
}
