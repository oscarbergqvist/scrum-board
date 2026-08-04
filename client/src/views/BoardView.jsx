import BacklogItemCard, { STATUS_LABELS } from '../components/BacklogItemCard.jsx';
import { groupBy } from '../lib/groupBy.js';
import { inProgressCapacityEntries, sumCapacity } from '../lib/capacity.js';
import { formatDate } from '../lib/date.js';

const NONE_KEY = '__none__';

// Builds the column list for a given grouping mode. Each column is
// { key, label, dotColor?, sublabel?, capacityTotal?, items }.
function buildColumns(groupMode, items, members, milestones, allTags) {
  if (groupMode === 'status') {
    const groups = groupBy(items, (item) => item.status);
    return Object.entries(STATUS_LABELS).map(([status, label]) => ({
      key: status,
      label,
      items: groups.get(status) ?? [],
    }));
  }

  if (groupMode === 'assignee') {
    const columns = members
      .map((m) => {
        const capacityEntries = inProgressCapacityEntries(items, m.id);
        return {
          key: m.id,
          label: m.name,
          dotColor: m.color,
          capacityTotal: capacityEntries.length > 0 ? sumCapacity(capacityEntries) : null,
          items: items.filter((item) => item.assignees.some((a) => a.team_member_id === m.id)),
        };
      })
      .filter((c) => c.items.length > 0);
    const unassigned = items.filter((item) => item.assignees.length === 0);
    if (unassigned.length > 0) columns.push({ key: NONE_KEY, label: 'Unassigned', items: unassigned });
    return columns;
  }

  if (groupMode === 'milestone') {
    const sorted = [...milestones].sort((a, b) => a.delivery_date.localeCompare(b.delivery_date));
    const columns = sorted
      .map((m) => ({
        key: m.id,
        label: m.name,
        sublabel: formatDate(m.delivery_date),
        items: items.filter((item) => item.milestone_id === m.id),
      }))
      .filter((c) => c.items.length > 0);
    const unscheduled = items.filter((item) => item.milestone_id === null);
    if (unscheduled.length > 0) columns.push({ key: NONE_KEY, label: 'Unscheduled', items: unscheduled });
    return columns;
  }

  if (groupMode === 'tag') {
    const sortedTags = [...allTags].sort((a, b) => a.name.localeCompare(b.name));
    const columns = sortedTags
      .map((t) => ({
        key: t.id,
        label: t.name,
        items: items.filter((item) => item.tag_ids.includes(t.id)),
      }))
      .filter((c) => c.items.length > 0);
    const untagged = items.filter((item) => item.tag_ids.length === 0);
    if (untagged.length > 0) columns.push({ key: NONE_KEY, label: 'Untagged', items: untagged });
    return columns;
  }

  return [];
}

export default function BoardView({
  items,
  members,
  milestones,
  allTags,
  groupMode,
  expandedItemIds,
  onToggleCollapse,
  visibleFields,
  onUpdate,
  onRemove,
  getOrCreateTag,
}) {
  const renderCard = (item) => (
    <BacklogItemCard
      key={item.id}
      item={item}
      members={members}
      milestones={milestones}
      allTags={allTags}
      collapsed={!expandedItemIds.has(item.id)}
      onToggleCollapse={onToggleCollapse}
      visibleFields={visibleFields}
      onUpdate={onUpdate}
      onRemove={onRemove}
      getOrCreateTag={getOrCreateTag}
    />
  );

  if (groupMode === 'none') {
    return (
      <div className="list-view">
        {items.map(renderCard)}
        {items.length === 0 && <p className="empty">No backlog items yet.</p>}
      </div>
    );
  }

  const columns = buildColumns(groupMode, items, members, milestones, allTags);

  return (
    <div className="board-view">
      {columns.map((col) => (
        <div key={col.key} className="board-column">
          <h3>
            {col.dotColor && <span className="dot" style={{ background: col.dotColor }} />}
            {col.label}
            {col.sublabel && <span className="column-sublabel">{col.sublabel}</span>}
            {col.capacityTotal != null && (
              <span className={`capacity-total ${col.capacityTotal > 100 ? 'over' : ''}`}>
                {col.capacityTotal}%
              </span>
            )}
          </h3>
          {col.items.length === 0 ? (
            <p className="empty">No items yet.</p>
          ) : (
            col.items.map(renderCard)
          )}
        </div>
      ))}
      {columns.length === 0 && <p className="empty">Nothing to show.</p>}
    </div>
  );
}
