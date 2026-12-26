import { useState } from 'react';

export function FilterBar({ filters, onChange, onReset }) {
  const [filtersOpen, setFiltersOpen] = useState(false);

  const hasActiveFilters =
    filters.q || filters.status || filters.priority || filters.category || filters.sort !== 'newest';

  return (
    <section className="filter-bar" aria-label="Filter and search issues">
      <div className="search-row">
        <input
          type="search"
          className="input"
          placeholder="Search title, description, assignee, or tag..."
          value={filters.q}
          onChange={(e) => onChange({ q: e.target.value, page: 1 })}
          aria-label="Search issues"
        />
        <button
          type="button"
          className="btn btn-secondary btn-sm filter-toggle-btn"
          aria-expanded={filtersOpen}
          onClick={() => setFiltersOpen((prev) => !prev)}
        >
          Filters
        </button>
      </div>

      <div className={`filter-controls ${filtersOpen ? 'is-open' : ''}`}>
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
      </div>
    </section>
  );
}
