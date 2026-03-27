import { Request, Response } from 'express';
import pool from '../db';

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    // 1. Capital Total Prestado (suma de monto_total_con_interes de préstamos activos)
    const [capitalRows]: any = await pool.query(
      "SELECT SUM(monto_total_con_interes) as total FROM prestamos WHERE estado != 'cancelado'"
    );

    // 2. Clientes Totales
    const [clientRows]: any = await pool.query("SELECT COUNT(*) as total FROM clientes");

    // 3. Cuotas en Mora (vencidas y no pagadas)
    const [moraRows]: any = await pool.query(
      "SELECT COUNT(*) as total FROM cuotas WHERE estado_cuota = 'vencido' AND fecha_pago IS NULL"
    );

    // 4. Recaudación DiDi (últimos 30 días)
    const [didiRows]: any = await pool.query(
      "SELECT SUM(ganancia_neta_unidad) as total FROM operaciones_didi WHERE fecha_rendicion >= DATE_SUB(NOW(), INTERVAL 30 DAY)"
    );

    res.json({
      capital: capitalRows[0].total || 0,
      clientes: clientRows[0].total || 0,
      mora: moraRows[0].total || 0,
      didi: didiRows[0].total || 0,
      actividad: [] // Aquí se podrían traer los últimos movimientos de auditoría
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener estadísticas' });
  }
};
