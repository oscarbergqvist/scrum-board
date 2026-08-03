import BacklogItemCard from '../components/BacklogItemCard.jsx';

export default function ListView({ items, members, milestones, allTags, onUpdate, onRemove, getOrCreateTag }) {
  return (
    <div className="list-view">
      {items.map((item) => (
        <BacklogItemCard
          key={item.id}
          item={item}
          members={members}
          milestones={milestones}
          allTags={allTags}
          onUpdate={onUpdate}
          onRemove={onRemove}
          getOrCreateTag={getOrCreateTag}
        />
      ))}
      {items.length === 0 && <p className="empty">No backlog items yet.</p>}
    </div>
  );
}
