import express from 'express';
import { createPlaybook, deletePlaybook, getPlaybooks, updatePlaybook } from '../controllers/playbooks.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = express.Router();

router.use(authMiddleware);
router.post('/', createPlaybook);
router.get('/', getPlaybooks);
router.delete('/:id', deletePlaybook);
router.put('/:id', updatePlaybook);

export default router;