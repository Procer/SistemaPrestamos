import { Router } from 'express';
import { getVehicles, createVehicle, updateVehicle } from '../controllers/vehicleController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateToken);

router.get('/', getVehicles);
router.post('/', createVehicle);
router.put('/:id', updateVehicle);

export default router;
