import { useEffect, useRef, useState } from 'react';
import { AgeBadge } from './AgeBadge.jsx';

function isTypingTarget(target) {
  if (!target) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

export function TriageMode({
  openIssues,
  onClose,
  onUpdateIssue,
  onAddComment,
}) {
  const [index, setIndex] = useState(0);
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [author, setAuthor] = useState('');
  const [body, setBody] = useState('');
  const [noteError, setNoteError] = useState('');
  const [busy, setBusy] = useState(false);

  const noteAuthorRef = useRef(null);

  const safeIndex = Math.min(index, Math.max(0, openIssues.length - 1));
  const current = openIssues[safeIndex];

  useEffect(() => {
    if (showNoteForm) {
      noteAuthorRef.current?.focus();
    }
  }, [showNoteForm]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (showNoteForm) {
          setShowNoteForm(false);
        } else {
          onClose();
        }
        return;
      }

      if (isTypingTarget(e.target) || !current) return;

      const key = e.key.toLowerCase();
      if (key === '1') {
        e.preventDefault();
        onUpdateIssue(current._id, { priority: 'low' });
      } else if (key === '2') {
        e.preventDefault();
        onUpdateIssue(current._id, { priority: 'medium' });
      } else if (key === '3') {
        e.preventDefault();
        onUpdateIssue(current._id, { priority: 'high' });
      } else if (key === '4') {
        e.preventDefault();
        onUpdateIssue(current._id, { priority: 'critical' });
      } else if (key === 's') {
        e.preventDefault();
        onUpdateIssue(current._id, { status: 'in_progress' });
      } else if (key === 'r') {
        e.preventDefault();
        onUpdateIssue(current._id, { status: 'resolved' });
      } else if (key === 'n') {
        e.preventDefault();
        setShowNoteForm(true);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIndex((prev) => Math.min(openIssues.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIndex((prev) => Math.max(0, prev - 1));
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [current, openIssues.length, showNoteForm, onClose, onUpdateIssue]);

  async function handleNoteSubmit(e) {
    e.preventDefault();
    setNoteError('');
    if (author.trim().length < 2 || body.trim().length < 2) {
      setNoteError('Enter both your name and a note (min 2 chars each).');
      return;
    }
    setBusy(true);
    try {
      await onAddComment(current._id, { author: author.trim(), body: body.trim() });
      setBody('');
      setShowNoteForm(false);
    } catch (err) {
      setNoteError(err.message || 'Failed to add note.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="triage-overlay" role="dialog" aria-modal="true" aria-label="Triage mode">
      <header className="triage-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="brand-dot" aria-hidden="true" />
          <strong style={{ fontFamily: 'var(--font-display)' }}>Triage mode</strong>
          <span className="triage-progress tabular">
            {openIssues.length ? `${safeIndex + 1} of ${openIssues.length}` : '0 of 0'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={safeIndex <= 0}
            onClick={() => setIndex((p) => Math.max(0, p - 1))}
          >
            ← Prev
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={safeIndex >= openIssues.length - 1}
            onClick={() => setIndex((p) => Math.min(openIssues.length - 1, p + 1))}
          >
            Next →
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            Exit (Esc)
          </button>
        </div>
      </header>

      <main className="triage-body">
        {!current ? (
          <div className="state-panel">
            <p>All open issues have been triaged.</p>
            <button type="button" className="btn btn-cyan btn-sm" onClick={onClose}>
              Return to dashboard
            </button>
          </div>
        ) : (
          <div className="triage-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className={`priority-label priority-label-${current.priority}`}>
                  {current.priority}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{current.category}</span>
                <AgeBadge createdAt={current.createdAt} status={current.status} />
              </div>
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                Assignee: {current.assignee || 'Unassigned'}
              </span>
            </div>

            <h2 className="drawer-title" style={{ fontSize: '22px', marginBottom: '12px' }}>
              {current.title}
            </h2>
            <p className="drawer-description">{current.description}</p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '18px' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onUpdateIssue(current._id, { status: 'in_progress' })}
              >
                Start work (S)
              </button>
              <button
                type="button"
                className="btn btn-cyan btn-sm"
                onClick={() => onUpdateIssue(current._id, { status: 'resolved' })}
              >
                Resolve (R)
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowNoteForm((p) => !p)}
              >
                Add note (N)
              </button>
            </div>

            {showNoteForm && (
              <form onSubmit={handleNoteSubmit} style={{ marginTop: '16px' }}>
                {noteError && <div className="alert-error">{noteError}</div>}
                <div className="note-form-grid">
                  <input
                    ref={noteAuthorRef}
                    type="text"
                    className="input"
                    placeholder="Your name"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                  />
                  <input
                    type="text"
                    className="input"
                    placeholder="Triage note..."
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                  />
                  <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
                    {busy ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </main>

      <footer className="triage-footer">
        <span><kbd className="kbd">1–4</kbd> Low / Med / High / Critical</span>
        <span><kbd className="kbd">S</kbd> Start work</span>
        <span><kbd className="kbd">R</kbd> Resolve</span>
        <span><kbd className="kbd">N</kbd> Note</span>
        <span><kbd className="kbd">←/→</kbd> Navigate</span>
        <span><kbd className="kbd">Esc</kbd> Exit</span>
      </footer>
    </div>
  );
}
