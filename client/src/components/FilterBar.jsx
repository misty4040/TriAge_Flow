import { useState } from 'react';

export function FilterBar({
  filters,
  onChange,
  onReset,
  savedViews,
  onSaveView,
  onApplyView,
  onDeleteView,
  onExportCsv,
  onCopySummary,
}) {
  const [viewName, setViewName] = useState('');
  const [savingView, setSavingView] = useState(false);

  const hasActiveFilters =
    filters.q || filters.status || filters.priority || filters.category || filters.sort !== 'newest';

  function handleSaveSubmit(e) {
    e.preventDefault();
    if (!viewName.trim()) return;
    onSaveView(viewName.trim());
    setViewName('');
    setSavingView(false);
  }

  return (
    <section className="filter-bar" aria-label="Filter and export controls">
      <div className="filter-row">
        <select
          className="select"
          value={filters.status}
          onChange={(e) => onChange({ status: e.target.value, page: 1 })}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In progress</option>
          <option value="resolved">Resolved</option>
        </select>

        <select
          className="select"
          value={filters.priority}
          onChange={(e) => onChange({ priority: e.target.value, page: 1 })}
          aria-label="Filter by priority"
        >
          <option value="">All priorities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <select
          className="select"
          value={filters.category}
          onChange={(e) => onChange({ category: e.target.value, page: 1 })}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          <option value="bug">Bug</option>
          <option value="feature">Feature</option>
          <option value="improvement">Improvement</option>
          <option value="chore">Chore</option>
        </select>

        <select
          className="select"
          value={filters.sort}
          onChange={(e) => onChange({ sort: e.target.value, page: 1 })}
          aria-label="Sort issues"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="priority">Highest priority</option>
        </select>

        {hasActiveFilters && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onReset}>
            Reset
          </button>
        )}

        <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onCopySummary}>
            Copy sprint summary
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onExportCsv}>
            Export CSV
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setSavingView((prev) => !prev)}
          >
            Save view
          </button>
        </div>
      </div>

      {(savedViews.length > 0 || savingView) && (
        <div className="saved-views-row">
          <span style={{ fontSize: '11px', color: 'var(--muted)' }}>Saved views:</span>
          {savedViews.map((view) => (
            <span key={view.id} className="saved-view-chip">
              <button type="button" onClick={() => onApplyView(view)}>
                {view.name}
              </button>
              <button
                type="button"
                aria-label={`Delete view ${view.name}`}
                onClick={() => onDeleteView(view.id)}
              >
                ×
              </button>
            </span>
          ))}

          {savingView && (
            <form onSubmit={handleSaveSubmit} style={{ display: 'inline-flex', gap: '6px' }}>
              <input
                type="text"
                className="input"
                style={{ width: '150px', padding: '3px 8px', fontSize: '12px' }}
                placeholder="View name..."
                value={viewName}
                onChange={(e) => setViewName(e.target.value)}
                maxLength={30}
                autoFocus
              />
              <button type="submit" className="btn btn-primary btn-sm">
                Save
              </button>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
