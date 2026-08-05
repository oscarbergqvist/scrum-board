import { useState } from 'react';
import { formatDate } from '../lib/date.js';
import { milestoneColorVar } from '../lib/milestoneColors.js';

export default function MilestoneManager({ milestones, onCreate, onRemove, onClose }) {
  const [name, setName] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !deliveryDate) return;
    setSubmitting(true);
    try {
      await onCreate({ name: name.trim(), delivery_date: deliveryDate });
      setName('');
      setDeliveryDate('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Milestones</h2>
          <button className="icon-button" onClick={onClose}>
            ×
          </button>
        </div>

        <ul className="member-list">
          {milestones.map((m) => (
            <li key={m.id}>
              <span
                className="dot"
                style={{ background: `var(${milestoneColorVar(m.id, milestones)})` }}
              />
              <div className="member-info">
                <div>{m.name}</div>
                <div className="member-email">{formatDate(m.delivery_date)}</div>
              </div>
              <button className="icon-button" title="Remove milestone" onClick={() => onRemove(m.id)}>
                ×
              </button>
            </li>
          ))}
          {milestones.length === 0 && <li className="empty">No milestones yet.</li>}
        </ul>

        <form className="item-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Milestone name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="date"
            value={deliveryDate}
            onChange={(e) => setDeliveryDate(e.target.value)}
            required
          />
          <button type="submit" disabled={submitting || !name.trim() || !deliveryDate}>
            Add milestone
          </button>
        </form>
      </div>
    </div>
  );
}
