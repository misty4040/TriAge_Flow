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
      showToast('Issue updated');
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
      showToast(`Status updated to ${nextStatus.replace('_', ' ')}`);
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
    showToast('Triage note added');
    await loadData();
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">MERN Issue &amp; Sprint Triage</p>
          <h1>TriageFlow</h1>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setFormModal({ open: true, issue: null })}
        >
          + Log Issue
        </button>
      </header>

      <main className="app-main">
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
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
            <button type="button" className="btn btn-sm btn-ghost" onClick={loadData}>
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="state-box">Loading issues...</div>
        ) : issues.length === 0 ? (
          <div className="state-box">
            <p>No issues match your current filters.</p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setFormModal({ open: true, issue: null })}
            >
              Log the first issue
            </button>
          </div>
        ) : (
          <>
            <div className="issues-grid">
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
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  disabled={pagination.page <= 1}
                  onClick={() => handleFilterChange({ page: pagination.page - 1 })}
                >
                  Previous
                </button>
                <span>
                  Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
                </span>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => handleFilterChange({ page: pagination.page + 1 })}
                >
                  Next
                </button>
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
