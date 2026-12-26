import { useCallback, useEffect, useState } from 'react';
import {
  addIssueComment,
  createIssue,
  deleteIssue,
  fetchIssues,
  fetchIssueStats,
  updateIssue,
} from './api/issuesApi.js';
import { StatsBar } from './components/StatsBar.jsx';
import { FilterBar } from './components/FilterBar.jsx';
import { IssueCard } from './components/IssueCard.jsx';
import { IssueFormModal } from './components/IssueFormModal.jsx';
import { IssueDetailModal } from './components/IssueDetailModal.jsx';

const DEFAULT_FILTERS = {
  q: '',
  status: '',
  priority: '',
  category: '',
  sort: 'newest',
  page: 1,
  limit: 12,
};

const EMPTY_STATS = {
  total: 0,
  open: 0,
  in_progress: 0,
  resolved: 0,
  criticalOpen: 0,
};

export default function App() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [issues, setIssues] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [stats, setStats] = useState(EMPTY_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [formModal, setFormModal] = useState({ open: false, issue: null });
  const [selectedIssue, setSelectedIssue] = useState(null);

  const showToast = useCallback((message) => {
    setToast(message);
    window.clearTimeout(window.__triageToastTimer);
    window.__triageToastTimer = window.setTimeout(() => setToast(''), 3000);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [listData, statsData] = await Promise.all([
        fetchIssues(filters),
        fetchIssueStats(),
      ]);
      setIssues(listData.items);
      setPagination(listData.pagination);
      setStats(statsData);
    } catch (err) {
      setError(err.message || 'Could not load issues. Verify the API server is running.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadData();
    }, filters.q ? 220 : 0);

    return () => window.clearTimeout(timer);
  }, [loadData, filters.q]);

  function handleFilterChange(patch) {
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  function handleResetFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  async function handleFormSubmit(payload) {
    if (formModal.issue) {
      const updated = await updateIssue(formModal.issue._id, payload);
      if (selectedIssue?._id === updated._id) {
        setSelectedIssue(updated);
      }
      showToast('Changes saved');
    } else {
      await createIssue(payload);
      showToast('Issue created');
    }
    setFormModal({ open: false, issue: null });
    await loadData();
  }

  async function handleStatusChange(id, nextStatus) {
    try {
      const updated = await updateIssue(id, { status: nextStatus });
      if (selectedIssue?._id === updated._id) {
        setSelectedIssue(updated);
      }
      showToast('Changes saved');
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    }
  }

  async function handleDelete(issue) {
    const confirmed = window.confirm(`Delete "${issue.title}"? This action cannot be undone.`);
    if (!confirmed) return;

    try {
      await deleteIssue(issue._id);
      if (selectedIssue?._id === issue._id) {
        setSelectedIssue(null);
      }
      showToast('Issue deleted');
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to delete issue.');
    }
  }

  async function handleAddComment(issueId, payload) {
    const updated = await addIssueComment(issueId, payload);
    setSelectedIssue(updated);
    showToast('Note added');
    await loadData();
  }

  const hasActiveFilters = Boolean(
    filters.q || filters.status || filters.priority || filters.category
  );

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand-wrap">
          <span className="brand-dot" aria-hidden="true" />
          <h1>TriageFlow</h1>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setFormModal({ open: true, issue: null })}
        >
          New issue
        </button>
      </header>

      <main>
        <StatsBar
          stats={stats}
          activeStatus={filters.status}
          onSelectStatus={(status) => handleFilterChange({ status, page: 1 })}
        />

        <FilterBar
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
        />

        {error && (
          <div className="alert-error" role="alert">
            <span>{error}</span>
            <button type="button" className="btn btn-sm btn-secondary" onClick={loadData}>
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="issue-list" aria-busy="true" aria-label="Loading issues">
            {[0, 1, 2, 3, 4].map((idx) => (
              <div key={idx} className="skeleton-row">
                <div className="skeleton-stack">
                  <div className="skeleton-bar skeleton-title" />
                  <div className="skeleton-bar skeleton-meta" />
                </div>
                <div className="skeleton-btn" />
              </div>
            ))}
          </div>
        ) : issues.length === 0 ? (
          stats.total === 0 && !hasActiveFilters ? (
            <div className="state-panel">
              <p>No issues yet</p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setFormModal({ open: true, issue: null })}
              >
                New issue
              </button>
            </div>
          ) : (
            <div className="state-panel">
              <p>No issues match these filters</p>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleResetFilters}>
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
                  onSelect={setSelectedIssue}
                  onStatusChange={handleStatusChange}
                  onEdit={(target) => setFormModal({ open: true, issue: target })}
                  onDelete={handleDelete}
                />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="pagination-bar">
                <span className="tabular">
                  Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
                </span>
                <div className="pagination-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={pagination.page <= 1}
                    onClick={() => handleFilterChange({ page: pagination.page - 1 })}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => handleFilterChange({ page: pagination.page + 1 })}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {formModal.open && (
        <IssueFormModal
          initialIssue={formModal.issue}
          onClose={() => setFormModal({ open: false, issue: null })}
          onSubmit={handleFormSubmit}
        />
      )}

      {selectedIssue && (
        <IssueDetailModal
          issue={selectedIssue}
          onClose={() => setSelectedIssue(null)}
          onEdit={(target) => {
            setSelectedIssue(null);
            setFormModal({ open: true, issue: target });
          }}
          onAddComment={handleAddComment}
          onStatusChange={handleStatusChange}
        />
      )}

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
