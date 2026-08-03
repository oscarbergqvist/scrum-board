import BacklogItemCard from '../components/BacklogItemCard.jsx';
import { groupBy } from '../lib/groupBy.js';
import { formatDate } from '../lib/date.js';

const UNSCHEDULED = 'unscheduled';

export default function MilestoneView({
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
  const groups = groupBy(items, (item) => item.milestone_id ?? UNSCHEDULED);
  const sortedMilestones = [...milestones].sort((a, b) =>
    a.delivery_date.localeCompare(b.delivery_date)
  );
  const unscheduled = groups.get(UNSCHEDULED) ?? [];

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
    <div className="timeline-view">
      {sortedMilestones.map((m) => (
        <section key={m.id} className="timeline-section">
          <div className="timeline-heading">
            <h3>{m.name}</h3>
            <span className="timeline-date">{formatDate(m.delivery_date)}</span>
          </div>
          <div className="timeline-items">{renderItems(groups.get(m.id) ?? [])}</div>
        </section>
      ))}

      {sortedMilestones.length === 0 && (
        <p className="empty">No milestones yet — add one via "Milestones" in the header.</p>
      )}

      {unscheduled.length > 0 && (
        <section className="timeline-section">
          <div className="timeline-heading">
            <h3>Unscheduled</h3>
          </div>
          <div className="timeline-items">{renderItems(unscheduled)}</div>
        </section>
      )}
    </div>
  );
}
