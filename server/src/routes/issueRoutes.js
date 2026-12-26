import { Router } from 'express';
import {
  getIssues,
  getIssueStats,
  getIssueById,
  createIssue,
  updateIssue,
  deleteIssue,
  addComment,
} from '../controllers/issueController.js';
import { validateObjectId } from '../middleware/validateObjectId.js';

const router = Router();

router.get('/', getIssues);
router.get('/stats', getIssueStats);
router.post('/', createIssue);

router.get('/:id', validateObjectId, getIssueById);
router.patch('/:id', validateObjectId, updateIssue);
router.delete('/:id', validateObjectId, deleteIssue);
router.post('/:id/comments', validateObjectId, addComment);

export default router;
