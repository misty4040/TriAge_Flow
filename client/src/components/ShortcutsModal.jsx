import { useEffect, useRef } from 'react';

export function ShortcutsModal({ onClose }) {
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    previousFocusRef.current = document.activeElement;
    closeBtnRef.current?.focus();

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [onClose]);

  return (
    <div
      className="backdrop modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" style={{ maxWidth: '440px' }}>
        <div className="modal-header">
          <h2 id="shortcuts-title">Keyboard shortcuts</h2>
          <button
            ref={closeBtnRef}
            type="button"
            className="btn btn-icon"
            onClick={onClose}
            aria-label="Close shortcuts"
          >
            ×
          </button>
        </div>

        <div className="shortcut-grid">
          <kbd className="kbd">⌘K / Ctrl+K</kbd><span>Open command palette</span>
          <kbd className="kbd">?</kbd><span>Show keyboard shortcuts</span>
          <kbd className="kbd">Esc</kbd><span>Close dialog, drawer, or triage mode</span>
          <kbd className="kbd">1 – 4</kbd><span>Triage mode: set priority (Low to Critical)</span>
          <kbd className="kbd">S</kbd><span>Triage mode: mark In progress</span>
          <kbd className="kbd">R</kbd><span>Triage mode: mark Resolved</span>
          <kbd className="kbd">N</kbd><span>Triage mode: add a triage note</span>
          <kbd className="kbd">← / →</kbd><span>Triage mode: previous / next issue</span>
        </div>
      </div>
    </div>
  );
}
