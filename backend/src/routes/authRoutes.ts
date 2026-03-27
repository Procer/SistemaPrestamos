import { Router } from 'express';
import { login, register, getUsers, updateStatus } from '../controllers/authController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.post('/login', login);
router.post('/register', authenticateToken, register);
router.get('/users', authenticateToken, getUsers);
router.put('/users/:id/status', authenticateToken, updateStatus);

export default router;
