import { useState } from 'react';

export default function TagManager({ tags, onCreate, onRemove, onClose }) {
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      await onCreate({ name: name.trim() });
      setName('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Tags</h2>
          <button className="icon-button" onClick={onClose}>
            ×
          </button>
        </div>

        <ul className="member-list">
          {tags.map((t) => (
            <li key={t.id}>
              <div className="member-info">{t.name}</div>
              <button className="icon-button" title="Remove tag" onClick={() => onRemove(t.id)}>
                ×
              </button>
            </li>
          ))}
          {tags.length === 0 && <li className="empty">No tags yet.</li>}
        </ul>

        <form className="item-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Tag name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <button type="submit" disabled={submitting || !name.trim()}>
            Add tag
          </button>
        </form>
      </div>
    </div>
  );
}
