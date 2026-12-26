import 'dotenv/config';
import { connectDB, disconnectDB } from './config/db.js';
import { Issue } from './models/Issue.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/triageflow';

const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

const SAMPLE_ISSUES = [
  {
    title: 'Login session expires prematurely on Safari 18',
    description:
      'Users on Safari 18 report being logged out after 5 minutes of inactivity even when refresh tokens are valid.',
    status: 'open',
    priority: 'critical',
    category: 'bug',
    assignee: 'Aarav',
    tags: ['auth', 'safari', 'cookies'],
    createdAt: daysAgo(9),
    comments: [
      {
        author: 'Priya',
        body: 'Reproduced on macOS Safari. SameSite cookie attribute appears to be stripped on localhost HTTP.',
      },
    ],
  },
  {
    title: 'Payment webhook signature check fails under burst traffic',
    description:
      'Stripe webhook verification returns 400 intermittently when 50+ concurrent events arrive within 2 seconds.',
    status: 'open',
    priority: 'critical',
    category: 'bug',
    assignee: 'Rohan',
    tags: ['payments', 'webhooks', 'security'],
    createdAt: daysAgo(5),
    comments: [
      {
        author: 'Rohan',
        body: 'Raw body middleware order looks suspect when compression is enabled.',
      },
    ],
  },
  {
    title: 'MongoDB connection pool exhaustion during report export',
    description:
      'Concurrent CSV exports hold connections open too long and block health checks on the API container.',
    status: 'in_progress',
    priority: 'critical',
    category: 'bug',
    assignee: 'Misty',
    tags: ['mongodb', 'performance', 'api'],
    createdAt: daysAgo(2),
    comments: [
      {
        author: 'Misty',
        body: 'Switching export query to a lean cursor with batchSize 100.',
      },
    ],
  },
  {
    title: 'Rate limiter returns 500 instead of 429 on store timeout',
    description:
      'When the rate-limiter store is temporarily unreachable, middleware throws an unhandled rejection instead of failing open or returning 429.',
    status: 'open',
    priority: 'high',
    category: 'bug',
    assignee: 'Unassigned',
    tags: ['api', 'resilience'],
    createdAt: daysAgo(8),
    comments: [],
  },
  {
    title: 'Keyboard focus lost when closing slide-over drawer',
    description:
      'Screen reader and keyboard users are returned to document.body instead of the row button that opened the drawer.',
    status: 'open',
    priority: 'high',
    category: 'improvement',
    assignee: 'Priya',
    tags: ['a11y', 'keyboard', 'ui'],
    createdAt: daysAgo(4),
    comments: [],
  },
  {
    title: 'Add bulk status update endpoint for sprint cleanup',
    description:
      'Allow closing multiple stale chore issues in one atomic request at the end of each sprint.',
    status: 'in_progress',
    priority: 'high',
    category: 'feature',
    assignee: 'Dev',
    tags: ['api', 'sprint'],
    createdAt: daysAgo(1),
    comments: [],
  },
  {
    title: 'Add CSV export for filtered triage issues',
    description:
      'Engineering leads need a one-click CSV export of the currently filtered issue list for weekly sprint reviews.',
    status: 'resolved',
    priority: 'medium',
    category: 'feature',
    assignee: 'Misty',
    tags: ['export', 'sprint', 'reporting'],
    createdAt: daysAgo(6),
    comments: [
      {
        author: 'Misty',
        body: 'Implemented client-side CSV builder with proper quote escaping.',
      },
    ],
  },
  {
    title: 'Debounce search input to reduce redundant API calls',
    description:
      'Typing quickly in the top search bar triggers overlapping fetch requests and causes stale results to flicker.',
    status: 'resolved',
    priority: 'medium',
    category: 'improvement',
    assignee: 'Aarav',
    tags: ['react', 'search'],
    createdAt: daysAgo(5),
    comments: [],
  },
  {
    title: 'Standardize 400 validation error format across controllers',
    description:
      'Ensure Mongoose ValidationError and invalid ObjectId responses always return { error, details }.',
    status: 'open',
    priority: 'medium',
    category: 'improvement',
    assignee: 'Dev',
    tags: ['express', 'validation'],
    createdAt: daysAgo(3),
    comments: [],
  },
  {
    title: 'Support saved filter presets in browser storage',
    description:
      'Developers want quick one-click presets for "My critical bugs" and "Unassigned open".',
    status: 'in_progress',
    priority: 'medium',
    category: 'feature',
    assignee: 'Priya',
    tags: ['ux', 'filters'],
    createdAt: daysAgo(1),
    comments: [],
  },
  {
    title: 'Upgrade ESLint and Node test runner config',
    description:
      'Standardize linting rules across client and server workspaces and document test commands in README.',
    status: 'open',
    priority: 'low',
    category: 'chore',
    assignee: 'Misty',
    tags: ['dx', 'tooling'],
    createdAt: daysAgo(10),
    comments: [],
  },
  {
    title: 'Clean up unused CSS variables from legacy prototype',
    description:
      'Remove deprecated light-theme color tokens and verify contrast ratios across all badges.',
    status: 'resolved',
    priority: 'low',
    category: 'chore',
    assignee: 'Misty',
    tags: ['css', 'cleanup'],
    createdAt: daysAgo(4),
    comments: [],
  },
  {
    title: 'Document Render and Vercel deployment env variables',
    description:
      'Add clear examples for CLIENT_ORIGIN, MONGODB_URI, and VITE_API_BASE in README.',
    status: 'resolved',
    priority: 'low',
    category: 'chore',
    assignee: 'Aarav',
    tags: ['docs', 'deploy'],
    createdAt: daysAgo(2),
    comments: [],
  },
  {
    title: 'Show empty state CTA when no issues match active filters',
    description:
      'Instead of a blank table, display a helpful message with a one-click Reset button.',
    status: 'open',
    priority: 'low',
    category: 'improvement',
    assignee: 'Unassigned',
    tags: ['ui', 'empty-state'],
    createdAt: daysAgo(0),
    comments: [],
  },
];

async function runSeed() {
  try {
    await connectDB(MONGODB_URI);
    const force = process.argv.includes('--force');

    if (force) {
      await Issue.deleteMany({});
    }

    const existingCount = await Issue.countDocuments();
    if (existingCount > 0 && !force) {
      console.log(`Database already has ${existingCount} issues. Pass --force to reset.`);
    } else {
      await Issue.insertMany(SAMPLE_ISSUES);
      console.log(`Seeded ${SAMPLE_ISSUES.length} sample issues.`);
    }
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

runSeed();
