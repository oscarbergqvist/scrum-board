// Deliberately excludes series slots that read as the same hue as other UI
// elements: --series-1 (blue, same family as the accent used for tags and
// the To Do status), --series-4 (yellow/amber, same as the In Progress
// status), and --series-3/--series-6 (aqua/green, same family as the Done
// status). What's left is still 4 mutually distinct hues.
const MILESTONE_SERIES = ['--series-2', '--series-5', '--series-7', '--series-8'];

// Stable color per milestone: an index into the safe subset above, ordered
// the same way the "group by milestone" board view sorts columns (by
// delivery date) so a milestone's color stays consistent everywhere.
export function milestoneColorVar(milestoneId, allMilestones) {
  const sorted = [...allMilestones].sort((a, b) => a.delivery_date.localeCompare(b.delivery_date));
  const index = sorted.findIndex((m) => m.id === milestoneId);
  if (index === -1) return '--series-other';
  return MILESTONE_SERIES[index % MILESTONE_SERIES.length];
}
