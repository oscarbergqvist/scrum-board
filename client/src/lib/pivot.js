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

export const METRICS = [
  { id: 'count', label: 'Item count' },
  { id: 'allocation', label: 'Total allocation %' },
];

export const CHART_TYPES = [
  { id: 'bar', label: 'Stacked bar' },
  { id: 'barlist', label: 'Bar list' },
  { id: 'donut', label: 'Donut' },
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
  const metricLabel = METRICS.find((m) => m.id === metric)?.label ?? metric;
  return `${metricLabel} by ${dimensionLabel}`;
}

// Renders a widget's applied filters plus its metric total as one compact
// line, e.g. "850% · Status: In Progress" or "24 items · Milestone: Beta
// Launch". Every widget shows this the same way regardless of chart type.
export function pivotSummary({ total, metric, filters = EMPTY_FILTERS, members, milestones, allTags }) {
  const totalText = metric === 'allocation' ? `${total}%` : `${total} item${total === 1 ? '' : 's'}`;
  const ctx = { members, milestones, allTags };
  const filterParts = Object.keys(CATEGORY_LABELS)
    .filter((category) => filters[category]?.length > 0)
    .map(
      (category) =>
        `${CATEGORY_LABELS[category]}: ${filters[category].map((v) => filterValueLabel(category, v, ctx)).join(', ')}`
    );
  return filterParts.length > 0 ? `${totalText} · ${filterParts.join(' · ')}` : totalText;
}

function seriesColor(index) {
  return `var(--series-${(index % 8) + 1})`;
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

    if (dimension === 'status') {
      add(item.status, STATUS_LABELS[item.status], STATUS_COLORS[item.status], amount);
    } else if (dimension === 'milestone') {
      const milestone = milestones.find((m) => m.id === item.milestone_id);
      add(
        milestone ? milestone.id : 'none',
        milestone ? milestone.name : 'No milestone',
        milestone ? `var(${milestoneColorVar(milestone.id, milestones)})` : NEUTRAL_COLOR,
        amount
      );
    } else if (dimension === 'assignee') {
      if (item.assignees.length === 0) {
        if (metric === 'count') add('none', 'Unassigned', NEUTRAL_COLOR, 1);
      } else {
        for (const a of item.assignees) {
          const member = members.find((m) => m.id === a.team_member_id);
          if (!member) continue;
          add(member.id, member.name, member.color, metric === 'allocation' ? a.capacity_percent ?? 0 : 1);
        }
      }
    } else if (dimension === 'tag') {
      if (item.tag_ids.length === 0) {
        add('none', 'No tag', NEUTRAL_COLOR, amount);
      } else {
        for (const tagId of item.tag_ids) {
          const tag = allTags.find((t) => t.id === tagId);
          if (!tag) continue;
          add(tag.id, tag.name, null, amount);
        }
      }
    }
  }

  const segments = [...buckets.values()]
    .sort((a, b) => b.value - a.value)
    .map((bucket, idx) => ({ ...bucket, color: bucket.color ?? seriesColor(idx) }));
  const total = segments.reduce((sum, s) => sum + s.value, 0);

  return { segments, total };
}
