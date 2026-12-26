import { AgeBadge } from './AgeBadge.jsx';

const STATUS_LABELS = {
  open: 'Open',
  in_progress: 'In progress',
  resolved: 'Resolved',
};

const PRIORITY_LABELS = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

const CATEGORY_LABELS = {
  bug: 'Bug',
  feature: 'Feature',
  improvement: 'Improvement',
  chore: 'Chore',
};

const NEXT_STATUS = {
  open: 'in_progress',
  in_progress: 'resolved',
  resolved: 'open',
};

const NEXT_STATUS_LABEL = {
  open: 'Start work',
  in_progress: 'Mark resolved',
  resolved: 'Reopen',
};

export function IssueCard({
  issue,
  onSelect,
  onStatusChange,
  onEdit,
  onDelete,
  selectable = false,
  selected = false,
  onToggleSelect,
}) {
  const noteCount = issue.comments?.length || 0;
  const noteText = noteCount === 1 ? '1 note' : `${noteCount} notes`;
  const isResolved = issue.status === 'resolved';

  return (
    <article className={`issue-row priority-${issue.priority} ${isResolved ? 'is-resolved' : ''}`}>
      {selectable && (
        <input
          type="checkbox"
          className="row-check"
          checked={selected}
          onChange={() => onToggleSelect?.(issue._id)}
          aria-label={`Select ${issue.title}`}
        />
      )}

      <div className="issue-row-main">
        <div className="issue-row-title-line">
          <span className={`priority-label priority-label-${issue.priority}`}>
            {PRIORITY_LABELS[issue.priority] || issue.priority}
          </span>
          <button type="button" className="issue-title-btn" onClick={() => onSelect(issue)}>
            {issue.title}
          </button>
          <AgeBadge createdAt={issue.createdAt} status={issue.status} />
        </div>

        <div className="issue-row-meta">
          <span className={`status-pill status-pill-${issue.status}`}>
            {STATUS_LABELS[issue.status] || issue.status}
          </span>
          <span>·</span>
          <span>{CATEGORY_LABELS[issue.category] || issue.category}</span>
          <span>·</span>
          <span>{issue.assignee || 'Unassigned'}</span>
          <span>·</span>
          <span className="tabular">{noteText}</span>
          {issue.tags?.length > 0 && (
            <>
              <span>·</span>
              {issue.tags.map((tag) => (
                <span key={tag} className="tag-chip-inline">
                  #{tag}
                </span>
              ))}
            </>
          )}
        </div>
      </div>

      <div className="issue-row-actions">
        <button
          type="button"
          className="btn btn-sm btn-secondary"
          onClick={() => onStatusChange(issue._id, NEXT_STATUS[issue.status])}
        >
          {NEXT_STATUS_LABEL[issue.status]}
        </button>

        <button
          type="button"
          className="btn btn-icon"
          onClick={() => onEdit(issue)}
          aria-label={`Edit ${issue.title}`}
          title="Edit issue"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
        </button>

        <button
          type="button"
          className="btn btn-icon btn-icon-danger"
          onClick={() => onDelete(issue)}
          aria-label={`Delete ${issue.title}`}
          title="Delete issue"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M3 6h18" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
            <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </button>
      </div>
    </article>
  );
}
