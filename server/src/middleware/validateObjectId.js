import mongoose from 'mongoose';

/**
 * Reject requests with malformed MongoDB ObjectIds before hitting the database.
 */
export function validateObjectId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      error: 'Invalid issue ID format',
    });
  }
  return next();
}
