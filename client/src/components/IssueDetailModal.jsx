import { useEffect, useRef, useState } from 'react';

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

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

export function IssueDetailModal({ issue, onClose, onEdit, onAddComment, onStatusChange }) {
  const drawerRef = useRef(null);
  const previousFocusRef = useRef(null);

  const [author, setAuthor] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    previousFocusRef.current = document.activeElement;
    const firstFocusable = drawerRef.current?.querySelector(FOCUSABLE_SELECTOR);
    firstFocusable?.focus();

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll(FOCUSABLE_SELECTOR);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [onClose]);

  async function handleCommentSubmit(e) {
    e.preventDefault();
    setError('');

    if (author.trim().length < 2) {
      setError('Author name must be at least 2 characters.');
      return;
    }
    if (body.trim().length < 2) {
      setError('Note must be at least 2 characters.');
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
    <div
      className="backdrop drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="drawer-panel" ref={drawerRef}>
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className={`priority-label priority-label-${issue.priority}`}>
              {PRIORITY_LABELS[issue.priority] || issue.priority}
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {CATEGORY_LABELS[issue.category] || issue.category}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onEdit(issue)}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn btn-icon"
              onClick={onClose}
              aria-label="Close details"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="drawer-body">
          <h2 id="detail-title" className="drawer-title">
            {issue.title}
          </h2>

          <p className="drawer-description">{issue.description}</p>

          <div className="drawer-meta-grid">
            <div>
              <span className="meta-label">Status</span>
              <select
                className="select"
                aria-label="Issue status"
                value={issue.status}
                onChange={(e) => onStatusChange(issue._id, e.target.value)}
              >
                <option value="open">Open</option>
                <option value="in_progress">In progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
            <div>
              <span className="meta-label">Assignee</span>
              <span className="meta-value">{issue.assignee || 'Unassigned'}</span>
            </div>
            <div>
              <span className="meta-label">Created</span>
              <span className="meta-value tabular">
                {new Date(issue.createdAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </div>

          {issue.tags?.length > 0 && (
            <div className="chips-wrap" style={{ marginBottom: '12px' }}>
              {issue.tags.map((tag) => (
                <span key={tag} className="tag-chip">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <hr className="divider" />

          <section aria-label="Triage notes">
            <h3 className="notes-heading tabular">
              Triage notes ({issue.comments?.length || 0})
            </h3>

            {issue.comments?.length ? (
              <ol className="timeline">
                {issue.comments.map((comment) => (
                  <li key={comment._id} className="timeline-item">
                    <div className="timeline-meta">
                      <strong>{comment.author}</strong>
                      <span className="tabular">
                        {new Date(comment.createdAt).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p>{comment.body}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="empty-notes">No triage notes yet.</p>
            )}
          </section>
        </div>

        <form onSubmit={handleCommentSubmit} className="drawer-footer" noValidate>
          {error && (
            <div className="alert-error" role="alert" style={{ marginBottom: '8px' }}>
              <span>{error}</span>
            </div>
          )}
          <div className="note-form-grid">
            <input
              type="text"
              className="input"
              placeholder="Your name"
              aria-label="Your name"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              maxLength={60}
              required
            />
            <input
              type="text"
              className="input"
              placeholder="Add a note..."
              aria-label="Note body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              maxLength={1000}
              required
            />
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Adding...' : 'Add note'}
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
