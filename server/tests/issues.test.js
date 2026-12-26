import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import { Issue } from '../src/models/Issue.js';

const TEST_MONGODB_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/triageflow_test';

let server;
let baseUrl;

before(async () => {
  await connectDB(TEST_MONGODB_URI);
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

beforeEach(async () => {
  await Issue.deleteMany({});
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await Issue.deleteMany({});
  await disconnectDB();
});

describe('TriageFlow API', () => {
  it('GET /api/health reports connected database', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.status, 'ok');
    assert.equal(body.database, 'connected');
  });

  it('POST /api/issues creates an issue and normalizes tags', async () => {
    const res = await fetch(`${baseUrl}/api/issues`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Fix OAuth callback redirect',
        description: 'OAuth callback drops query parameters when redirecting to dashboard.',
        priority: 'high',
        category: 'bug',
        assignee: 'Misty',
        tags: [' Auth ', 'oauth', 'AUTH'],
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.ok(body._id);
    assert.equal(body.status, 'open');
    assert.deepEqual(body.tags, ['auth', 'oauth']);
  });

  it('POST /api/issues rejects invalid payloads with 400', async () => {
    const res = await fetch(`${baseUrl}/api/issues`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'ab',
        description: 'Too short',
        priority: 'urgent',
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.ok(body.error);
  });

  it('GET /api/issues filters by query/status and sorts by priority', async () => {
    await Issue.insertMany([
      {
        title: 'Low priority chore',
        description: 'Clean up unused dev scripts in workspace.',
        priority: 'low',
        status: 'open',
        category: 'chore',
      },
      {
        title: 'Critical auth outage',
        description: 'Token verification fails for all SSO logins.',
        priority: 'critical',
        status: 'open',
        category: 'bug',
      },
      {
        title: 'Resolved feature',
        description: 'Add keyboard shortcut for quick search.',
        priority: 'high',
        status: 'resolved',
        category: 'feature',
      },
    ]);

    const sortedRes = await fetch(`${baseUrl}/api/issues?status=open&sort=priority`);
    const sortedBody = await sortedRes.json();

    assert.equal(sortedRes.status, 200);
    assert.equal(sortedBody.items.length, 2);
    assert.equal(sortedBody.items[0].priority, 'critical');
    assert.equal(sortedBody.items[1].priority, 'low');

    const searchRes = await fetch(`${baseUrl}/api/issues?q=SSO`);
    const searchBody = await searchRes.json();
    assert.equal(searchBody.items.length, 1);
    assert.equal(searchBody.items[0].title, 'Critical auth outage');
  });

  it('GET /api/issues/stats returns aggregated counts', async () => {
    await Issue.insertMany([
      {
        title: 'Open critical bug',
        description: 'Database connection pool exhaustion under load.',
        priority: 'critical',
        status: 'open',
      },
      {
        title: 'In progress task',
        description: 'Refactor error middleware for consistent responses.',
        priority: 'medium',
        status: 'in_progress',
      },
      {
        title: 'Resolved critical bug',
        description: 'Fixed memory leak in background worker.',
        priority: 'critical',
        status: 'resolved',
      },
    ]);

    const res = await fetch(`${baseUrl}/api/issues/stats`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.deepEqual(body, {
      total: 3,
      open: 1,
      in_progress: 1,
      resolved: 1,
      criticalOpen: 1,
    });
  });

  it('PATCH /api/issues/:id updates status and rejects malformed IDs', async () => {
    const created = await Issue.create({
      title: 'Update pagination limit',
      description: 'Allow up to 50 items per page on triage board.',
      priority: 'medium',
      category: 'improvement',
    });

    const badIdRes = await fetch(`${baseUrl}/api/issues/not-an-id`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'resolved' }),
    });
    assert.equal(badIdRes.status, 400);

    const res = await fetch(`${baseUrl}/api/issues/${created._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'in_progress' }),
    });
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.status, 'in_progress');
  });

  it('POST /api/issues/:id/comments appends a triage note', async () => {
    const created = await Issue.create({
      title: 'Investigate slow query',
      description: 'Search endpoint takes 400ms on large descriptions.',
    });

    const res = await fetch(`${baseUrl}/api/issues/${created._id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        author: 'Aarav',
        body: 'Added compound index on status and priority.',
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.comments.length, 1);
    assert.equal(body.comments[0].author, 'Aarav');
  });

  it('DELETE /api/issues/:id deletes an issue and returns 404 afterward', async () => {
    const created = await Issue.create({
      title: 'Temporary test issue',
      description: 'Should be deleted by automated test.',
    });

    const delRes = await fetch(`${baseUrl}/api/issues/${created._id}`, {
      method: 'DELETE',
    });
    assert.equal(delRes.status, 200);

    const getRes = await fetch(`${baseUrl}/api/issues/${created._id}`);
    assert.equal(getRes.status, 404);
  });
});
