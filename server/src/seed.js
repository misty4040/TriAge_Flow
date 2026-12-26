import 'dotenv/config';
import { connectDB, disconnectDB } from './config/db.js';
import { Issue } from './models/Issue.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/triageflow';

const SAMPLE_ISSUES = [
  {
    title: 'Login session expires prematurely on Safari',
    description:
      'Users on Safari 18 report being logged out after 5 minutes of inactivity even when refresh tokens are valid.',
    status: 'open',
    priority: 'critical',
    category: 'bug',
    assignee: 'Aarav',
    tags: ['auth', 'safari', 'cookies'],
    comments: [
      {
        author: 'Priya',
        body: 'Reproduced on macOS Safari. SameSite cookie attribute appears to be stripped on localhost HTTP.',
      },
    ],
  },
  {
    title: 'Add CSV export for filtered triage issues',
    description:
      'Engineering leads need a one-click CSV export of the currently filtered issue list for weekly sprint reviews.',
    status: 'in_progress',
    priority: 'medium',
    category: 'feature',
    assignee: 'Misty',
    tags: ['export', 'sprint', 'reporting'],
    comments: [],
  },
  {
    title: 'Optimize /api/issues search query with compound index',
    description:
      'Filtering by status and priority under 10k+ records should use a compound index to keep p95 latency under 30ms.',
    status: 'resolved',
    priority: 'high',
    category: 'improvement',
    assignee: 'Dev',
    tags: ['mongodb', 'performance'],
    comments: [
      {
        author: 'Dev',
        body: 'Added compound index on { status: 1, priority: 1, createdAt: -1 } and verified with explain().',
      },
    ],
  },
  {
    title: 'Rate limiter returns 500 instead of 429 on Redis timeout',
    description:
      'When the rate-limiter store is temporarily unreachable, middleware throws an unhandled rejection instead of failing open or returning 429.',
    status: 'open',
    priority: 'high',
    category: 'bug',
    assignee: 'Unassigned',
    tags: ['api', 'resilience'],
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
