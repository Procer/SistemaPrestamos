import { Request, Response } from 'express';
import pool from '../db';
import { AuthRequest } from '../middleware/authMiddleware';

export const getRecoveryList = async (req: Request, res: Response): Promise<void> => {
  try {
    const [rows] = await pool.query(`
      SELECT r.*, p.monto_capital, p.monto_total_con_interes, c.nombre, c.apellido, c.telefono,
      (SELECT SUM(monto_cuota - monto_pagado) FROM cuotas WHERE id_prestamo = p.id_prestamo) as saldo_total_pendiente
      FROM recupero_cartera r
      JOIN prestamos p ON r.id_prestamo = p.id_prestamo
      JOIN clientes c ON p.id_cliente = c.id_cliente
      ORDER BY r.fecha_pase_a_recupero DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener lista de recupero' });
  }
};

export const addToRecovery = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id_prestamo, observaciones } = req.body;

  try {
    const [loanRows]: any = await pool.query('SELECT monto_total_con_interes FROM prestamos WHERE id_prestamo = ?', [id_prestamo]);
    if (loanRows.length === 0) {
      res.status(404).json({ message: 'Préstamo no encontrado' });
      return;
    }

    const [saldoRows]: any = await pool.query(
      'SELECT SUM(monto_cuota - monto_pagado) as saldo FROM cuotas WHERE id_prestamo = ?',
      [id_prestamo]
    );

    const montoOriginal = loanRows[0].monto_total_con_interes;
    const saldoPendiente = saldoRows[0].saldo || 0;

    await pool.query(
      'INSERT INTO recupero_cartera (id_prestamo, monto_original_deuda, saldo_pendiente_actual, observaciones_gestion) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE observaciones_gestion = ?',
      [id_prestamo, montoOriginal, saldoPendiente, observaciones, observaciones]
    );

    await pool.query('UPDATE prestamos SET estado = "mora" WHERE id_prestamo = ?', [id_prestamo]);

    // Auditoría
    await pool.query(
      'INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro_afectado, detalles_cambio, ip_origen) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user?.userId, 'UPDATE', 'prestamos', id_prestamo, `Préstamo pasado a recupero (Mora)`, req.ip]
    );

    res.json({ message: 'Préstamo pasado a recupero correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al procesar recupero' });
  }
};

export const updateRecoveryObservation = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { observaciones } = req.body;

  try {
    await pool.query('UPDATE recupero_cartera SET observaciones_gestion = ? WHERE id_recupero = ?', [observaciones, id]);
    res.json({ message: 'Gestión actualizada' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al actualizar gestión' });
  }
};
