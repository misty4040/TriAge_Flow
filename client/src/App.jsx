import { useCallback, useEffect, useRef, useState } from 'react';
import {
  addIssueComment,
  createIssue,
  deleteIssue,
  fetchIssues,
  fetchIssueStats,
  updateIssue,
} from './api/issuesApi.js';
import {
  buildSprintSummaryMarkdown,
  exportIssuesToCsv,
  fetchAllIssues,
} from './utils/issueHelpers.js';
import { Sidebar } from './components/Sidebar.jsx';
import { TopBar } from './components/TopBar.jsx';
import { DashboardView } from './components/DashboardView.jsx';
import { BoardView } from './components/BoardView.jsx';
import { ListView } from './components/ListView.jsx';
import { InsightsView } from './components/InsightsView.jsx';
import { TriageMode } from './components/TriageMode.jsx';
import { CommandPalette } from './components/CommandPalette.jsx';
import { ShortcutsModal } from './components/ShortcutsModal.jsx';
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

const SAVED_VIEWS_KEY = 'triageflow_saved_views';

function loadSavedViews() {
  try {
    const raw = window.localStorage.getItem(SAVED_VIEWS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function isTypingTarget(target) {
  if (!target) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [issues, setIssues] = useState([]);
  const [allIssues, setAllIssues] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [stats, setStats] = useState(EMPTY_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const [savedViews, setSavedViews] = useState(loadSavedViews);
  const [pendingDeleteIds, setPendingDeleteIds] = useState([]);
  const pendingDeleteTimersRef = useRef({});

  const [formModal, setFormModal] = useState({ open: false, issue: null });
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [triageOpen, setTriageOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, undoAction = null) => {
    window.clearTimeout(toastTimerRef.current);
    setToast({ message, undoAction });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, undoAction ? 5000 : 3000);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [listData, statsData, fullList] = await Promise.all([
        fetchIssues(filters),
        fetchIssueStats(),
        fetchAllIssues({ q: filters.q }),
      ]);
      setIssues(listData.items);
      setPagination(listData.pagination);
      setStats(statsData);
      setAllIssues(fullList);
    } catch (err) {
      setError(err.message || 'Could not load issues. Verify the API server is running.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Preserve 220ms search debounce
  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadData();
    }, filters.q ? 220 : 0);

    return () => window.clearTimeout(timer);
  }, [loadData, filters.q]);

  // Global keyboard shortcuts: Ctrl/Cmd+K and ?
  useEffect(() => {
    function handleGlobalKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }
      if (e.key === '?' && !isTypingTarget(e.target) && !triageOpen) {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
      }
    }
    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, [triageOpen]);

  function handleFilterChange(patch) {
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  function handleResetFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  function persistSavedViews(next) {
    setSavedViews(next);
    try {
      window.localStorage.setItem(SAVED_VIEWS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }

  function handleSaveView(name) {
    const next = [
      ...savedViews,
      {
        id: String(Date.now()),
        name,
        filters: {
          q: filters.q,
          status: filters.status,
          priority: filters.priority,
          category: filters.category,
          sort: filters.sort,
        },
      },
    ];
    persistSavedViews(next);
    showToast(`Saved view "${name}"`);
  }

  function handleApplyView(view) {
    setFilters((prev) => ({ ...prev, ...view.filters, page: 1 }));
    setActiveView('list');
  }

  function handleDeleteView(id) {
    persistSavedViews(savedViews.filter((v) => v.id !== id));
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

  async function handleUpdateIssue(id, patch) {
    const prevIssues = issues;
    const prevAll = allIssues;

    // Optimistic update for responsive board/triage transitions
    const applyPatch = (list) =>
      list.map((item) => (item._id === id ? { ...item, ...patch } : item));
    setIssues(applyPatch);
    setAllIssues(applyPatch);
    if (selectedIssue?._id === id) {
      setSelectedIssue((prev) => (prev ? { ...prev, ...patch } : prev));
    }

    try {
      const updated = await updateIssue(id, patch);
      if (selectedIssue?._id === updated._id) {
        setSelectedIssue(updated);
      }
      showToast('Changes saved');
      await loadData();
    } catch (err) {
      // Rollback on failure
      setIssues(prevIssues);
      setAllIssues(prevAll);
      setError(err.message || 'Failed to update issue.');
    }
  }

  async function handleBulkUpdate(ids, patch) {
    try {
      await Promise.all(ids.map((id) => updateIssue(id, patch)));
      showToast(`Updated ${ids.length} issues`);
      await loadData();
    } catch (err) {
      setError(err.message || 'Bulk update failed.');
    }
  }

  function handleDeleteWithUndo(issue) {
    const confirmed = window.confirm(`Delete "${issue.title}"? You will have 5 seconds to undo.`);
    if (!confirmed) return;

    const id = issue._id;
    setPendingDeleteIds((prev) => [...prev, id]);
    if (selectedIssue?._id === id) {
      setSelectedIssue(null);
    }

    const timerId = window.setTimeout(async () => {
      delete pendingDeleteTimersRef.current[id];
      try {
        await deleteIssue(id);
        setPendingDeleteIds((prev) => prev.filter((item) => item !== id));
        await loadData();
      } catch (err) {
        setPendingDeleteIds((prev) => prev.filter((item) => item !== id));
        setError(err.message || 'Failed to delete issue.');
      }
    }, 5000);

    pendingDeleteTimersRef.current[id] = timerId;

    showToast('Issue deleted', () => {
      window.clearTimeout(pendingDeleteTimersRef.current[id]);
      delete pendingDeleteTimersRef.current[id];
      setPendingDeleteIds((prev) => prev.filter((item) => item !== id));
      setToast({ message: 'Delete cancelled', undoAction: null });
    });
  }

  async function handleAddComment(issueId, payload) {
    const updated = await addIssueComment(issueId, payload);
    setSelectedIssue(updated);
    showToast('Note added');
    await loadData();
  }

  async function handleCopySummary() {
    const markdown = buildSprintSummaryMarkdown(visibleAllIssues, stats);
    try {
      await navigator.clipboard.writeText(markdown);
      showToast('Sprint summary copied');
    } catch {
      setError('Could not copy to clipboard.');
    }
  }

  function handleExportCsv() {
    exportIssuesToCsv(visibleAllIssues);
    showToast('CSV exported');
  }

  const visibleIssues = issues.filter((i) => !pendingDeleteIds.includes(i._id));
  const visibleAllIssues = allIssues.filter((i) => !pendingDeleteIds.includes(i._id));
  const openTriageIssues = visibleAllIssues.filter((i) => i.status === 'open');

  return (
    <div className="shell">
      <Sidebar activeView={activeView} onChangeView={setActiveView} />

      <div className="workspace">
        <TopBar
          searchValue={filters.q}
          onSearchChange={(q) => {
            handleFilterChange({ q, page: 1 });
            if (activeView === 'insights') setActiveView('list');
          }}
          onOpenPalette={() => setPaletteOpen(true)}
          onOpenShortcuts={() => setShortcutsOpen(true)}
          onNewIssue={() => setFormModal({ open: true, issue: null })}
        />

        <main className="content-area">
          {error && (
            <div className="alert-error" role="alert">
              <span>{error}</span>
              <button type="button" className="btn btn-sm btn-secondary" onClick={loadData}>
                Try again
              </button>
            </div>
          )}

          {activeView === 'dashboard' && (
            <DashboardView
              allIssues={visibleAllIssues}
              stats={stats}
              loading={loading}
              onStartTriage={() => setTriageOpen(true)}
              onSelectIssue={setSelectedIssue}
              onStatusChange={(id, status) => handleUpdateIssue(id, { status })}
              onEdit={(target) => setFormModal({ open: true, issue: target })}
              onDelete={handleDeleteWithUndo}
              onGoToListWithStatus={(status) => {
                handleFilterChange({ status, page: 1 });
                setActiveView('list');
              }}
              onNewIssue={() => setFormModal({ open: true, issue: null })}
            />
          )}

          {activeView === 'board' && (
            <BoardView
              issues={visibleAllIssues}
              loading={loading}
              onSelectIssue={setSelectedIssue}
              onStatusChange={(id, status) => handleUpdateIssue(id, { status })}
              onNewIssue={() => setFormModal({ open: true, issue: null })}
            />
          )}

          {activeView === 'list' && (
            <ListView
              issues={visibleIssues}
              stats={stats}
              pagination={pagination}
              filters={filters}
              loading={loading}
              onFilterChange={handleFilterChange}
              onResetFilters={handleResetFilters}
              onSelectIssue={setSelectedIssue}
              onStatusChange={(id, status) => handleUpdateIssue(id, { status })}
              onEdit={(target) => setFormModal({ open: true, issue: target })}
              onDelete={handleDeleteWithUndo}
              onNewIssue={() => setFormModal({ open: true, issue: null })}
              onBulkUpdate={handleBulkUpdate}
              savedViews={savedViews}
              onSaveView={handleSaveView}
              onApplyView={handleApplyView}
              onDeleteView={handleDeleteView}
              onExportCsv={handleExportCsv}
              onCopySummary={handleCopySummary}
            />
          )}

          {activeView === 'insights' && (
            <InsightsView
              allIssues={visibleAllIssues}
              loading={loading}
              onCopySummary={handleCopySummary}
              onExportCsv={handleExportCsv}
            />
          )}
        </main>
      </div>

      {triageOpen && (
        <TriageMode
          openIssues={openTriageIssues}
          onClose={() => setTriageOpen(false)}
          onUpdateIssue={handleUpdateIssue}
          onAddComment={handleAddComment}
        />
      )}

      {paletteOpen && (
        <CommandPalette
          issues={visibleAllIssues}
          onClose={() => setPaletteOpen(false)}
          onNavigate={setActiveView}
          onNewIssue={() => setFormModal({ open: true, issue: null })}
          onStartTriage={() => setTriageOpen(true)}
          onExportCsv={handleExportCsv}
          onCopySummary={handleCopySummary}
          onSelectIssue={setSelectedIssue}
          onOpenShortcuts={() => setShortcutsOpen(true)}
        />
      )}

      {shortcutsOpen && <ShortcutsModal onClose={() => setShortcutsOpen(false)} />}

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
          onStatusChange={(id, status) => handleUpdateIssue(id, { status })}
        />
      )}

      {toast && (
        <div className="toast" role="status">
          <span>{toast.message}</span>
          {toast.undoAction && (
            <button type="button" className="btn btn-cyan btn-sm" onClick={toast.undoAction}>
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
