import { useState } from 'react';
import TagPicker from './TagPicker.jsx';

export default function BacklogItemForm({
  members,
  milestones,
  allTags,
  defaultAssigneeId,
  onCreate,
  getOrCreateTag,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assigneeId, setAssigneeId] = useState(defaultAssigneeId ?? '');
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
        assignee_id: assigneeId ? Number(assigneeId) : null,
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

  return (
    <form className="item-form" onSubmit={handleSubmit}>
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
      <div className="item-form-row">
        <select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
          <option value="">Unassigned</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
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
