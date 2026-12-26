export function StatsBar({ stats, activeStatus, onSelectStatus }) {
  const cards = [
    { key: '', label: 'Total Issues', value: stats.total, tone: 'neutral' },
    { key: 'open', label: 'Open', value: stats.open, tone: 'open' },
    { key: 'in_progress', label: 'In Progress', value: stats.in_progress, tone: 'progress' },
    { key: 'resolved', label: 'Resolved', value: stats.resolved, tone: 'resolved' },
    {
      key: 'critical_hint',
      label: 'Critical Active',
      value: stats.criticalOpen,
      tone: 'critical',
      clickable: false,
    },
  ];

  return (
    <section className="stats-grid" aria-label="Issue summary">
      {cards.map((card) => {
        const isClickable = card.clickable !== false;
        const isActive = isClickable && activeStatus === card.key;
        return (
          <button
            key={card.key}
            type="button"
            disabled={!isClickable}
            onClick={() => isClickable && onSelectStatus(card.key)}
            className={`stat-card stat-${card.tone} ${isActive ? 'is-active' : ''}`}
          >
            <span className="stat-label">{card.label}</span>
            <span className="stat-value">{card.value}</span>
          </button>
        );
      })}
    </section>
  );
}
