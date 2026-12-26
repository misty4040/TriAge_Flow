import { useState } from 'react';
import { FilterBar } from './FilterBar.jsx';
import { IssueCard } from './IssueCard.jsx';

export function ListView({
  issues,
  stats,
  pagination,
  filters,
  loading,
  onFilterChange,
  onResetFilters,
  onSelectIssue,
  onStatusChange,
  onEdit,
  onDelete,
  onNewIssue,
  onBulkUpdate,
  savedViews,
  onSaveView,
  onApplyView,
  onDeleteView,
  onExportCsv,
  onCopySummary,
}) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkBusy, setBulkBusy] = useState(false);

  const visibleIds = issues.map((i) => i._id);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));

  function toggleSelect(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function toggleAllVisible() {
    if (allVisibleSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => [...new Set([...prev, ...visibleIds])]);
    }
  }

  async function applyBulk(patch) {
    if (!selectedIds.length) return;
    setBulkBusy(true);
    try {
      await onBulkUpdate(selectedIds, patch);
      setSelectedIds([]);
    } finally {
      setBulkBusy(false);
    }
  }

  const hasActiveFilters = Boolean(
    filters.q || filters.status || filters.priority || filters.category
  );

  return (
    <div>
      <div className="section-header">
        <h1 className="section-heading">All issues</h1>
        {issues.length > 0 && (
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--muted)', cursor: 'pointer' }}>
            <input
              type="checkbox"
              className="row-check"
              checked={allVisibleSelected}
              onChange={toggleAllVisible}
            />
            Select page
          </label>
        )}
      </div>

      <FilterBar
        filters={filters}
        onChange={onFilterChange}
        onReset={onResetFilters}
        savedViews={savedViews}
        onSaveView={onSaveView}
        onApplyView={onApplyView}
        onDeleteView={onDeleteView}
        onExportCsv={onExportCsv}
        onCopySummary={onCopySummary}
      />

      {selectedIds.length > 0 && (
        <div className="bulk-bar" role="region" aria-label="Bulk actions">
          <span className="tabular" style={{ fontSize: '13px', fontWeight: 600 }}>
            {selectedIds.length} selected
          </span>
          <div className="bulk-actions">
            <select
              className="select"
              aria-label="Bulk set status"
              defaultValue=""
              disabled={bulkBusy}
              onChange={(e) => {
                if (e.target.value) applyBulk({ status: e.target.value });
                e.target.value = '';
              }}
            >
              <option value="" disabled>
                Set status...
              </option>
              <option value="open">Open</option>
              <option value="in_progress">In progress</option>
              <option value="resolved">Resolved</option>
            </select>

            <select
              className="select"
              aria-label="Bulk set priority"
              defaultValue=""
              disabled={bulkBusy}
              onChange={(e) => {
                if (e.target.value) applyBulk({ priority: e.target.value });
                e.target.value = '';
              }}
            >
              <option value="" disabled>
                Set priority...
              </option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setSelectedIds([])}
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="issue-list" aria-busy="true">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div key={idx} className="skeleton-row">
              <div className="skeleton-bar" style={{ width: '55%' }} />
              <div className="skeleton-bar" style={{ width: '80px', height: '24px' }} />
            </div>
          ))}
        </div>
      ) : issues.length === 0 ? (
        stats.total === 0 && !hasActiveFilters ? (
          <div className="state-panel">
            <p>No issues yet</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={onNewIssue}>
              New issue
            </button>
          </div>
        ) : (
          <div className="state-panel">
            <p>No issues match these filters</p>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onResetFilters}>
              Reset
            </button>
          </div>
        )
      ) : (
        <>
          <div className="issue-list">
            {issues.map((issue) => (
              <IssueCard
                key={issue._id}
                issue={issue}
                selectable
                selected={selectedIds.includes(issue._id)}
                onToggleSelect={toggleSelect}
                onSelect={onSelectIssue}
                onStatusChange={onStatusChange}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="pagination-bar">
              <span className="tabular">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={pagination.page <= 1}
                  onClick={() => onFilterChange({ page: pagination.page - 1 })}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => onFilterChange({ page: pagination.page + 1 })}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
