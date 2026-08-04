const SERIES_COUNT = 8;

// Stable color per milestone: an index into the shared categorical palette
// (--series-1..8, --series-other), ordered the same way the "group by
// milestone" board view sorts columns (by delivery date) so a milestone's
// color stays consistent everywhere it appears.
export function milestoneColorVar(milestoneId, allMilestones) {
  const sorted = [...allMilestones].sort((a, b) => a.delivery_date.localeCompare(b.delivery_date));
  const index = sorted.findIndex((m) => m.id === milestoneId);
  if (index === -1) return '--series-other';
  return `--series-${(index % SERIES_COUNT) + 1}`;
}
