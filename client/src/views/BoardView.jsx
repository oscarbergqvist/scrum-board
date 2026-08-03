import BacklogItemCard, { STATUS_LABELS } from '../components/BacklogItemCard.jsx';
import { groupBy } from '../lib/groupBy.js';

export default function BoardView({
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
  const columns = groupBy(items, (item) => item.status);

  return (
    <div className="board-view">
      {Object.entries(STATUS_LABELS).map(([status, label]) => (
        <div key={status} className="board-column">
          <h3>{label}</h3>
          {(columns.get(status) ?? []).map((item) => (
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
          ))}
        </div>
      ))}
    </div>
  );
}
