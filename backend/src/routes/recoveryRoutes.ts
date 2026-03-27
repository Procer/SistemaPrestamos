import { Router } from 'express';
import { getRecoveryList, addToRecovery, updateRecoveryObservation } from '../controllers/recoveryController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateToken);

router.get('/', getRecoveryList);
router.post('/', addToRecovery);
router.put('/:id', updateRecoveryObservation);

export default router;
