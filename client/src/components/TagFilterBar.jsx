export default function TagFilterBar({ allTags, activeTagIds, onChange }) {
  if (allTags.length === 0) return null;

  const toggle = (id) => {
    onChange(
      activeTagIds.includes(id) ? activeTagIds.filter((t) => t !== id) : [...activeTagIds, id]
    );
  };

  return (
    <div className="tag-filter-bar">
      <span className="tag-filter-label">Filter by tag:</span>
      {allTags.map((tag) => (
        <button
          key={tag.id}
          type="button"
          className={`tag-chip filter-chip ${activeTagIds.includes(tag.id) ? 'active' : ''}`}
          onClick={() => toggle(tag.id)}
        >
          {tag.name}
        </button>
      ))}
      {activeTagIds.length > 0 && (
        <button type="button" className="link-button" onClick={() => onChange([])}>
          Clear
        </button>
      )}
    </div>
  );
}
