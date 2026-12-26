import mongoose from 'mongoose';

export const ISSUE_STATUSES = ['open', 'in_progress', 'resolved'];
export const ISSUE_PRIORITIES = ['low', 'medium', 'high', 'critical'];
export const ISSUE_CATEGORIES = ['bug', 'feature', 'improvement', 'chore'];

const commentSchema = new mongoose.Schema(
  {
    author: {
      type: String,
      required: [true, 'Comment author is required'],
      trim: true,
      minlength: [2, 'Author name must be at least 2 characters'],
      maxlength: [60, 'Author name cannot exceed 60 characters'],
    },
    body: {
      type: String,
      required: [true, 'Comment body is required'],
      trim: true,
      minlength: [2, 'Comment must be at least 2 characters'],
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [5, 'Description must be at least 5 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ISSUE_STATUSES,
        message: 'Status must be one of: open, in_progress, resolved',
      },
      default: 'open',
    },
    priority: {
      type: String,
      enum: {
        values: ISSUE_PRIORITIES,
        message: 'Priority must be one of: low, medium, high, critical',
      },
      default: 'medium',
    },
    category: {
      type: String,
      enum: {
        values: ISSUE_CATEGORIES,
        message: 'Category must be one of: bug, feature, improvement, chore',
      },
      default: 'bug',
    },
    assignee: {
      type: String,
      trim: true,
      maxlength: [60, 'Assignee cannot exceed 60 characters'],
      default: 'Unassigned',
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 8,
        message: 'An issue can have at most 8 tags',
      },
      set: (arr) => {
        if (!Array.isArray(arr)) return [];
        const normalized = arr
          .map((tag) => String(tag).trim().toLowerCase())
          .filter(Boolean);
        return [...new Set(normalized)];
      },
    },
    comments: {
      type: [commentSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

issueSchema.index({ status: 1, priority: 1, createdAt: -1 });

export const Issue = mongoose.model('Issue', issueSchema);
