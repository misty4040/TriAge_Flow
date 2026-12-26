export function StatsBar({ stats, activeStatus, onSelectStatus }) {
  const segments = [
    { key: '', label: 'Total', value: stats.total, tone: 'neutral' },
    { key: 'open', label: 'Open', value: stats.open, tone: 'open' },
    { key: 'in_progress', label: 'In progress', value: stats.in_progress, tone: 'progress' },
    { key: 'resolved', label: 'Resolved', value: stats.resolved, tone: 'resolved' },
    {
      key: 'critical_open',
      label: 'Critical open',
      value: stats.criticalOpen,
      tone: 'critical',
      clickable: false,
    },
  ];

  return (
    <section className="stats-strip" aria-label="Issue summary">
      {segments.map((segment) => {
        const isClickable = segment.clickable !== false;
        const isActive = isClickable && activeStatus === segment.key;
        return (
          <button
            key={segment.key}
            type="button"
            disabled={!isClickable}
            onClick={() => isClickable && onSelectStatus(segment.key)}
            aria-pressed={isClickable ? isActive : undefined}
            className={`stat-segment stat-${segment.tone} ${isActive ? 'is-active' : ''}`}
          >
            <span className="stat-label">{segment.label}</span>
            <span className="stat-value tabular">{segment.value}</span>
          </button>
        );
      })}
    </section>
  );
}
