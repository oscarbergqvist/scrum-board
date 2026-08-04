const FIELD_OPTIONS = [
  { key: 'description', label: 'Description' },
  { key: 'assignees', label: 'Assignees' },
  { key: 'status', label: 'Status' },
  { key: 'milestone', label: 'Milestone' },
  { key: 'tags', label: 'Tags' },
];

// Controls which summary rows a collapsed BacklogItemCard shows. Purely a
// display preference — doesn't affect what's editable in expanded view.
export default function FieldVisibilityToggle({ visibleFields, onChange }) {
  const toggle = (key) => {
    onChange(
      visibleFields.includes(key)
        ? visibleFields.filter((k) => k !== key)
        : [...visibleFields, key]
    );
  };

  return (
    <div className="field-toggle-bar">
      <span className="field-toggle-label">Show:</span>
      {FIELD_OPTIONS.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          className={`field-toggle ${visibleFields.includes(key) ? 'active' : ''}`}
          onClick={() => toggle(key)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
