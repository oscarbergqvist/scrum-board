import BacklogItemCard from '../components/BacklogItemCard.jsx';

export default function ByTagView({
  items,
  members,
  milestones,
  allTags,
  expandedItemIds,
  onToggleCollapse,
  onUpdate,
  onRemove,
  getOrCreateTag,
}) {
  const sortedTags = [...allTags].sort((a, b) => a.name.localeCompare(b.name));
  const untagged = items.filter((item) => item.tag_ids.length === 0);

  const renderItems = (groupItems) =>
    groupItems.length === 0 ? (
      <p className="empty">No items yet.</p>
    ) : (
      groupItems.map((item) => (
        <BacklogItemCard
          key={item.id}
          item={item}
          members={members}
          milestones={milestones}
          allTags={allTags}
          collapsed={!expandedItemIds.has(item.id)}
          onToggleCollapse={onToggleCollapse}
          onUpdate={onUpdate}
          onRemove={onRemove}
          getOrCreateTag={getOrCreateTag}
        />
      ))
    );

  return (
    <div className="board-view">
      {sortedTags.map((tag) => {
        const groupItems = items.filter((item) => item.tag_ids.includes(tag.id));
        if (groupItems.length === 0) return null;
        return (
          <div key={tag.id} className="board-column">
            <h3>{tag.name}</h3>
            {renderItems(groupItems)}
          </div>
        );
      })}
      {untagged.length > 0 && (
        <div className="board-column">
          <h3>Untagged</h3>
          {renderItems(untagged)}
        </div>
      )}
    </div>
  );
}
