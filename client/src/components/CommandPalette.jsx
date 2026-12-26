import { useEffect, useMemo, useRef, useState } from 'react';

export function CommandPalette({
  issues,
  onClose,
  onNavigate,
  onNewIssue,
  onStartTriage,
  onExportCsv,
  onCopySummary,
  onSelectIssue,
  onOpenShortcuts,
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    previousFocusRef.current = document.activeElement;
    inputRef.current?.focus();
    return () => previousFocusRef.current?.focus?.();
  }, []);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();

    const staticItems = [
      { id: 'nav-dashboard', group: 'Views', label: 'Go to Dashboard', action: () => onNavigate('dashboard') },
      { id: 'nav-board', group: 'Views', label: 'Go to Sprint Board', action: () => onNavigate('board') },
      { id: 'nav-list', group: 'Views', label: 'Go to List View', action: () => onNavigate('list') },
      { id: 'nav-insights', group: 'Views', label: 'Go to Insights', action: () => onNavigate('insights') },
      { id: 'act-new', group: 'Actions', label: 'Create new issue', action: onNewIssue },
      { id: 'act-triage', group: 'Actions', label: 'Start triage mode', action: onStartTriage },
      { id: 'act-summary', group: 'Actions', label: 'Copy sprint summary (Markdown)', action: onCopySummary },
      { id: 'act-csv', group: 'Actions', label: 'Export issues as CSV', action: onExportCsv },
      { id: 'act-help', group: 'Help', label: 'View keyboard shortcuts', action: onOpenShortcuts },
    ];

    const issueItems = issues.map((issue) => ({
      id: `issue-${issue._id}`,
      group: `${issue.priority} · ${issue.status}`,
      label: issue.title,
      action: () => onSelectIssue(issue),
    }));

    const all = [...staticItems, ...issueItems];
    if (!q) return all.slice(0, 12);
    return all
      .filter((item) => item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q))
      .slice(0, 14);
  }, [
    query,
    issues,
    onNavigate,
    onNewIssue,
    onStartTriage,
    onCopySummary,
    onExportCsv,
    onOpenShortcuts,
    onSelectIssue,
  ]);

  const clampedIndex = Math.min(activeIndex, Math.max(0, items.length - 1));

  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Enter' && items[clampedIndex]) {
      e.preventDefault();
      items[clampedIndex].action();
      onClose();
    }
  }

  return (
    <div
      className="backdrop palette-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="palette-panel" onKeyDown={handleKeyDown}>
        <div className="palette-input-wrap">
          <input
            ref={inputRef}
            type="text"
            className="input"
            placeholder="Type a command, view, or issue title..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            aria-label="Command palette search"
          />
        </div>

        <div className="palette-list" role="listbox">
          {items.length === 0 ? (
            <div style={{ padding: '14px', fontSize: '13px', color: 'var(--muted)' }}>
              No matching commands or issues.
            </div>
          ) : (
            items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={idx === clampedIndex}
                className={`palette-item ${idx === clampedIndex ? 'is-selected' : ''}`}
                onClick={() => {
                  item.action();
                  onClose();
                }}
              >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {item.label}
                </span>
                <span style={{ fontSize: '11px', color: 'var(--muted)', flexShrink: 0 }}>
                  {item.group}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
