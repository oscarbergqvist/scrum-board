import { useState } from 'react';
import { CHART_TYPES, DIMENSIONS, GROUP_DIMENSIONS, METRICS, PROGRESS_DIMENSIONS } from '../lib/pivot.js';
import { EMPTY_FILTERS } from '../lib/filters.js';
import FilterBar from './FilterBar.jsx';

// Status is excluded from the user-editable filters whenever the
// allocation metric is chosen — that combination always forces
// status=in-progress (allocation only ever exists on in-progress items),
// so letting the user also pick a status filter here would just be
// silently overridden. It's excluded for the progress chart type for a
// different reason: progress *is* derived from status (done vs not), so
// grouping or filtering by it there would be circular.
const FILTER_CATEGORIES_BY_METRIC = {
  count: ['status', 'assignee', 'milestone', 'tag'],
  allocation: ['assignee', 'milestone', 'tag'],
};
const PROGRESS_FILTER_CATEGORIES = ['assignee', 'milestone', 'tag'];

const otherDimension = (excluded) => DIMENSIONS.find((d) => d.id !== excluded).id;
const dimensionOptionLabel = (d, verb) => (d.id === 'none' ? `No ${verb === 'Group' ? 'grouping' : 'stacking'}` : `${verb} by ${d.label}`);

export default function AddWidgetForm({ members, milestones, allTags, onAdd }) {
  const [expanded, setExpanded] = useState(false);
  const [chartType, setChartType] = useState(CHART_TYPES[0].id);
  const [dimension, setDimension] = useState(DIMENSIONS[0].id);
  const [stackDimension, setStackDimension] = useState('none');
  const [metric, setMetric] = useState(METRICS[0].id);
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  const isProgress = chartType === 'progress';
  const isStacked = chartType === 'stackedbarlist';
  const dimensionOptions = isProgress
    ? PROGRESS_DIMENSIONS
    : isStacked
      ? GROUP_DIMENSIONS.filter((d) => d.id === 'none' || d.id !== stackDimension)
      : DIMENSIONS;
  const stackDimensionOptions = GROUP_DIMENSIONS.filter((d) => d.id === 'none' || d.id !== dimension);
  const filterCategories = isProgress ? PROGRESS_FILTER_CATEGORIES : FILTER_CATEGORIES_BY_METRIC[metric];

  const handleChartTypeChange = (value) => {
    setChartType(value);
    if (value === 'progress' && (dimension === 'status' || dimension === 'none')) {
      setDimension(PROGRESS_DIMENSIONS[0].id);
    }
    if (value === 'donut' && dimension === 'none') {
      setDimension(DIMENSIONS[0].id);
    }
    if (value === 'progress') {
      setFilters((prev) => ({ ...prev, status: [] }));
    }
    if (value === 'stackedbarlist' && dimension !== 'none' && stackDimension !== 'none' && stackDimension === dimension) {
      setStackDimension(otherDimension(dimension));
    }
  };

  const handleDimensionChange = (value) => {
    setDimension(value);
    if (value !== 'none' && value === stackDimension) setStackDimension(otherDimension(value));
  };

  const handleStackDimensionChange = (value) => {
    setStackDimension(value);
    if (value !== 'none' && value === dimension) setDimension(otherDimension(value));
  };

  const handleMetricChange = (value) => {
    setMetric(value);
    if (value === 'allocation') {
      setFilters((prev) => ({ ...prev, status: [] }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalFilters =
      !isProgress && metric === 'allocation' ? { ...filters, status: ['in_progress'] } : filters;
    const config = isProgress
      ? { chartType, dimension, filters: finalFilters }
      : isStacked
        ? { chartType, dimension, stackDimension, metric, filters: finalFilters }
        : { chartType, dimension, metric, filters: finalFilters };
    onAdd(config);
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
        <select value={chartType} onChange={(e) => handleChartTypeChange(e.target.value)}>
          {CHART_TYPES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <select value={dimension} onChange={(e) => handleDimensionChange(e.target.value)}>
          {dimensionOptions.map((d) => (
            <option key={d.id} value={d.id}>
              {dimensionOptionLabel(d, 'Group')}
            </option>
          ))}
        </select>
        {isStacked && (
          <select value={stackDimension} onChange={(e) => handleStackDimensionChange(e.target.value)}>
            {stackDimensionOptions.map((d) => (
              <option key={d.id} value={d.id}>
                {dimensionOptionLabel(d, 'Stack')}
              </option>
            ))}
          </select>
        )}
        {!isProgress && (
          <select value={metric} onChange={(e) => handleMetricChange(e.target.value)}>
            {METRICS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        )}
      </div>
      <FilterBar
        members={members}
        milestones={milestones}
        allTags={allTags}
        filters={filters}
        onChange={setFilters}
        categories={filterCategories}
      />
      {!isProgress && metric === 'allocation' && (
        <p className="widget-form-hint">"Status: In Progress" is applied automatically for this metric.</p>
      )}
      {isProgress && (
        <p className="widget-form-hint">
          Progress is based on Done status, so it can't also be grouped or filtered by status.
        </p>
      )}
      <div className="item-form-row">
        <button type="submit">Add widget</button>
      </div>
    </form>
  );
}
