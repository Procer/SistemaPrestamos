import { Router } from 'express';
import { createLoan, getLoans, getLoanDetails, payQuote } from '../controllers/loanController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateToken);

router.get('/', getLoans);
router.get('/:id', getLoanDetails);
router.post('/', createLoan);
router.post('/cuota/:id_cuota/pago', payQuote);

export default router;
