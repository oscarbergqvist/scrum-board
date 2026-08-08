import { milestoneColorVar } from './milestoneColors.js';
import { EMPTY_FILTERS, itemMatchesFilters } from './filters.js';
import { STATUS_LABELS } from '../components/BacklogItemCard.jsx';
import { CATEGORY_LABELS, filterValueLabel } from '../components/FilterBar.jsx';

export const DIMENSIONS = [
  { id: 'status', label: 'Status' },
  { id: 'milestone', label: 'Milestone' },
  { id: 'assignee', label: 'Assignee' },
  { id: 'tag', label: 'Tag' },
];

// Progress is itself derived from status (done vs not done), so grouping
// or filtering by status there would be either meaningless or trivially
// 0%/100% — these are the dimensions the progress chart type offers.
export const PROGRESS_DIMENSIONS = DIMENSIONS.filter((d) => d.id !== 'status');

// The stacked-bar-list chart type's two axis pickers also offer "None",
// which collapses that axis — grouping by None with a real stack
// dimension is a single stacked bar; stacking by None with a real group
// dimension is a plain ranked bar list. Both are just this chart type with
// one axis turned off, so there's no separate "stacked bar" or "bar list"
// chart type to pick.
export const GROUP_DIMENSIONS = [{ id: 'none', label: 'None' }, ...DIMENSIONS];

export const METRICS = [
  { id: 'count', label: 'Item count' },
  { id: 'allocation', label: 'Total allocation %' },
];

export const CHART_TYPES = [
  { id: 'stackedbarlist', label: 'Stacked bar list' },
  { id: 'donut', label: 'Donut' },
  { id: 'progress', label: 'Progress bar list' },
];

// How many grid columns a widget spans — the grid's column count itself
// varies with viewport width (see .widget-grid), so this is relative
// sizing ("give it more room") rather than a fixed pixel width.
export const WIDGET_SIZES = [
  { id: 'narrow', span: 1, label: 'S' },
  { id: 'medium', span: 2, label: 'M' },
  { id: 'wide', span: 3, label: 'L' },
];
export const DEFAULT_WIDGET_SPAN = WIDGET_SIZES[0].span;

// Status colors reuse the same series slots the rest of the app already
// associates with each status (see milestoneColors.js, which deliberately
// avoids these same slots for milestones so the two color languages don't
// collide).
const STATUS_COLORS = {
  backlog: 'var(--series-other)',
  todo: 'var(--series-1)',
  in_progress: 'var(--series-4)',
  done: 'var(--series-3)',
};
const NEUTRAL_COLOR = 'var(--series-other)';

export function widgetTitle({ dimension, metric }) {
  const dimensionLabel = DIMENSIONS.find((d) => d.id === dimension)?.label ?? dimension;
  if (!metric) return `Progress by ${dimensionLabel}`;
  const metricLabel = METRICS.find((m) => m.id === metric)?.label ?? metric;
  return `${metricLabel} by ${dimensionLabel}`;
}

// Title for the stacked-bar-list chart type, which pivots on two
// dimensions at once.
export function groupedWidgetTitle({ dimension, stackDimension, metric }) {
  const dimensionLabel = DIMENSIONS.find((d) => d.id === dimension)?.label ?? dimension;
  const stackLabel = DIMENSIONS.find((d) => d.id === stackDimension)?.label ?? stackDimension;
  const metricLabel = METRICS.find((m) => m.id === metric)?.label ?? metric;
  return `${metricLabel} by ${dimensionLabel}, stacked by ${stackLabel}`;
}

function describeFilters(filters, ctx) {
  return Object.keys(CATEGORY_LABELS)
    .filter((category) => filters[category]?.length > 0)
    .map(
      (category) =>
        `${CATEGORY_LABELS[category]}: ${filters[category].map((v) => filterValueLabel(category, v, ctx)).join(', ')}`
    );
}

// Renders a widget's applied filters plus its metric total as one compact
// line, e.g. "850% · Status: In Progress" or "24 items · Milestone: Beta
// Launch". Every widget shows this the same way regardless of chart type.
export function pivotSummary({ total, metric, filters = EMPTY_FILTERS, members, milestones, allTags }) {
  const totalText = metric === 'allocation' ? `${total}%` : `${total} item${total === 1 ? '' : 's'}`;
  const filterParts = describeFilters(filters, { members, milestones, allTags });
  return filterParts.length > 0 ? `${totalText} · ${filterParts.join(' · ')}` : totalText;
}

// Same shape as pivotSummary, but for the progress chart type's overall
// done-percentage figure instead of a summed metric.
export function progressSummary({ overallPct, overallTotal, filters = EMPTY_FILTERS, members, milestones, allTags }) {
  const totalText = `${overallPct}% done (${overallTotal} item${overallTotal === 1 ? '' : 's'})`;
  const filterParts = describeFilters(filters, { members, milestones, allTags });
  return filterParts.length > 0 ? `${totalText} · ${filterParts.join(' · ')}` : totalText;
}

function seriesColor(index) {
  return `var(--series-${(index % 8) + 1})`;
}

// The bucket(s) — [key, label, color] — an item belongs to for a given
// dimension. Shared by every pivot function below.
function bucketsForItem(item, dimension, members, milestones, allTags) {
  if (dimension === 'status') {
    return [[item.status, STATUS_LABELS[item.status], STATUS_COLORS[item.status]]];
  }
  if (dimension === 'milestone') {
    const milestone = milestones.find((m) => m.id === item.milestone_id);
    return [
      [
        milestone ? milestone.id : 'none',
        milestone ? milestone.name : 'No milestone',
        milestone ? `var(${milestoneColorVar(milestone.id, milestones)})` : NEUTRAL_COLOR,
      ],
    ];
  }
  if (dimension === 'assignee') {
    if (item.assignees.length === 0) return [['none', 'Unassigned', NEUTRAL_COLOR]];
    return item.assignees
      .map((a) => members.find((m) => m.id === a.team_member_id))
      .filter(Boolean)
      .map((member) => [member.id, member.name, member.color]);
  }
  if (dimension === 'tag') {
    if (item.tag_ids.length === 0) return [['none', 'No tag', NEUTRAL_COLOR]];
    return item.tag_ids
      .map((tagId) => allTags.find((t) => t.id === tagId))
      .filter(Boolean)
      .map((tag) => [tag.id, tag.name, null]);
  }
  return [];
}

// Aggregates items into named buckets along one dimension, summing one
// metric into each. `filters` scopes which items are considered first —
// the widget builder forces status=in-progress into it whenever the
// allocation metric is chosen, since allocation only ever exists on
// in-progress items. Assignee and tag are many-to-many, so an item with
// several assignees/tags contributes to each of their buckets, same as a
// normal pivot table would.
export function computePivot({ items, members, milestones, allTags, dimension, metric, filters = EMPTY_FILTERS }) {
  const sourceItems = items.filter((item) => itemMatchesFilters(item, filters));
  const buckets = new Map();

  const add = (key, label, color, amount) => {
    const existing = buckets.get(key);
    if (existing) {
      existing.value += amount;
    } else {
      buckets.set(key, { key, label, color, value: amount });
    }
  };

  for (const item of sourceItems) {
    const itemAllocation = item.assignees.reduce((sum, a) => sum + (a.capacity_percent ?? 0), 0);
    const amount = metric === 'allocation' ? itemAllocation : 1;

    if (dimension === 'assignee' && metric === 'allocation') {
      // Allocation is per-assignee (each has their own capacity_percent),
      // not a flat per-item amount, so this can't reuse bucketsForItem.
      for (const a of item.assignees) {
        const member = members.find((m) => m.id === a.team_member_id);
        if (member) add(member.id, member.name, member.color, a.capacity_percent ?? 0);
      }
    } else {
      for (const [key, label, color] of bucketsForItem(item, dimension, members, milestones, allTags)) {
        add(key, label, color, amount);
      }
    }
  }

  const segments = [...buckets.values()]
    .sort((a, b) => b.value - a.value)
    .map((bucket, idx) => ({ ...bucket, color: bucket.color ?? seriesColor(idx) }));
  const total = segments.reduce((sum, s) => sum + s.value, 0);

  return { segments, total };
}

// Same bucketing as computePivot, but each bucket tracks done-vs-total
// counts instead of a summed metric, for the progress chart type. Segments
// are sorted highest-percent-first.
export function computeProgress({ items, members, milestones, allTags, dimension, filters = EMPTY_FILTERS }) {
  const sourceItems = items.filter((item) => itemMatchesFilters(item, filters));
  const buckets = new Map();

  for (const item of sourceItems) {
    const isDone = item.status === 'done';
    for (const [key, label, color] of bucketsForItem(item, dimension, members, milestones, allTags)) {
      const existing = buckets.get(key);
      if (existing) {
        existing.total += 1;
        if (isDone) existing.done += 1;
      } else {
        buckets.set(key, { key, label, color, total: 1, done: isDone ? 1 : 0 });
      }
    }
  }

  const segments = [...buckets.values()]
    .map((bucket) => ({ ...bucket, pct: bucket.total === 0 ? 0 : Math.round((bucket.done / bucket.total) * 100) }))
    .sort((a, b) => b.pct - a.pct)
    .map((bucket, idx) => ({ ...bucket, color: bucket.color ?? seriesColor(idx) }));

  const overallTotal = sourceItems.length;
  const overallDone = sourceItems.filter((item) => item.status === 'done').length;
  const overallPct = overallTotal === 0 ? 0 : Math.round((overallDone / overallTotal) * 100);

  return { segments, overallPct, overallTotal };
}

// One item's contributions to a two-dimensional pivot: a list of
// [primaryKey, primaryLabel, primaryColor, stackKey, stackLabel,
// stackColor, amount] tuples. When either axis is "assignee" and the
// metric is allocation, each assignee's own capacity_percent is used
// (same rule as computePivot's assignee+allocation case) rather than the
// item's flat total, since allocation is inherently per-assignee, not
// per-item. Both axes can't be the same real dimension at once — the
// widget builder prevents picking it twice — but both can independently
// be "none".
function contributionsForItem(item, dimension, stackDimension, metric, members, milestones, allTags) {
  const itemAllocation = item.assignees.reduce((sum, a) => sum + (a.capacity_percent ?? 0), 0);

  // Stacking turned off: each row is its own single segment, colored and
  // labeled like the row itself — this is what makes a plain ranked bar
  // list a special case of the two-axis pivot.
  if (stackDimension === 'none') {
    if (metric === 'allocation' && dimension === 'assignee') {
      const out = [];
      for (const a of item.assignees) {
        const member = members.find((m) => m.id === a.team_member_id);
        if (!member) continue;
        out.push([member.id, member.name, member.color, member.id, member.name, member.color, a.capacity_percent ?? 0]);
      }
      return out;
    }
    const amount = metric === 'allocation' ? itemAllocation : 1;
    return bucketsForItem(item, dimension, members, milestones, allTags).map(([key, label, color]) => [
      key,
      label,
      color,
      key,
      label,
      color,
      amount,
    ]);
  }

  // Grouping turned off: every item lands in one universal row, segmented
  // by the real stack dimension — this is what makes a single stacked bar
  // a special case of the two-axis pivot.
  if (dimension === 'none') {
    if (metric === 'allocation' && stackDimension === 'assignee') {
      const out = [];
      for (const a of item.assignees) {
        const member = members.find((m) => m.id === a.team_member_id);
        if (!member) continue;
        out.push(['all', 'All items', null, member.id, member.name, member.color, a.capacity_percent ?? 0]);
      }
      return out;
    }
    const amount = metric === 'allocation' ? itemAllocation : 1;
    return bucketsForItem(item, stackDimension, members, milestones, allTags).map(([key, label, color]) => [
      'all',
      'All items',
      null,
      key,
      label,
      color,
      amount,
    ]);
  }

  // Both axes real: the general two-dimensional pivot.
  if (metric === 'allocation' && dimension === 'assignee') {
    const stackBuckets = bucketsForItem(item, stackDimension, members, milestones, allTags);
    const out = [];
    for (const a of item.assignees) {
      const member = members.find((m) => m.id === a.team_member_id);
      if (!member) continue;
      for (const [sKey, sLabel, sColor] of stackBuckets) {
        out.push([member.id, member.name, member.color, sKey, sLabel, sColor, a.capacity_percent ?? 0]);
      }
    }
    return out;
  }

  if (metric === 'allocation' && stackDimension === 'assignee') {
    const primaryBuckets = bucketsForItem(item, dimension, members, milestones, allTags);
    const out = [];
    for (const a of item.assignees) {
      const member = members.find((m) => m.id === a.team_member_id);
      if (!member) continue;
      for (const [pKey, pLabel, pColor] of primaryBuckets) {
        out.push([pKey, pLabel, pColor, member.id, member.name, member.color, a.capacity_percent ?? 0]);
      }
    }
    return out;
  }

  const amount = metric === 'allocation' ? itemAllocation : 1;
  const primaryBuckets = bucketsForItem(item, dimension, members, milestones, allTags);
  const stackBuckets = bucketsForItem(item, stackDimension, members, milestones, allTags);
  const out = [];
  for (const [pKey, pLabel, pColor] of primaryBuckets) {
    for (const [sKey, sLabel, sColor] of stackBuckets) {
      out.push([pKey, pLabel, pColor, sKey, sLabel, sColor, amount]);
    }
  }
  return out;
}

// Two-dimensional version of computePivot for the "stacked bar list" chart
// type: one row per `dimension` bucket, each row itself broken into
// `stackDimension` segments. The same stack key gets the same color in
// every row (ranked by its total across the whole widget), so the shared
// legend and each row's segment order both stay consistent.
export function computeGroupedPivot({
  items,
  members,
  milestones,
  allTags,
  dimension,
  stackDimension,
  metric,
  filters = EMPTY_FILTERS,
}) {
  const sourceItems = items.filter((item) => itemMatchesFilters(item, filters));
  const rows = new Map();

  for (const item of sourceItems) {
    for (const [pKey, pLabel, , sKey, sLabel, sColor, amount] of contributionsForItem(
      item,
      dimension,
      stackDimension,
      metric,
      members,
      milestones,
      allTags
    )) {
      let row = rows.get(pKey);
      if (!row) {
        row = { key: pKey, label: pLabel, segments: new Map() };
        rows.set(pKey, row);
      }
      const existing = row.segments.get(sKey);
      if (existing) {
        existing.value += amount;
      } else {
        row.segments.set(sKey, { key: sKey, label: sLabel, color: sColor, value: amount });
      }
    }
  }

  const stackTotals = new Map();
  for (const row of rows.values()) {
    for (const seg of row.segments.values()) {
      const existing = stackTotals.get(seg.key);
      if (existing) {
        existing.total += seg.value;
      } else {
        stackTotals.set(seg.key, { label: seg.label, color: seg.color, total: seg.value });
      }
    }
  }
  const stackOrder = [...stackTotals.entries()].sort((a, b) => b[1].total - a[1].total);
  const stackColor = new Map(stackOrder.map(([key, v], idx) => [key, v.color ?? seriesColor(idx)]));
  const stackIndex = new Map(stackOrder.map(([key], idx) => [key, idx]));

  const resultRows = [...rows.values()]
    .map((row) => {
      const segments = [...row.segments.values()]
        .map((seg) => ({ ...seg, color: stackColor.get(seg.key) }))
        .sort((a, b) => stackIndex.get(a.key) - stackIndex.get(b.key));
      const total = segments.reduce((sum, s) => sum + s.value, 0);
      return { key: row.key, label: row.label, segments, total };
    })
    .sort((a, b) => b.total - a.total);

  const legend = stackOrder.map(([key, v]) => ({ key, label: v.label, color: stackColor.get(key) }));

  return { rows: resultRows, legend };
}
