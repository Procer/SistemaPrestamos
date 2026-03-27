import { Request, Response } from 'express';
import pool from '../db';
import { AuthRequest } from '../middleware/authMiddleware';

export const getVehicles = async (req: Request, res: Response): Promise<void> => {
  try {
    const [rows] = await pool.query('SELECT * FROM vehiculos ORDER BY patente');
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener vehículos' });
  }
};

export const createVehicle = async (req: AuthRequest, res: Response): Promise<void> => {
  const { patente, marca, modelo, anio, vencimiento_seguro, proximo_service_km, estado_unidad } = req.body;

  try {
    const [result]: any = await pool.query(
      'INSERT INTO vehiculos (patente, marca, modelo, anio, vencimiento_seguro, proximo_service_km, estado_unidad) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [patente, marca, modelo, anio, vencimiento_seguro, proximo_service_km, estado_unidad || 'operativo']
    );

    const vehicleId = result.insertId;

    // Auditoría
    await pool.query(
      'INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro_afectado, detalles_cambio, ip_origen) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user?.userId, 'INSERT', 'vehiculos', vehicleId, `Vehículo creado: ${patente} (${marca} ${modelo})`, req.ip]
    );

    res.status(201).json({ id: vehicleId, message: 'Vehículo creado correctamente' });
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ message: 'La patente ya se encuentra registrada' });
      return;
    }
    console.error(error);
    res.status(500).json({ message: 'Error al crear vehículo' });
  }
};

export const updateVehicle = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { patente, marca, modelo, anio, vencimiento_seguro, proximo_service_km, estado_unidad } = req.body;

  try {
    await pool.query(
      'UPDATE vehiculos SET patente = ?, marca = ?, modelo = ?, anio = ?, vencimiento_seguro = ?, proximo_service_km = ?, estado_unidad = ? WHERE id_vehiculo = ?',
      [patente, marca, modelo, anio, vencimiento_seguro, proximo_service_km, estado_unidad, id]
    );

    // Auditoría
    await pool.query(
      'INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro_afectado, detalles_cambio, ip_origen) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user?.userId, 'UPDATE', 'vehiculos', id, `Vehículo actualizado: ${patente}`, req.ip]
    );

    res.json({ message: 'Vehículo actualizado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al actualizar vehículo' });
  }
};
