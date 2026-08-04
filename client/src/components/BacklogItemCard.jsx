import { useEffect, useRef, useState } from 'react';
import TagPicker from './TagPicker.jsx';
import AssigneePicker from './AssigneePicker.jsx';
import { useAutosizeTextarea } from '../hooks/useAutosizeTextarea.js';
import { milestoneColorVar } from '../lib/milestoneColors.js';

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
  visibleFields,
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
  const showField = (key) => visibleFields.includes(key);

  // Local drafts so typing doesn't fire a request per keystroke or get
  // clobbered by the collection's periodic refetch — committed on blur, and
  // only resynced from the item while the field isn't focused.
  const [titleDraft, setTitleDraft] = useState(item.title);
  const [editingTitle, setEditingTitle] = useState(false);
  useEffect(() => {
    if (!editingTitle) setTitleDraft(item.title);
  }, [item.title, editingTitle]);

  const [descriptionDraft, setDescriptionDraft] = useState(item.description ?? '');
  const [editingDescription, setEditingDescription] = useState(false);
  useEffect(() => {
    if (!editingDescription) setDescriptionDraft(item.description ?? '');
  }, [item.description, editingDescription]);

  const titleRef = useRef(null);
  const descriptionRef = useRef(null);
  useAutosizeTextarea(titleRef, titleDraft, [collapsed]);
  useAutosizeTextarea(descriptionRef, descriptionDraft, [collapsed]);

  const commitTitle = () => {
    setEditingTitle(false);
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== item.title) {
      onUpdate(item.id, { title: trimmed });
    } else {
      setTitleDraft(item.title);
    }
  };

  const commitDescription = () => {
    setEditingDescription(false);
    const trimmed = descriptionDraft.trim();
    if (trimmed !== (item.description ?? '')) {
      onUpdate(item.id, { description: trimmed || null });
    }
  };

  return (
    <div className="card">
      {collapsed ? (
        // The whole row is the expand target — no dedicated toggle icon
        // eating into the title's width.
        <button
          type="button"
          className="card-header"
          onClick={() => onToggleCollapse(item.id)}
        >
          <h3>{item.title}</h3>
        </button>
      ) : (
        <div className="card-header">
          <textarea
            ref={titleRef}
            className="card-title-input"
            rows={1}
            value={titleDraft}
            onFocus={() => setEditingTitle(true)}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                e.currentTarget.blur();
              }
              if (e.key === 'Escape') {
                setTitleDraft(item.title);
                e.currentTarget.blur();
              }
            }}
          />
          <button
            type="button"
            className="icon-button collapse-toggle"
            title="Collapse"
            onClick={() => onToggleCollapse(item.id)}
          >
            ▾
          </button>
          <button className="icon-button" title="Delete item" onClick={() => onRemove(item.id)}>
            ×
          </button>
        </div>
      )}

      {collapsed ? (
        <div className="card-summary">
          {showField('description') && item.description && (
            <p className="card-summary-description">{item.description}</p>
          )}
          {showField('assignees') && assignedMembers.length > 0 && (
            <div className="summary-row">
              {assignedMembers.map(({ member, capacity_percent }) => (
                <span key={member.id} className="summary-chip">
                  <span className="dot" style={{ background: member.color }} />
                  {member.name}
                  {isInProgress && capacity_percent != null && ` (${capacity_percent}%)`}
                </span>
              ))}
            </div>
          )}
          {(showField('status') || (showField('milestone') && milestone)) && (
            <div className="summary-row">
              {showField('status') && (
                <span className={`status-badge status-${item.status}`}>{STATUS_LABELS[item.status]}</span>
              )}
              {showField('milestone') && milestone && (
                <span
                  className="milestone-chip"
                  style={{ '--milestone-color': `var(${milestoneColorVar(milestone.id, milestones)})` }}
                >
                  {milestone.name}
                </span>
              )}
            </div>
          )}
          {showField('tags') && tags.length > 0 && (
            <div className="summary-row">
              {tags.map((tag) => (
                <span key={tag.id} className="tag-chip">
                  {tag.name}
                </span>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          <textarea
            ref={descriptionRef}
            className="card-description-input"
            placeholder="Add a description..."
            value={descriptionDraft}
            rows={2}
            onFocus={() => setEditingDescription(true)}
            onChange={(e) => setDescriptionDraft(e.target.value)}
            onBlur={commitDescription}
          />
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
