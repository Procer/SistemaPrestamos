import { Router } from 'express';
import { login, register, getUsers, updateStatus, testDB } from '../controllers/authController';
import { authenticateToken } from '../middleware/authMiddleware';
import pool from '../db';
import bcrypt from 'bcryptjs';

const router = Router();

// RUTA DE EMERGENCIA: Resetear admin a admin123
router.get('/reset-admin-emergency', async (req, res) => {
  try {
    const hash = await bcrypt.hash('admin123', 10);
    await pool.query(
      'INSERT INTO usuarios (nombre_completo, username, password_hash, rol, estado) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE password_hash = ?, estado = 1',
      ['Administrador', 'admin', hash, 'admin', 1, hash]
    );
    res.json({ message: '✅ Usuario admin reseteado a: admin / admin123' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/test-db', testDB);
router.post('/login', login);
router.post('/register', authenticateToken, register);
router.get('/users', authenticateToken, getUsers);
router.put('/users/:id/status', authenticateToken, updateStatus);

export default router;
