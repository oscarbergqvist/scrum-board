import { useState } from 'react';
import { CHART_TYPES, DIMENSIONS, METRICS } from '../lib/pivot.js';
import { EMPTY_FILTERS } from '../lib/filters.js';
import FilterBar from './FilterBar.jsx';

// Status is excluded from the user-editable filters whenever the
// allocation metric is chosen — that combination always forces
// status=in-progress (allocation only ever exists on in-progress items),
// so letting the user also pick a status filter here would just be
// silently overridden.
const FILTER_CATEGORIES_BY_METRIC = {
  count: ['status', 'assignee', 'milestone', 'tag'],
  allocation: ['assignee', 'milestone', 'tag'],
};

export default function AddWidgetForm({ members, milestones, allTags, onAdd }) {
  const [expanded, setExpanded] = useState(false);
  const [chartType, setChartType] = useState(CHART_TYPES[0].id);
  const [dimension, setDimension] = useState(DIMENSIONS[0].id);
  const [metric, setMetric] = useState(METRICS[0].id);
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  const handleMetricChange = (value) => {
    setMetric(value);
    if (value === 'allocation') {
      setFilters((prev) => ({ ...prev, status: [] }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalFilters = metric === 'allocation' ? { ...filters, status: ['in_progress'] } : filters;
    onAdd({ chartType, dimension, metric, filters: finalFilters });
    setExpanded(false);
    setFilters(EMPTY_FILTERS);
  };

  if (!expanded) {
    return (
      <button type="button" className="add-item-toggle" onClick={() => setExpanded(true)}>
        + Add widget
      </button>
    );
  }

  return (
    <form className="item-form" onSubmit={handleSubmit}>
      <div className="item-form-header">
        <span>New widget</span>
        <button type="button" className="icon-button" title="Collapse" onClick={() => setExpanded(false)}>
          ×
        </button>
      </div>
      <div className="item-form-row">
        <select value={chartType} onChange={(e) => setChartType(e.target.value)}>
          {CHART_TYPES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <select value={dimension} onChange={(e) => setDimension(e.target.value)}>
          {DIMENSIONS.map((d) => (
            <option key={d.id} value={d.id}>
              Group by {d.label}
            </option>
          ))}
        </select>
        <select value={metric} onChange={(e) => handleMetricChange(e.target.value)}>
          {METRICS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      </div>
      <FilterBar
        members={members}
        milestones={milestones}
        allTags={allTags}
        filters={filters}
        onChange={setFilters}
        categories={FILTER_CATEGORIES_BY_METRIC[metric]}
      />
      {metric === 'allocation' && (
        <p className="widget-form-hint">"Status: In Progress" is applied automatically for this metric.</p>
      )}
      <div className="item-form-row">
        <button type="submit">Add widget</button>
      </div>
    </form>
  );
}
