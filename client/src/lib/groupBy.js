// Generic grouping used by every "grouped" view (board-by-status,
// by-assignee today; by-milestone, by-sprint, etc. later). New views should
// reuse this instead of writing bespoke grouping logic.
export function groupBy(items, keyFn) {
  const map = new Map();
  for (const item of items) {
    const key = keyFn(item);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  }
  return map;
}
