import { getAgeTone, getIssueAgeDays } from '../utils/issueHelpers.js';

export function AgeBadge({ createdAt, status }) {
  if (status === 'resolved') return null;

  const days = getIssueAgeDays(createdAt);
  const tone = getAgeTone(days);

  return (
    <span className={`age-badge age-${tone}`} title={`Open for ${days} days`}>
      {days}d
    </span>
  );
}
