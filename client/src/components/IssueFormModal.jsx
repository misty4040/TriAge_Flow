import { useEffect, useRef, useState } from 'react';

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function IssueFormModal({ initialIssue, onClose, onSubmit }) {
  const isEditing = Boolean(initialIssue);
  const panelRef = useRef(null);
  const previousFocusRef = useRef(null);

  const [title, setTitle] = useState(initialIssue?.title || '');
  const [description, setDescription] = useState(initialIssue?.description || '');
  const [status, setStatus] = useState(initialIssue?.status || 'open');
  const [priority, setPriority] = useState(initialIssue?.priority || 'medium');
  const [category, setCategory] = useState(initialIssue?.category || 'bug');
  const [assignee, setAssignee] = useState(
    initialIssue?.assignee && initialIssue.assignee !== 'Unassigned' ? initialIssue.assignee : ''
  );
  const [tags, setTags] = useState(initialIssue?.tags || []);
  const [tagDraft, setTagDraft] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    previousFocusRef.current = document.activeElement;
    const firstInput = panelRef.current?.querySelector('input, textarea, select, button');
    firstInput?.focus();

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll(FOCUSABLE_SELECTOR);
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

  function commitTags(rawText) {
    const incoming = rawText
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
    if (!incoming.length) return tags;

    const merged = [...new Set([...tags, ...incoming])];
    if (merged.length > 8) {
      setFieldErrors((prev) => ({ ...prev, tags: 'Maximum 8 tags allowed.' }));
      return merged.slice(0, 8);
    }
    setFieldErrors((prev) => ({ ...prev, tags: '' }));
    return merged;
  }

  function handleTagKeyDown(e) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (!tagDraft.trim()) return;
      const next = commitTags(tagDraft);
      setTags(next);
      setTagDraft('');
    } else if (e.key === 'Backspace' && !tagDraft && tags.length > 0) {
      setTags(tags.slice(0, -1));
      setFieldErrors((prev) => ({ ...prev, tags: '' }));
    }
  }

  function removeTag(target) {
    setTags((prev) => prev.filter((t) => t !== target));
    setFieldErrors((prev) => ({ ...prev, tags: '' }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');

    const errors = {};
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (trimmedTitle.length < 3 || trimmedTitle.length > 140) {
      errors.title = 'Title must be between 3 and 140 characters.';
    }
    if (trimmedDescription.length < 5 || trimmedDescription.length > 2000) {
      errors.description = 'Description must be between 5 and 2000 characters.';
    }

    const finalTags = tagDraft.trim() ? commitTags(tagDraft) : tags;
    if (finalTags.length > 8) {
      errors.tags = 'Maximum 8 tags allowed.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      await onSubmit({
        title: trimmedTitle,
        description: trimmedDescription,
        status,
        priority,
        category,
        assignee: assignee.trim() || 'Unassigned',
        tags: finalTags,
      });
    } catch (err) {
      setServerError(err.message || 'Failed to save issue.');
      setSubmitting(false);
    }
  }

  return (
    <div
      className="backdrop modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="issue-form-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" ref={panelRef}>
        <div className="modal-header">
          <h2 id="issue-form-title">{isEditing ? 'Edit issue' : 'New issue'}</h2>
          <button
            type="button"
            className="btn btn-icon"
            onClick={onClose}
            aria-label="Close modal"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-stack" noValidate>
          {serverError && (
            <div className="alert-error" role="alert">
              <span>{serverError}</span>
            </div>
          )}

          <label className="field">
            <span className="field-head">
              <span>Title</span>
              <span className={`char-counter ${title.trim().length > 140 ? 'is-invalid' : ''}`}>
                {title.trim().length}/140
              </span>
            </span>
            <input
              type="text"
              className="input"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (fieldErrors.title) setFieldErrors((p) => ({ ...p, title: '' }));
              }}
              placeholder="e.g., Session cookie dropped on Safari"
              maxLength={140}
              required
            />
            {fieldErrors.title && <span className="field-error">{fieldErrors.title}</span>}
          </label>

          <label className="field">
            <span className="field-head">
              <span>Description</span>
              <span className={`char-counter ${description.trim().length > 2000 ? 'is-invalid' : ''}`}>
                {description.trim().length}/2000
              </span>
            </span>
            <textarea
              className="textarea"
              rows={4}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (fieldErrors.description) setFieldErrors((p) => ({ ...p, description: '' }));
              }}
              placeholder="Steps to reproduce, expected vs. actual behavior, or acceptance criteria..."
              maxLength={2000}
              required
            />
            {fieldErrors.description && (
              <span className="field-error">{fieldErrors.description}</span>
            )}
          </label>

          <div className="form-row">
            <label className="field">
              <span className="field-head"><span>Status</span></span>
              <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="open">Open</option>
                <option value="in_progress">In progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </label>

            <label className="field">
              <span className="field-head"><span>Priority</span></span>
              <select className="select" value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </label>

            <label className="field">
              <span className="field-head"><span>Category</span></span>
              <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="bug">Bug</option>
                <option value="feature">Feature</option>
                <option value="improvement">Improvement</option>
                <option value="chore">Chore</option>
              </select>
            </label>
          </div>

          <div className="form-row">
            <label className="field">
              <span className="field-head"><span>Assignee</span></span>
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
              <span className="field-head">
                <span>Tags</span>
                <span className="char-counter">{tags.length}/8</span>
              </span>
              <input
                type="text"
                className="input"
                value={tagDraft}
                onChange={(e) => setTagDraft(e.target.value)}
                onKeyDown={handleTagKeyDown}
                onBlur={() => {
                  if (tagDraft.trim()) {
                    setTags(commitTags(tagDraft));
                    setTagDraft('');
                  }
                }}
                placeholder="Press Enter or comma to add"
                disabled={tags.length >= 8}
              />
            </label>
          </div>

          {tags.length > 0 && (
            <div className="chips-wrap" aria-label="Selected tags">
              {tags.map((tag) => (
                <span key={tag} className="tag-chip">
                  #{tag}
                  <button
                    type="button"
                    className="tag-remove-btn"
                    onClick={() => removeTag(tag)}
                    aria-label={`Remove tag ${tag}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
          {fieldErrors.tags && <span className="field-error">{fieldErrors.tags}</span>}

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : isEditing ? 'Save changes' : 'Create issue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
