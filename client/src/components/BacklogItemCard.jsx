import TagPicker from './TagPicker.jsx';
import AssigneePicker from './AssigneePicker.jsx';

const STATUS_LABELS = {
  backlog: 'Backlog',
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};

export default function BacklogItemCard({
  item,
  members,
  milestones,
  allTags,
  collapsed,
  onToggleCollapse,
  onUpdate,
  onRemove,
  getOrCreateTag,
}) {
  const isInProgress = item.status === 'in_progress';
  const milestone = milestones.find((m) => m.id === item.milestone_id);
  const assignedMembers = item.assignees
    .map((a) => ({ capacity_percent: a.capacity_percent, member: members.find((m) => m.id === a.team_member_id) }))
    .filter((a) => a.member);
  const tags = item.tag_ids.map((id) => allTags.find((t) => t.id === id)).filter(Boolean);

  return (
    <div className="card">
      <div className="card-header">
        <button
          type="button"
          className="icon-button collapse-toggle"
          onClick={() => onToggleCollapse(item.id)}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed ? '▸' : '▾'}
        </button>
        <h3>{item.title}</h3>
        {collapsed && (
          <span className={`status-badge status-${item.status}`}>{STATUS_LABELS[item.status]}</span>
        )}
        <button className="icon-button" title="Delete item" onClick={() => onRemove(item.id)}>
          ×
        </button>
      </div>

      {collapsed ? (
        <div className="card-summary">
          {assignedMembers.map(({ member, capacity_percent }) => (
            <span key={member.id} className="summary-chip">
              <span className="dot" style={{ background: member.color }} />
              {member.name}
              {isInProgress && capacity_percent != null && ` (${capacity_percent}%)`}
            </span>
          ))}
          {milestone && <span className="summary-chip">Milestone: {milestone.name}</span>}
          {tags.map((tag) => (
            <span key={tag.id} className="tag-chip">
              {tag.name}
            </span>
          ))}
        </div>
      ) : (
        <>
          {item.description && <p className="card-description">{item.description}</p>}
          <div className="card-controls">
            <select
              value={item.status}
              onChange={(e) => onUpdate(item.id, { status: e.target.value })}
            >
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <select
              value={item.milestone_id ?? ''}
              onChange={(e) =>
                onUpdate(item.id, { milestone_id: e.target.value ? Number(e.target.value) : null })
              }
            >
              <option value="">No milestone</option>
              {milestones.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <AssigneePicker
            members={members}
            selectedAssignees={item.assignees}
            onChange={(assignees) => onUpdate(item.id, { assignees })}
            showCapacity={isInProgress}
          />
          <TagPicker
            allTags={allTags}
            selectedTagIds={item.tag_ids}
            onChange={(tag_ids) => onUpdate(item.id, { tag_ids })}
            getOrCreateTag={getOrCreateTag}
          />
        </>
      )}
    </div>
  );
}

export { STATUS_LABELS };
