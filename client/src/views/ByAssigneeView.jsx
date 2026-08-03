import BacklogItemCard from '../components/BacklogItemCard.jsx';
import { inProgressCapacityEntries, sumCapacity } from '../lib/capacity.js';

export default function ByAssigneeView({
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
  const unassigned = items.filter((item) => item.assignees.length === 0);

  const renderItems = (groupItems) =>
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
    ));

  return (
    <div className="board-view">
      {members.map((member) => {
        const groupItems = items.filter((item) =>
          item.assignees.some((a) => a.team_member_id === member.id)
        );
        if (groupItems.length === 0) return null;
        const capacityEntries = inProgressCapacityEntries(items, member.id);
        const capacityTotal = sumCapacity(capacityEntries);
        return (
          <div key={member.id} className="board-column">
            <h3>
              <span className="dot" style={{ background: member.color }} />
              {member.name}
              {capacityEntries.length > 0 && (
                <span className={`capacity-total ${capacityTotal > 100 ? 'over' : ''}`}>
                  {capacityTotal}%
                </span>
              )}
            </h3>
            {renderItems(groupItems)}
          </div>
        );
      })}
      {unassigned.length > 0 && (
        <div className="board-column">
          <h3>Unassigned</h3>
          {renderItems(unassigned)}
        </div>
      )}
    </div>
  );
}
