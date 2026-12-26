export function TopBar({
  searchValue,
  onSearchChange,
  onOpenPalette,
  onOpenShortcuts,
  onNewIssue,
}) {
  return (
    <header className="topbar">
      <div className="topbar-search">
        <svg className="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="search"
          className="input topbar-search-input"
          placeholder="Search issues, tags, assignees..."
          aria-label="Search issues"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="topbar-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm kbd-trigger"
          onClick={onOpenPalette}
          aria-label="Open command palette"
        >
          <span>Command</span>
          <kbd className="kbd">⌘K</kbd>
        </button>

        <button
          type="button"
          className="btn btn-icon"
          onClick={onOpenShortcuts}
          aria-label="Keyboard shortcuts"
          title="Keyboard shortcuts (?)"
        >
          ?
        </button>

        <button type="button" className="btn btn-primary btn-sm" onClick={onNewIssue}>
          New issue
        </button>
      </div>
    </header>
  );
}
