import {
  Issue,
  ISSUE_STATUSES,
  ISSUE_PRIORITIES,
  ISSUE_CATEGORIES,
} from '../models/Issue.js';

const PRIORITY_RANK = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildFilterQuery(query) {
  const filter = {};

  if (query.status && ISSUE_STATUSES.includes(query.status)) {
    filter.status = query.status;
  }
  if (query.priority && ISSUE_PRIORITIES.includes(query.priority)) {
    filter.priority = query.priority;
  }
  if (query.category && ISSUE_CATEGORIES.includes(query.category)) {
    filter.category = query.category;
  }

  if (typeof query.q === 'string' && query.q.trim()) {
    const regex = new RegExp(escapeRegex(query.q.trim()), 'i');
    filter.$or = [
      { title: regex },
      { description: regex },
      { assignee: regex },
      { tags: regex },
    ];
  }

  return filter;
}

/**
 * GET /api/issues
 * List issues with optional filtering, search, sorting, and pagination.
 */
export async function getIssues(req, res, next) {
  try {
    const filter = buildFilterQuery(req.query);
    const sortMode = req.query.sort || 'newest';
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    let issues;
    const total = await Issue.countDocuments(filter);

    if (sortMode === 'priority') {
      issues = await Issue.aggregate([
        { $match: filter },
        {
          $addFields: {
            priorityWeight: {
              $switch: {
                branches: [
                  { case: { $eq: ['$priority', 'critical'] }, then: 4 },
                  { case: { $eq: ['$priority', 'high'] }, then: 3 },
                  { case: { $eq: ['$priority', 'medium'] }, then: 2 },
                  { case: { $eq: ['$priority', 'low'] }, then: 1 },
                ],
                default: 0,
              },
            },
          },
        },
        { $sort: { priorityWeight: -1, createdAt: -1 } },
        { $skip: skip },
        { $limit: limit },
        { $project: { priorityWeight: 0 } },
      ]);
    } else {
      const sortOption = sortMode === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
      issues = await Issue.find(filter)
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .lean();
    }

    res.json({
      items: issues,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/issues/stats
 * Return live aggregated counts for the dashboard summary.
 */
export async function getIssueStats(req, res, next) {
  try {
    const [summary] = await Issue.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          open: {
            $sum: { $cond: [{ $eq: ['$status', 'open'] }, 1, 0] },
          },
          in_progress: {
            $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] },
          },
          resolved: {
            $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] },
          },
          criticalOpen: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$priority', 'critical'] },
                    { $ne: ['$status', 'resolved'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]);

    res.json(
      summary
        ? {
            total: summary.total,
            open: summary.open,
            in_progress: summary.in_progress,
            resolved: summary.resolved,
            criticalOpen: summary.criticalOpen,
          }
        : {
            total: 0,
            open: 0,
            in_progress: 0,
            resolved: 0,
            criticalOpen: 0,
          }
    );
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/issues/:id
 * Retrieve a single issue by its MongoDB ObjectId.
 */
export async function getIssueById(req, res, next) {
  try {
    const issue = await Issue.findById(req.params.id).lean();
    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }
    return res.json(issue);
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/issues
 * Create a new issue.
 */
export async function createIssue(req, res, next) {
  try {
    const { title, description, status, priority, category, assignee, tags } = req.body;

    const issue = await Issue.create({
      title,
      description,
      status,
      priority,
      category,
      assignee: assignee?.trim() || 'Unassigned',
      tags: Array.isArray(tags) ? tags : [],
    });

    return res.status(201).json(issue);
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/issues/:id
 * Update allowed fields of an existing issue.
 */
export async function updateIssue(req, res, next) {
  try {
    const allowedFields = [
      'title',
      'description',
      'status',
      'priority',
      'category',
      'assignee',
      'tags',
    ];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid update fields provided' });
    }

    if (typeof updates.assignee === 'string' && !updates.assignee.trim()) {
      updates.assignee = 'Unassigned';
    }

    const updated = await Issue.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    return res.json(updated);
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/issues/:id
 * Delete an issue by ID.
 */
export async function deleteIssue(req, res, next) {
  try {
    const deleted = await Issue.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ error: 'Issue not found' });
    }
    return res.json({ deletedId: deleted._id });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/issues/:id/comments
 * Add a triage note/comment to an issue.
 */
export async function addComment(req, res, next) {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    issue.comments.push({
      author: req.body.author,
      body: req.body.body,
    });

    await issue.save();
    return res.status(201).json(issue);
  } catch (err) {
    return next(err);
  }
}

export { PRIORITY_RANK };
