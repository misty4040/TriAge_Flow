import { getIssueAgeDays } from '../utils/issueHelpers.js';

function BarChartCard({ title, total, rows, barClass = '' }) {
  return (
    <section className="insight-card">
      <div className="insight-card-header">
        <h3>{title}</h3>
        <span className="tabular" style={{ fontSize: '12px', color: 'var(--muted)' }}>
          {total} total
        </span>
      </div>
      <div className="bar-chart">
        {rows.map((row) => {
          const pct = total > 0 ? Math.round((row.count / total) * 100) : 0;
          return (
            <div key={row.label} className="bar-row">
              <div className="bar-label-row">
                <span>{row.label}</span>
                <span className="tabular">
                  {row.count} ({pct}%)
                </span>
              </div>
              <div className="bar-track">
                <div
                  className={`bar-fill ${row.toneClass || barClass}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function InsightsView({ allIssues, loading, onCopySummary, onExportCsv }) {
  if (loading) {
    return (
      <div className="insights-grid" aria-busy="true">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="insight-card">
            <div className="skeleton-bar" style={{ width: '40%', marginBottom: '14px' }} />
            <div className="skeleton-bar" style={{ height: '90px' }} />
          </div>
        ))}
      </div>
    );
  }

  const total = allIssues.length;
  const openCount = allIssues.filter((i) => i.status === 'open').length;
  const progressCount = allIssues.filter((i) => i.status === 'in_progress').length;
  const resolvedCount = allIssues.filter((i) => i.status === 'resolved').length;
  const resolutionRate = total > 0 ? Math.round((resolvedCount / total) * 100) : 0;

  const statusRows = [
    { label: 'Open', count: openCount, toneClass: 'bar-fill-violet' },
    { label: 'In progress', count: progressCount, toneClass: '' },
    { label: 'Resolved', count: resolvedCount, toneClass: 'bar-fill-violet' },
  ];

  const priorityRows = [
    { label: 'Critical', count: allIssues.filter((i) => i.priority === 'critical').length, toneClass: 'bar-fill-red' },
    { label: 'High', count: allIssues.filter((i) => i.priority === 'high').length, toneClass: 'bar-fill-violet' },
    { label: 'Medium', count: allIssues.filter((i) => i.priority === 'medium').length, toneClass: '' },
    { label: 'Low', count: allIssues.filter((i) => i.priority === 'low').length, toneClass: 'bar-fill-violet' },
  ];

  const categoryRows = [
    { label: 'Bug', count: allIssues.filter((i) => i.category === 'bug').length, toneClass: 'bar-fill-red' },
    { label: 'Feature', count: allIssues.filter((i) => i.category === 'feature').length, toneClass: '' },
    { label: 'Improvement', count: allIssues.filter((i) => i.category === 'improvement').length, toneClass: 'bar-fill-violet' },
    { label: 'Chore', count: allIssues.filter((i) => i.category === 'chore').length, toneClass: 'bar-fill-violet' },
  ];

  const unresolved = allIssues.filter((i) => i.status !== 'resolved');
  const ageFresh = unresolved.filter((i) => getIssueAgeDays(i.createdAt) < 3).length;
  const ageMedium = unresolved.filter((i) => {
    const d = getIssueAgeDays(i.createdAt);
    return d >= 3 && d <= 7;
  }).length;
  const ageStale = unresolved.filter((i) => getIssueAgeDays(i.createdAt) > 7).length;

  const ageRows = [
    { label: 'Under 3 days', count: ageFresh, toneClass: '' },
    { label: '3–7 days', count: ageMedium, toneClass: 'bar-fill-violet' },
    { label: 'Over 7 days', count: ageStale, toneClass: 'bar-fill-red' },
  ];

  return (
    <div>
      <div className="section-header">
        <h1 className="section-heading">Sprint insights</h1>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onCopySummary}>
            Copy sprint summary
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onExportCsv}>
            Export CSV
          </button>
        </div>
      </div>

      <div className="insights-grid" style={{ marginBottom: '14px' }}>
        <section className="insight-card">
          <div className="insight-card-header">
            <h3>Resolution rate</h3>
            <span className="tabular" style={{ fontSize: '12px', color: 'var(--muted)' }}>
              {resolvedCount} of {total}
            </span>
          </div>
          <div className="insight-big-num">{resolutionRate}%</div>
          <div className="bar-track" style={{ marginTop: '12px' }}>
            <div className="bar-fill" style={{ width: `${resolutionRate}%` }} />
          </div>
        </section>

        <BarChartCard title="Age of open issues" total={unresolved.length} rows={ageRows} />
      </div>

      <div className="insights-grid">
        <BarChartCard title="By status" total={total} rows={statusRows} />
        <BarChartCard title="By priority" total={total} rows={priorityRows} />
        <BarChartCard title="By category" total={total} rows={categoryRows} />
      </div>
    </div>
  );
}
