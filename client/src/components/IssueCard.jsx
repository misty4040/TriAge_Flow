const STATUS_LABELS = {
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
};

const NEXT_STATUS = {
  open: 'in_progress',
  in_progress: 'resolved',
  resolved: 'open',
};

const NEXT_STATUS_LABEL = {
  open: 'Start Work',
  in_progress: 'Mark Resolved',
  resolved: 'Reopen',
};

export function IssueCard({ issue, onSelect, onStatusChange, onEdit, onDelete }) {
  const createdDate = new Date(issue.createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

  return (
    <article className="issue-card">
      <div className="issue-card-header">
        <div className="badge-row">
          <span className={`badge badge-priority-${issue.priority}`}>{issue.priority}</span>
          <span className={`badge badge-status-${issue.status}`}>
            {STATUS_LABELS[issue.status] || issue.status}
          </span>
          <span className="badge badge-category">{issue.category}</span>
        </div>
        <span className="issue-date">{createdDate}</span>
      </div>

      <button type="button" className="issue-title-btn" onClick={() => onSelect(issue)}>
        {issue.title}
      </button>

      <p className="issue-excerpt">{issue.description}</p>

      {issue.tags?.length > 0 && (
        <div className="tag-row">
          {issue.tags.map((tag) => (
            <span key={tag} className="tag">
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="issue-card-footer">
        <div className="issue-meta">
          <span>Assignee: <strong>{issue.assignee || 'Unassigned'}</strong></span>
          <span>Notes: <strong>{issue.comments?.length || 0}</strong></span>
        </div>

        <div className="issue-actions">
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() => onStatusChange(issue._id, NEXT_STATUS[issue.status])}
          >
            {NEXT_STATUS_LABEL[issue.status]}
          </button>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => onEdit(issue)}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-sm btn-danger-ghost"
            onClick={() => onDelete(issue)}
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
