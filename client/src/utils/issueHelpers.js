import { fetchIssues } from '../api/issuesApi.js';

/**
 * Fetch all issues across all pages for full-dataset views (Insights, Board, Triage).
 */
export async function fetchAllIssues(extraParams = {}) {
  const first = await fetchIssues({ ...extraParams, page: 1, limit: 50 });
  const items = [...(first.items || [])];
  const totalPages = first.pagination?.totalPages || 1;

  if (totalPages > 1) {
    const restRequests = [];
    for (let page = 2; page <= totalPages; page += 1) {
      restRequests.push(fetchIssues({ ...extraParams, page, limit: 50 }));
    }
    const restResults = await Promise.all(restRequests);
    for (const res of restResults) {
      if (Array.isArray(res.items)) {
        items.push(...res.items);
      }
    }
  }

  return items;
}

/**
 * Deterministic polar coordinates on the 360x360 radar SVG derived from issue._id.
 */
export function getRadarPosition(issue) {
  const id = String(issue._id || '');
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }

  const angleRad = ((hash % 360) * Math.PI) / 180;
  const isCritical = issue.priority === 'critical';
  // Critical near center (28..76), High further out (96..152)
  const minR = isCritical ? 28 : 96;
  const span = isCritical ? 48 : 56;
  const radius = minR + ((hash >> 8) % span);

  return {
    cx: 180 + Math.cos(angleRad) * radius,
    cy: 180 + Math.sin(angleRad) * radius,
  };
}

/**
 * Calculate age in whole days from createdAt.
 */
export function getIssueAgeDays(createdAt) {
  const createdMs = new Date(createdAt).getTime();
  if (Number.isNaN(createdMs)) return 0;
  const diffMs = Math.max(0, Date.now() - createdMs);
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

export function getAgeTone(days) {
  if (days < 3) return 'fresh';
  if (days <= 7) return 'aging';
  return 'stale';
}

/**
 * Export issues as a downloadable CSV file.
 */
export function exportIssuesToCsv(issues) {
  const headers = ['ID', 'Title', 'Status', 'Priority', 'Category', 'Assignee', 'Tags', 'Notes', 'CreatedAt'];
  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = issues.map((issue) => [
    issue._id,
    issue.title,
    issue.status,
    issue.priority,
    issue.category,
    issue.assignee || 'Unassigned',
    (issue.tags || []).join('; '),
    issue.comments?.length || 0,
    issue.createdAt,
  ]);

  const csv = [headers, ...rows].map((row) => row.map(escapeCell).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `triageflow-issues-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generate a Markdown sprint summary from current issues & stats.
 */
export function buildSprintSummaryMarkdown(issues, stats) {
  const criticalOpen = issues.filter(
    (i) => i.priority === 'critical' && i.status !== 'resolved'
  );
  const inProgress = issues.filter((i) => i.status === 'in_progress');
  const resolutionRate = stats.total
    ? Math.round((stats.resolved / stats.total) * 100)
    : 0;

  const lines = [
    `# TriageFlow Sprint Summary (${new Date().toISOString().slice(0, 10)})`,
    '',
    `- **Total:** ${stats.total} | **Open:** ${stats.open} | **In progress:** ${stats.in_progress} | **Resolved:** ${stats.resolved} (${resolutionRate}%)`,
    `- **Critical open:** ${stats.criticalOpen}`,
    '',
    '## Critical attention',
    ...(criticalOpen.length
      ? criticalOpen.map(
          (i) => `- **[${i.status}]** ${i.title} (${i.assignee || 'Unassigned'}, ${getIssueAgeDays(i.createdAt)}d)`
        )
      : ['- None']),
    '',
    '## In progress',
    ...(inProgress.length
      ? inProgress.map(
          (i) => `- **[${i.priority}]** ${i.title} (${i.assignee || 'Unassigned'})`
        )
      : ['- None']),
  ];

  return lines.join('\n');
}
