import { useId, useState } from 'react';

// Reusable tag chip editor. `getOrCreateTag(name)` is expected to resolve an
// existing tag by name or create a new one (the API is idempotent on name),
// so this component doesn't need to know whether a tag already exists.
export default function TagPicker({ allTags, selectedTagIds, onChange, getOrCreateTag }) {
  const [inputValue, setInputValue] = useState('');
  const listId = useId();
  const selectedTags = allTags.filter((t) => selectedTagIds.includes(t.id));

  const addTagByName = async (rawName) => {
    const name = rawName.trim();
    if (!name) return;
    const existing = allTags.find((t) => t.name.toLowerCase() === name.toLowerCase());
    const tag = existing ?? (await getOrCreateTag(name));
    if (!selectedTagIds.includes(tag.id)) {
      onChange([...selectedTagIds, tag.id]);
    }
    setInputValue('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTagByName(inputValue);
    }
  };

  const removeTag = (id) => {
    onChange(selectedTagIds.filter((t) => t !== id));
  };

  return (
    <div className="tag-picker">
      {selectedTags.map((tag) => (
        <span key={tag.id} className="tag-chip">
          {tag.name}
          <button type="button" onClick={() => removeTag(tag.id)}>
            ×
          </button>
        </span>
      ))}
      <input
        className="tag-input"
        list={listId}
        value={inputValue}
        placeholder="Add tag..."
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => inputValue && addTagByName(inputValue)}
      />
      <datalist id={listId}>
        {allTags.map((t) => (
          <option key={t.id} value={t.name} />
        ))}
      </datalist>
    </div>
  );
}
