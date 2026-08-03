// Capacity only ever applies to in-progress items — this is the one place
// that rule is encoded, shared by every view that shows a capacity total.
export function inProgressCapacityEntries(items, memberId) {
  return items
    .filter((item) => item.status === 'in_progress')
    .map((item) => {
      const assignment = item.assignees.find((a) => a.team_member_id === memberId);
      return assignment ? { item, capacity: assignment.capacity_percent } : null;
    })
    .filter(Boolean);
}

export function sumCapacity(entries) {
  return entries.reduce((sum, e) => sum + (e.capacity ?? 0), 0);
}
