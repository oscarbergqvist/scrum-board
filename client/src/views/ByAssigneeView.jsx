import BacklogItemCard from '../components/BacklogItemCard.jsx';
import { groupBy } from '../lib/groupBy.js';

const UNASSIGNED = 'unassigned';

export default function ByAssigneeView({ items, members, milestones, allTags, onUpdate, onRemove, getOrCreateTag }) {
  const groups = groupBy(items, (item) => item.assignee_id ?? UNASSIGNED);
  const groupOrder = [...members.map((m) => m.id), UNASSIGNED];

  return (
    <div className="board-view">
      {groupOrder.map((key) => {
        const groupItems = groups.get(key);
        if (!groupItems || groupItems.length === 0) return null;
        const member = members.find((m) => m.id === key);
        return (
          <div key={key} className="board-column">
            <h3>
              {member ? (
                <>
                  <span className="dot" style={{ background: member.color }} />
                  {member.name}
                </>
              ) : (
                'Unassigned'
              )}
            </h3>
            {groupItems.map((item) => (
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
          </div>
        );
      })}
    </div>
  );
}
