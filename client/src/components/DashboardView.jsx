import { TriageRadar } from './TriageRadar.jsx';
import { StatsBar } from './StatsBar.jsx';
import { IssueCard } from './IssueCard.jsx';

export function DashboardView({
  allIssues,
  stats,
  loading,
  onStartTriage,
  onSelectIssue,
  onStatusChange,
  onEdit,
  onDelete,
  onGoToListWithStatus,
  onNewIssue,
}) {
  const openIssues = allIssues
    .filter((i) => i.status === 'open')
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  const oldestFive = openIssues.slice(0, 5);
  const criticalCount = stats.criticalOpen || 0;

  let headline = 'All critical issues are resolved.';
  if (criticalCount === 1) {
    headline = '1 critical issue needs attention.';
  } else if (criticalCount > 1) {
    headline = `${criticalCount} critical issues need attention.`;
  } else if (stats.open > 0) {
    headline = `${stats.open} open ${stats.open === 1 ? 'issue' : 'issues'} ready for triage.`;
  }

  return (
    <div>
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="hero-eyebrow">Live triage radar</p>
          <h1 className="hero-title">{headline}</h1>
          <p className="hero-sub">
            Critical issues orbit near the core in red; high-priority items sit in the outer violet ring.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-cyan"
              onClick={onStartTriage}
              disabled={openIssues.length === 0}
            >
              Start triage ({openIssues.length})
            </button>
            <button type="button" className="btn btn-secondary" onClick={onNewIssue}>
              New issue
            </button>
          </div>
        </div>

        <TriageRadar issues={allIssues} onSelectIssue={onSelectIssue} />
      </section>

      <StatsBar
        stats={stats}
        activeStatus=""
        onSelectStatus={(status) => onGoToListWithStatus(status)}
      />

      <div className="section-header">
        <h2 className="section-heading">Oldest open issues</h2>
        {openIssues.length > 5 && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onGoToListWithStatus('open')}
          >
            View all {openIssues.length} open
          </button>
        )}
      </div>

      {loading ? (
        <div className="issue-list" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton-row">
              <div className="skeleton-bar" style={{ width: '58%' }} />
              <div className="skeleton-bar" style={{ width: '90px', height: '24px' }} />
            </div>
          ))}
        </div>
      ) : oldestFive.length === 0 ? (
        <div className="state-panel">
          <p>{stats.total === 0 ? 'No issues yet' : 'No open issues in the queue.'}</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={onNewIssue}>
            New issue
          </button>
        </div>
      ) : (
        <div className="issue-list">
          {oldestFive.map((issue) => (
            <IssueCard
              key={issue._id}
              issue={issue}
              onSelect={onSelectIssue}
              onStatusChange={onStatusChange}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
