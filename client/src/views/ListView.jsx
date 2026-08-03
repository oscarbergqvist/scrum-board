import BacklogItemCard from '../components/BacklogItemCard.jsx';

export default function ListView({ items, members, onUpdate, onRemove }) {
  return (
    <div className="list-view">
      {items.map((item) => (
        <BacklogItemCard
          key={item.id}
          item={item}
          members={members}
          onUpdate={onUpdate}
          onRemove={onRemove}
        />
      ))}
      {items.length === 0 && <p className="empty">No backlog items yet.</p>}
    </div>
  );
}
