import { useState } from 'react';
import { AgeBadge } from './AgeBadge.jsx';

const COLUMNS = [
  { id: 'open', label: 'Open' },
  { id: 'in_progress', label: 'In progress' },
  { id: 'resolved', label: 'Resolved' },
];

export function BoardView({ issues, loading, onSelectIssue, onStatusChange, onNewIssue }) {
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState('');

  if (loading) {
    return (
      <div className="board-grid" aria-busy="true">
        {COLUMNS.map((col) => (
          <div key={col.id} className={`board-col board-col-${col.id}`}>
            <div className="board-col-header">
              <h2 className="board-col-title">{col.label}</h2>
            </div>
            <div className="board-col-cards">
              <div className="skeleton-bar" style={{ height: '64px' }} />
              <div className="skeleton-bar" style={{ height: '64px' }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="section-header">
        <h1 className="section-heading">Sprint board</h1>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onNewIssue}>
          New issue
        </button>
      </div>

      <div className="board-grid">
        {COLUMNS.map((col) => {
          const colIssues = issues.filter((i) => i.status === col.id);
          return (
            <section
              key={col.id}
              className={`board-col board-col-${col.id} ${dragOverCol === col.id ? 'is-drag-over' : ''}`}
              aria-label={`${col.label} column`}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverCol !== col.id) setDragOverCol(col.id);
              }}
              onDragLeave={() => setDragOverCol('')}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverCol('');
                const droppedId = e.dataTransfer.getData('text/plain') || draggedId;
                setDraggedId(null);
                if (!droppedId) return;
                const issue = issues.find((i) => i._id === droppedId);
                if (issue && issue.status !== col.id) {
                  onStatusChange(issue._id, col.id);
                }
              }}
            >
              <div className="board-col-header">
                <h2 className="board-col-title">{col.label}</h2>
                <span className="board-col-count tabular">{colIssues.length}</span>
              </div>

              <div className="board-col-cards">
                {colIssues.length === 0 ? (
                  <p style={{ margin: '12px 4px', fontSize: '12px', color: 'var(--muted)' }}>
                    No issues in {col.label.toLowerCase()}.
                  </p>
                ) : (
                  colIssues.map((issue) => (
                    <article
                      key={issue._id}
                      className={`kanban-card priority-${issue.priority}`}
                      draggable
                      onDragStart={(e) => {
                        setDraggedId(issue._id);
                        e.dataTransfer.setData('text/plain', issue._id);
                      }}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setDragOverCol('');
                      }}
                    >
                      <div className="kanban-card-top">
                        <span className={`priority-label priority-label-${issue.priority}`}>
                          {issue.priority}
                        </span>
                        <AgeBadge createdAt={issue.createdAt} status={issue.status} />
                      </div>

                      <button
                        type="button"
                        className="issue-title-btn"
                        style={{ whiteSpace: 'normal' }}
                        onClick={() => onSelectIssue(issue)}
                      >
                        {issue.title}
                      </button>

                      <div className="kanban-card-footer">
                        <span>{issue.assignee || 'Unassigned'}</span>
                        <select
                          className="select"
                          aria-label={`Change status for ${issue.title}`}
                          value={issue.status}
                          onChange={(e) => onStatusChange(issue._id, e.target.value)}
                        >
                          <option value="open">Open</option>
                          <option value="in_progress">In progress</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
