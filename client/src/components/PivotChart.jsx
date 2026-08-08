import {
  computeGroupedPivot,
  computePivot,
  computeProgress,
  groupedWidgetTitle,
  pivotSummary,
  progressSummary,
  widgetTitle,
} from '../lib/pivot.js';
import DistributionBar from './DistributionBar.jsx';
import BarList from './BarList.jsx';
import DonutChart from './DonutChart.jsx';
import ProgressBarList from './ProgressBarList.jsx';
import GroupedBarList from './GroupedBarList.jsx';

// Owns a widget's full card content — title, the compact "total + filters"
// summary line, and the chart body — so every chart type gets the same
// header treatment for free instead of each one building its own.
export default function PivotChart({ config, items, members, milestones, allTags }) {
  const { chartType, dimension, stackDimension, filters } = config;
  // Stacked-bar-list widgets saved before allocation support existed have
  // no metric field at all — default them to count, same as they behaved
  // before. (Progress widgets never have a metric field either, but that's
  // intentional there — widgetTitle relies on it being undefined.)
  const metric = chartType === 'stackedbarlist' ? (config.metric ?? 'count') : config.metric;

  if (chartType === 'progress') {
    const { segments, overallPct, overallTotal } = computeProgress({
      items,
      members,
      milestones,
      allTags,
      dimension,
      filters,
    });
    const summary = progressSummary({ overallPct, overallTotal, filters, members, milestones, allTags });

    return (
      <>
        <div className="widget-card-title">
          <h3>{widgetTitle(config)}</h3>
          <p className="widget-card-summary">{summary}</p>
        </div>
        <div className="widget-card-body">
          <ProgressBarList segments={segments} emptyMessage="No items match these filters." />
        </div>
      </>
    );
  }

  if (chartType === 'stackedbarlist') {
    const { rows, legend } = computeGroupedPivot({
      items,
      members,
      milestones,
      allTags,
      dimension,
      stackDimension,
      metric,
      filters,
    });
    const total = rows.reduce((sum, row) => sum + row.total, 0);
    const valueSuffix = metric === 'allocation' ? '%' : '';
    const emptyMessage =
      metric === 'allocation' ? 'No allocation to show for these filters.' : 'No items match these filters.';
    const summary = pivotSummary({ total, metric, filters, members, milestones, allTags });

    // Stacking off: each row already collapsed to one self-colored
    // segment (see contributionsForItem) — reuse BarList as-is, a plain
    // ranked list, and skip the now-redundant legend.
    if (stackDimension === 'none') {
      const segments = rows.map((row) => ({
        key: row.key,
        label: row.label,
        value: row.total,
        color: row.segments[0]?.color ?? 'var(--series-other)',
      }));
      return (
        <>
          <div className="widget-card-title">
            <h3>{widgetTitle({ dimension, metric })}</h3>
            <p className="widget-card-summary">{summary}</p>
          </div>
          <div className="widget-card-body">
            <BarList segments={segments} emptyMessage={emptyMessage} valueSuffix={valueSuffix} />
          </div>
        </>
      );
    }

    // Grouping off: every item already collapsed into the one row (see
    // contributionsForItem) — reuse DistributionBar as-is, a single
    // segmented bar with its own legend.
    if (dimension === 'none') {
      const row = rows[0] ?? { segments: [], total: 0 };
      return (
        <>
          <div className="widget-card-title">
            <h3>{widgetTitle({ dimension: stackDimension, metric })}</h3>
            <p className="widget-card-summary">{summary}</p>
          </div>
          <div className="widget-card-body">
            <DistributionBar
              total={row.total}
              segments={row.segments}
              emptyMessage={emptyMessage}
              valueSuffix={valueSuffix}
            />
          </div>
        </>
      );
    }

    return (
      <>
        <div className="widget-card-title">
          <h3>{groupedWidgetTitle({ dimension, stackDimension, metric })}</h3>
          <p className="widget-card-summary">{summary}</p>
        </div>
        <div className="widget-card-body">
          <GroupedBarList rows={rows} legend={legend} emptyMessage={emptyMessage} valueSuffix={valueSuffix} />
        </div>
      </>
    );
  }

  if (chartType !== 'donut') {
    // Chart types removed since this widget was saved (the old standalone
    // "Stacked bar" and "Bar list" types are now the stacked-bar-list
    // type with one axis set to "None").
    return (
      <div className="widget-card-title">
        <h3>Unsupported widget</h3>
        <p className="widget-card-summary">Remove this widget and add a new one to replace it.</p>
      </div>
    );
  }

  const { segments, total } = computePivot({ items, members, milestones, allTags, dimension, metric, filters });
  const valueSuffix = metric === 'allocation' ? '%' : '';
  const emptyMessage =
    metric === 'allocation' ? 'No allocation to show for these filters.' : 'No items match these filters.';
  const summary = pivotSummary({ total, metric, filters, members, milestones, allTags });

  return (
    <>
      <div className="widget-card-title">
        <h3>{widgetTitle(config)}</h3>
        <p className="widget-card-summary">{summary}</p>
      </div>
      <div className="widget-card-body">
        <DonutChart segments={segments} total={total} emptyMessage={emptyMessage} valueSuffix={valueSuffix} />
      </div>
    </>
  );
}
