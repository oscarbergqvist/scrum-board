import { useState } from 'react';

export default function TeamMemberManager({ members, onCreate, onRemove, onClose }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      await onCreate({ name: name.trim(), email: email.trim() || null });
      setName('');
      setEmail('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Team members</h2>
          <button className="icon-button" onClick={onClose}>
            ×
          </button>
        </div>

        <ul className="member-list">
          {members.map((m) => (
            <li key={m.id}>
              <span className="dot" style={{ background: m.color }} />
              <div className="member-info">
                <div>{m.name}</div>
                {m.email && <div className="member-email">{m.email}</div>}
              </div>
              <button className="icon-button" title="Remove member" onClick={() => onRemove(m.id)}>
                ×
              </button>
            </li>
          ))}
          {members.length === 0 && <li className="empty">No team members yet.</li>}
        </ul>

        <form className="item-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Email (optional)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button type="submit" disabled={submitting || !name.trim()}>
            Add member
          </button>
        </form>
      </div>
    </div>
  );
}
