import { Router } from 'express';
import { getClients, createClient, updateClient } from '../controllers/clientController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateToken);

router.get('/', getClients);
router.post('/', createClient);
router.put('/:id', updateClient);

export default router;
