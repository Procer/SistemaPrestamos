import { Request, Response } from 'express';
import pool from '../db';
import { AuthRequest } from '../middleware/authMiddleware';

export const getClients = async (req: Request, res: Response): Promise<void> => {
  try {
    const query = `
      SELECT
          cl.id_cliente,
          cl.dni,
          cl.nombre,
          cl.apellido,
          cl.telefono,
          cl.email,
          cl.domicilio,
          COALESCE(SUM(p.monto_capital), 0) AS total_capital_lent,
          COALESCE(SUM(p.monto_total_con_interes - p.monto_capital), 0) AS total_interest_expected,
          COALESCE(SUM(
              CASE
                  WHEN c.estado_cuota = 'pagado' THEN (p.monto_total_con_interes - p.monto_capital) / p.cantidad_cuotas
                  ELSE 0
              END
          ), 0) AS realized_profit,
          COALESCE(SUM(CASE WHEN c.estado_cuota != 'pagado' THEN c.monto_cuota - c.monto_pagado ELSE 0 END), 0) AS current_balance,
          COALESCE(COUNT(CASE WHEN c.estado_cuota = 'pagado' THEN 1 ELSE NULL END), 0) AS total_paid_quotas,
          COALESCE(COUNT(c.id_cuota), 0) AS total_quotas
      FROM clientes cl
      LEFT JOIN prestamos p ON cl.id_cliente = p.id_cliente
      LEFT JOIN cuotas c ON p.id_prestamo = c.id_prestamo
      GROUP BY cl.id_cliente, cl.dni, cl.nombre, cl.apellido, cl.telefono, cl.email, cl.domicilio
      ORDER BY cl.apellido, cl.nombre;
    `;
    const [rows] = await pool.query(query);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener clientes con resumen financiero' });
  }
};

export const createClient = async (req: AuthRequest, res: Response): Promise<void> => {
  const {dni, nombre, apellido, telefono, email, domicilio } = req.body;

  try {
    const [result]: any = await pool.query(
      'INSERT INTO clientes (dni, nombre, apellido, telefono, email, domicilio) VALUES (?, ?, ?, ?, ?, ?)',
      [dni, nombre, apellido, telefono, email, domicilio]
    );

    const clientId = result.insertId;

    // Auditoría
    await pool.query(
      'INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro_afectado, detalles_cambio, ip_origen) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user?.userId, 'INSERT', 'clientes', clientId, `Cliente creado: ${nombre} ${apellido} (${dni})`, req.ip]
    );

    res.status(201).json({ id: clientId, message: 'Cliente creado correctamente' });
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ message: 'El DNI ya se encuentra registrado' });
      return;
    }
    console.error(error);
    res.status(500).json({ message: 'Error al crear cliente' });
  }
};

export const updateClient = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const {dni, nombre, apellido, telefono, email, domicilio } = req.body;

  try {
    await pool.query(
      'UPDATE clientes SET dni = ?, nombre = ?, apellido = ?, telefono = ?, email = ?, domicilio = ? WHERE id_cliente = ?',
      [dni, nombre, apellido, telefono, email, domicilio, id]
    );

    // Auditoría
    await pool.query(
      'INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro_afectado, detalles_cambio, ip_origen) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user?.userId, 'UPDATE', 'clientes', id, `Cliente actualizado: ${nombre} ${apellido}`, req.ip]
    );

    res.json({ message: 'Cliente actualizado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al actualizar cliente' });
  }
};
