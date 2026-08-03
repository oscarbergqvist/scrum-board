import BacklogItemCard from '../components/BacklogItemCard.jsx';

export default function ByAssigneeView({ items, members, milestones, allTags, onUpdate, onRemove, getOrCreateTag }) {
  const unassigned = items.filter((item) => item.assignees.length === 0);

  const renderItems = (groupItems) =>
    groupItems.map((item) => (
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
    ));

  return (
    <div className="board-view">
      {members.map((member) => {
        const groupItems = items.filter((item) =>
          item.assignees.some((a) => a.team_member_id === member.id)
        );
        if (groupItems.length === 0) return null;
        return (
          <div key={member.id} className="board-column">
            <h3>
              <span className="dot" style={{ background: member.color }} />
              {member.name}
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
