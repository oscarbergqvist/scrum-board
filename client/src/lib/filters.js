export const EMPTY_FILTERS = { status: [], assignee: [], milestone: [], tag: [] };

// Within a category, values are OR'd ("tag is bug OR urgent"); across
// categories, it's AND'd ("(bug OR urgent) AND assignee is Ava").
export function itemMatchesFilters(item, filters) {
  if (filters.status.length > 0 && !filters.status.includes(item.status)) {
    return false;
  }

  if (filters.milestone.length > 0) {
    const match = filters.milestone.some((v) =>
      v === 'none' ? item.milestone_id === null : item.milestone_id === v
    );
    if (!match) return false;
  }

  if (filters.assignee.length > 0) {
    const match = filters.assignee.some((v) =>
      v === 'none' ? item.assignees.length === 0 : item.assignees.some((a) => a.team_member_id === v)
    );
    if (!match) return false;
  }

  if (filters.tag.length > 0) {
    const match = filters.tag.some((v) => item.tag_ids.includes(v));
    if (!match) return false;
  }

  return true;
}
