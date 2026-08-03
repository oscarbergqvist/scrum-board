import { useState } from 'react';
import TagPicker from './TagPicker.jsx';
import AssigneePicker from './AssigneePicker.jsx';

export default function BacklogItemForm({
  members,
  milestones,
  allTags,
  defaultAssigneeId,
  onCreate,
  getOrCreateTag,
}) {
  const [expanded, setExpanded] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignees, setAssignees] = useState(
    defaultAssigneeId ? [{ team_member_id: defaultAssigneeId, capacity_percent: null }] : []
  );
  const [milestoneId, setMilestoneId] = useState('');
  const [tagIds, setTagIds] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await onCreate({
        title: title.trim(),
        description: description.trim() || null,
        assignees,
        milestone_id: milestoneId ? Number(milestoneId) : null,
        tag_ids: tagIds,
      });
      setTitle('');
      setDescription('');
      setMilestoneId('');
      setTagIds([]);
    } finally {
      setSubmitting(false);
    }
  };

  if (!expanded) {
    return (
      <button type="button" className="add-item-toggle" onClick={() => setExpanded(true)}>
        + Add backlog item
      </button>
    );
  }

  return (
    <form className="item-form" onSubmit={handleSubmit}>
      <div className="item-form-header">
        <span>New backlog item</span>
        <button
          type="button"
          className="icon-button"
          title="Collapse"
          onClick={() => setExpanded(false)}
        >
          ×
        </button>
      </div>
      <input
        type="text"
        placeholder="New backlog item title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <textarea
        placeholder="Description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={2}
      />
      <TagPicker
        allTags={allTags}
        selectedTagIds={tagIds}
        onChange={setTagIds}
        getOrCreateTag={getOrCreateTag}
      />
      <AssigneePicker
        members={members}
        selectedAssignees={assignees}
        onChange={setAssignees}
        showCapacity={false}
      />
      <div className="item-form-row">
        <select value={milestoneId} onChange={(e) => setMilestoneId(e.target.value)}>
          <option value="">No milestone</option>
          {milestones.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
        <button type="submit" disabled={submitting || !title.trim()}>
          Add item
        </button>
      </div>
    </form>
  );
}
