import { Router } from 'express';
import { createSettlement, getSettlements } from '../controllers/settlementController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateToken);

router.get('/', getSettlements);
router.post('/', createSettlement);

export default router;
