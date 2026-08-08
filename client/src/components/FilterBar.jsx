import { STATUS_LABELS } from './BacklogItemCard.jsx';

export const CATEGORY_LABELS = {
  status: 'Status',
  assignee: 'Assignee',
  milestone: 'Milestone',
  tag: 'Tag',
};

export const ALL_FILTER_CATEGORIES = Object.keys(CATEGORY_LABELS);

export function filterValueLabel(category, value, { members, milestones, allTags }) {
  switch (category) {
    case 'status':
      return STATUS_LABELS[value];
    case 'assignee':
      return value === 'none' ? 'Unassigned' : members.find((m) => m.id === value)?.name ?? 'Unknown';
    case 'milestone':
      return value === 'none' ? 'No milestone' : milestones.find((m) => m.id === value)?.name ?? 'Unknown';
    case 'tag':
      return allTags.find((t) => t.id === value)?.name ?? 'Unknown';
    default:
      return String(value);
  }
}

// A single generic "+ Add filter..." select (grouped by category via native
// optgroups) plus removable chips for whatever's active — extending this to
// a new filterable field is just one more optgroup below. `categories`
// narrows which optgroups/chips are offered, for callers (like the widget
// builder) that force one category themselves and shouldn't let the user
// also pick it here.
export default function FilterBar({ members, milestones, allTags, filters, onChange, categories = ALL_FILTER_CATEGORIES }) {
  const ctx = { members, milestones, allTags };

  const activeChips = [];
  for (const category of categories) {
    for (const value of filters[category]) {
      activeChips.push({ category, value, label: filterValueLabel(category, value, ctx) });
    }
  }

  const isActive = (category, value) => filters[category].includes(value);

  const addFilter = (e) => {
    const raw = e.target.value;
    e.target.value = '';
    if (!raw) return;
    const [category, valueStr] = raw.split(':');
    const value = valueStr === 'none' ? 'none' : category === 'status' ? valueStr : Number(valueStr);
    if (isActive(category, value)) return;
    onChange({ ...filters, [category]: [...filters[category], value] });
  };

  const removeFilter = (category, value) => {
    onChange({ ...filters, [category]: filters[category].filter((v) => v !== value) });
  };

  const clearAll = () => onChange(Object.fromEntries(Object.keys(filters).map((k) => [k, []])));

  return (
    <div className="filter-bar">
      <select value="" onChange={addFilter}>
        <option value="">+ Add filter...</option>
        {categories.includes('status') && (
          <optgroup label="Status">
            {Object.entries(STATUS_LABELS)
              .filter(([id]) => !isActive('status', id))
              .map(([id, label]) => (
                <option key={`status:${id}`} value={`status:${id}`}>
                  {label}
                </option>
              ))}
          </optgroup>
        )}
        {categories.includes('assignee') && (
          <optgroup label="Assignee">
            {!isActive('assignee', 'none') && <option value="assignee:none">Unassigned</option>}
            {members
              .filter((m) => !isActive('assignee', m.id))
              .map((m) => (
                <option key={`assignee:${m.id}`} value={`assignee:${m.id}`}>
                  {m.name}
                </option>
              ))}
          </optgroup>
        )}
        {categories.includes('milestone') && (
          <optgroup label="Milestone">
            {!isActive('milestone', 'none') && <option value="milestone:none">No milestone</option>}
            {milestones
              .filter((m) => !isActive('milestone', m.id))
              .map((m) => (
                <option key={`milestone:${m.id}`} value={`milestone:${m.id}`}>
                  {m.name}
                </option>
              ))}
          </optgroup>
        )}
        {categories.includes('tag') && (
          <optgroup label="Tag">
            {allTags
              .filter((t) => !isActive('tag', t.id))
              .map((t) => (
                <option key={`tag:${t.id}`} value={`tag:${t.id}`}>
                  {t.name}
                </option>
              ))}
          </optgroup>
        )}
      </select>

      {activeChips.map(({ category, value, label }) => (
        <span key={`${category}:${value}`} className="filter-chip">
          <span className="filter-chip-category">{CATEGORY_LABELS[category]}:</span> {label}
          <button type="button" onClick={() => removeFilter(category, value)}>
            ×
          </button>
        </span>
      ))}

      {activeChips.length > 0 && (
        <button type="button" className="link-button" onClick={clearAll}>
          Clear filters
        </button>
      )}
    </div>
  );
}
