import { useState } from 'react';

export function IssueFormModal({ initialIssue, onClose, onSubmit }) {
  const isEditing = Boolean(initialIssue);

  const [title, setTitle] = useState(initialIssue?.title || '');
  const [description, setDescription] = useState(initialIssue?.description || '');
  const [priority, setPriority] = useState(initialIssue?.priority || 'medium');
  const [category, setCategory] = useState(initialIssue?.category || 'bug');
  const [status, setStatus] = useState(initialIssue?.status || 'open');
  const [assignee, setAssignee] = useState(
    initialIssue?.assignee && initialIssue.assignee !== 'Unassigned' ? initialIssue.assignee : ''
  );
  const [tagsInput, setTagsInput] = useState(initialIssue?.tags?.join(', ') || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (trimmedTitle.length < 3) {
      setError('Title must be at least 3 characters.');
      return;
    }
    if (trimmedDescription.length < 5) {
      setError('Description must be at least 5 characters.');
      return;
    }

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    if (tags.length > 8) {
      setError('Please enter at most 8 tags.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: trimmedTitle,
        description: trimmedDescription,
        priority,
        category,
        status,
        assignee: assignee.trim() || 'Unassigned',
        tags,
      });
    } catch (err) {
      setError(err.message || 'Failed to save issue.');
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="issue-form-title">
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="issue-form-title">{isEditing ? 'Edit Issue' : 'Log New Issue'}</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close">
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-stack">
          {error && <div className="alert alert-error">{error}</div>}

          <label className="field">
            <span>Title *</span>
            <input
              type="text"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Session cookie dropped on Safari"
              maxLength={140}
              required
            />
          </label>

          <label className="field">
            <span>Description *</span>
            <textarea
              className="textarea"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Steps to reproduce, expected vs. actual behavior, or acceptance criteria..."
              maxLength={2000}
              required
            />
          </label>

          <div className="form-row">
            <label className="field">
              <span>Priority</span>
              <select className="select" value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </label>

            <label className="field">
              <span>Category</span>
              <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="bug">Bug</option>
                <option value="feature">Feature</option>
                <option value="improvement">Improvement</option>
                <option value="chore">Chore</option>
              </select>
            </label>

            {isEditing && (
              <label className="field">
                <span>Status</span>
                <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </label>
            )}
          </div>

          <div className="form-row">
            <label className="field">
              <span>Assignee</span>
              <input
                type="text"
                className="input"
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                placeholder="Unassigned"
                maxLength={60}
              />
            </label>

            <label className="field">
              <span>Tags (comma-separated)</span>
              <input
                type="text"
                className="input"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="auth, api, frontend"
              />
            </label>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Issue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
