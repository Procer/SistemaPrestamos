import { Request, Response } from 'express';
import pool from '../db';
import { AuthRequest } from '../middleware/authMiddleware';

export const createSettlement = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id_vehiculo, id_chofer, fecha_rendicion, recaudacion_bruta, comision_plataforma, gastos_combustible, gastos_mantenimiento } = req.body;

  const gananciaNeta = recaudacion_bruta - comision_plataforma - gastos_combustible - gastos_mantenimiento;

  try {
    const [result]: any = await pool.query(
      'INSERT INTO operaciones_didi (id_vehiculo, id_chofer, fecha_rendicion, recaudacion_bruta, comision_plataforma, gastos_combustible, gastos_mantenimiento, ganancia_neta_unidad) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id_vehiculo, id_chofer, fecha_rendicion, recaudacion_bruta, comision_plataforma, gastos_combustible, gastos_mantenimiento, gananciaNeta]
    );

    const settlementId = result.insertId;

    // Auditoría
    await pool.query(
      'INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro_afectado, detalles_cambio, ip_origen) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user?.userId, 'INSERT', 'operaciones_didi', settlementId, `Liquidación registrada: $${gananciaNeta} neta`, req.ip]
    );

    res.status(201).json({ id: settlementId, message: 'Liquidación registrada correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al registrar liquidación' });
  }
};

export const getSettlements = async (req: Request, res: Response): Promise<void> => {
  try {
    const [rows] = await pool.query(`
      SELECT o.*, v.patente, v.marca, v.modelo, c.nombre, c.apellido 
      FROM operaciones_didi o
      JOIN vehiculos v ON o.id_vehiculo = v.id_vehiculo
      JOIN clientes c ON o.id_chofer = c.id_cliente
      ORDER BY o.fecha_rendicion DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener liquidaciones' });
  }
};
