import { useState } from 'react';

const STATUS_LABELS = {
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
};

export function IssueDetailModal({ issue, onClose, onEdit, onAddComment, onStatusChange }) {
  const [author, setAuthor] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleCommentSubmit(e) {
    e.preventDefault();
    setError('');

    if (author.trim().length < 2) {
      setError('Author name must be at least 2 characters.');
      return;
    }
    if (body.trim().length < 2) {
      setError('Triage note must be at least 2 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await onAddComment(issue._id, { author: author.trim(), body: body.trim() });
      setBody('');
    } catch (err) {
      setError(err.message || 'Failed to add note.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="detail-title">
      <div className="modal-panel modal-panel-lg">
        <div className="modal-header">
          <div className="badge-row">
            <span className={`badge badge-priority-${issue.priority}`}>{issue.priority}</span>
            <span className={`badge badge-status-${issue.status}`}>
              {STATUS_LABELS[issue.status] || issue.status}
            </span>
            <span className="badge badge-category">{issue.category}</span>
          </div>
          <div className="modal-header-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => onEdit(issue)}>
              Edit
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        <h2 id="detail-title" className="detail-title">
          {issue.title}
        </h2>

        <p className="detail-description">{issue.description}</p>

        <div className="detail-meta-grid">
          <div>
            <span className="meta-label">Assignee</span>
            <span className="meta-value">{issue.assignee || 'Unassigned'}</span>
          </div>
          <div>
            <span className="meta-label">Status</span>
            <select
              className="select select-compact"
              value={issue.status}
              onChange={(e) => onStatusChange(issue._id, e.target.value)}
            >
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
          <div>
            <span className="meta-label">Created</span>
            <span className="meta-value">{new Date(issue.createdAt).toLocaleString()}</span>
          </div>
        </div>

        {issue.tags?.length > 0 && (
          <div className="tag-row">
            {issue.tags.map((tag) => (
              <span key={tag} className="tag">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <hr className="divider" />

        <section className="comments-section">
          <h3>Triage Notes ({issue.comments?.length || 0})</h3>

          {issue.comments?.length ? (
            <ul className="comments-list">
              {issue.comments.map((comment) => (
                <li key={comment._id} className="comment-item">
                  <div className="comment-header">
                    <strong>{comment.author}</strong>
                    <span>{new Date(comment.createdAt).toLocaleString()}</span>
                  </div>
                  <p>{comment.body}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-notes">No triage notes yet. Add the first investigation note below.</p>
          )}

          <form onSubmit={handleCommentSubmit} className="comment-form">
            {error && <div className="alert alert-error">{error}</div>}
            <div className="comment-inputs">
              <input
                type="text"
                className="input"
                placeholder="Your name"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                maxLength={60}
                required
              />
              <input
                type="text"
                className="input comment-body-input"
                placeholder="Add a triage note or root-cause finding..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                maxLength={1000}
                required
              />
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Adding...' : 'Add Note'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
