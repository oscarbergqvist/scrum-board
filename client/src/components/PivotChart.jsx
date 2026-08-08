import { computePivot, computeProgress, pivotSummary, progressSummary, widgetTitle } from '../lib/pivot.js';
import DistributionBar from './DistributionBar.jsx';
import BarList from './BarList.jsx';
import DonutChart from './DonutChart.jsx';
import ProgressBarList from './ProgressBarList.jsx';

// Owns a widget's full card content — title, the compact "total + filters"
// summary line, and the chart body — so every chart type gets the same
// header treatment for free instead of each one building its own.
export default function PivotChart({ config, items, members, milestones, allTags }) {
  const { chartType, dimension, metric, filters } = config;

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
        {chartType === 'barlist' && (
          <BarList segments={segments} emptyMessage={emptyMessage} valueSuffix={valueSuffix} />
        )}
        {chartType === 'donut' && (
          <DonutChart segments={segments} total={total} emptyMessage={emptyMessage} valueSuffix={valueSuffix} />
        )}
        {chartType === 'bar' && (
          <DistributionBar total={total} segments={segments} emptyMessage={emptyMessage} valueSuffix={valueSuffix} />
        )}
      </div>
    </>
  );
}
