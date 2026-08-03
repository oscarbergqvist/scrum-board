import TagPicker from './TagPicker.jsx';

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
  onUpdate,
  onRemove,
  getOrCreateTag,
}) {
  const assignee = members.find((m) => m.id === item.assignee_id);

  return (
    <div className="card">
      <div className="card-header">
        <h3>{item.title}</h3>
        <button className="icon-button" title="Delete item" onClick={() => onRemove(item.id)}>
          ×
        </button>
      </div>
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
          value={item.assignee_id ?? ''}
          onChange={(e) =>
            onUpdate(item.id, { assignee_id: e.target.value ? Number(e.target.value) : null })
          }
        >
          <option value="">Unassigned</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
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
      {assignee && (
        <div className="assignee-tag">
          <span className="dot" style={{ background: assignee.color }} />
          {assignee.name}
        </div>
      )}
      <TagPicker
        allTags={allTags}
        selectedTagIds={item.tag_ids}
        onChange={(tag_ids) => onUpdate(item.id, { tag_ids })}
        getOrCreateTag={getOrCreateTag}
      />
    </div>
  );
}

export { STATUS_LABELS };
