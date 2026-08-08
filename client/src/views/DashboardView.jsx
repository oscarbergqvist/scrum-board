import AddWidgetForm from '../components/AddWidgetForm.jsx';
import PivotChart from '../components/PivotChart.jsx';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

// The dashboard has no fixed content of its own — it's a user-built grid
// of pivot-chart widgets (chart type x group-by dimension x metric x
// filters), persisted per-browser since the app has no accounts and is
// shared over the LAN.
export default function DashboardView({ items, members, milestones, allTags }) {
  const [widgets, setWidgets] = useLocalStorage('scrum-board:dashboard-widgets', []);

  const addWidget = (config) => {
    const id = crypto.randomUUID();
    setWidgets((prev) => [...prev, { id, ...config }]);
  };

  const removeWidget = (id) => {
    setWidgets((prev) => prev.filter((w) => w.id !== id));
  };

  return (
    <div className="capacity-view">
      <AddWidgetForm members={members} milestones={milestones} allTags={allTags} onAdd={addWidget} />

      {widgets.length === 0 ? (
        <p className="empty">No widgets yet — add one above to build your dashboard.</p>
      ) : (
        <div className="widget-grid">
          {widgets.map((widget) => (
            <div key={widget.id} className="widget-card">
              <button
                type="button"
                className="icon-button widget-remove"
                title="Remove widget"
                onClick={() => removeWidget(widget.id)}
              >
                ×
              </button>
              <PivotChart config={widget} items={items} members={members} milestones={milestones} allTags={allTags} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
