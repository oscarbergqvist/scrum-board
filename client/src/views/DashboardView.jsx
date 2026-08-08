import { useState } from 'react';
import AddWidgetForm from '../components/AddWidgetForm.jsx';
import PivotChart from '../components/PivotChart.jsx';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { DEFAULT_WIDGET_SPAN, WIDGET_SIZES } from '../lib/pivot.js';

// The dashboard has no fixed content of its own — it's a user-built grid
// of pivot-chart widgets (chart type x group-by dimension x metric x
// filters), persisted per-browser since the app has no accounts and is
// shared over the LAN. Widgets also carry a size (grid-column span) and
// their array order is the display order — both are user-adjustable via
// the size toggle and the drag handle below.
export default function DashboardView({ items, members, milestones, allTags }) {
  const [widgets, setWidgets] = useLocalStorage('scrum-board:dashboard-widgets', []);
  const [showControls, setShowControls] = useLocalStorage('scrum-board:dashboard-show-controls', true);
  const [dragOverId, setDragOverId] = useState(null);

  const addWidget = (config) => {
    const id = crypto.randomUUID();
    setWidgets((prev) => [...prev, { id, span: DEFAULT_WIDGET_SPAN, ...config }]);
  };

  const removeWidget = (id) => {
    setWidgets((prev) => prev.filter((w) => w.id !== id));
  };

  const resizeWidget = (id, span) => {
    setWidgets((prev) => prev.map((w) => (w.id === id ? { ...w, span } : w)));
  };

  const reorderWidgets = (draggedId, targetId) => {
    if (draggedId === targetId) return;
    setWidgets((prev) => {
      const next = [...prev];
      const fromIndex = next.findIndex((w) => w.id === draggedId);
      const toIndex = next.findIndex((w) => w.id === targetId);
      if (fromIndex === -1 || toIndex === -1) return prev;
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };

  return (
    <div className="capacity-view">
      <AddWidgetForm members={members} milestones={milestones} allTags={allTags} onAdd={addWidget} />

      {widgets.length > 0 && (
        <div className="widget-controls-toggle">
          <button type="button" className="link-button" onClick={() => setShowControls((v) => !v)}>
            {showControls ? 'Hide widget controls' : 'Show widget controls'}
          </button>
        </div>
      )}

      {widgets.length === 0 ? (
        <p className="empty">No widgets yet — add one above to build your dashboard.</p>
      ) : (
        <div className="widget-grid">
          {widgets.map((widget) => (
            <div
              key={widget.id}
              className={`widget-card ${dragOverId === widget.id ? 'drag-over' : ''}`}
              style={{ gridColumn: `span ${widget.span ?? DEFAULT_WIDGET_SPAN}` }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverId(widget.id);
              }}
              onDragLeave={() => setDragOverId((id) => (id === widget.id ? null : id))}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverId(null);
                reorderWidgets(e.dataTransfer.getData('text/plain'), widget.id);
              }}
            >
              {showControls && (
                <div className="widget-card-toolbar">
                  <span
                    className="widget-drag-handle"
                    draggable
                    title="Drag to reorder"
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', widget.id)}
                  >
                    ⠿
                  </span>
                  <div className="widget-size-toggle">
                    {WIDGET_SIZES.map((size) => (
                      <button
                        key={size.id}
                        type="button"
                        className={`field-toggle ${(widget.span ?? DEFAULT_WIDGET_SPAN) === size.span ? 'active' : ''}`}
                        title={`${size.id} widget`}
                        onClick={() => resizeWidget(widget.id, size.span)}
                      >
                        {size.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="icon-button widget-remove"
                    title="Remove widget"
                    onClick={() => removeWidget(widget.id)}
                  >
                    ×
                  </button>
                </div>
              )}
              <PivotChart config={widget} items={items} members={members} milestones={milestones} allTags={allTags} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
