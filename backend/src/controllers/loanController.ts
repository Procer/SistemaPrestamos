import { Request, Response } from 'express';
import pool from '../db';
import { AuthRequest } from '../middleware/authMiddleware';

export const createLoan = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id_cliente, monto_capital, tasa_interes_mensual, cantidad_cuotas, destino_fondos, fecha_inicio } = req.body;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Calcular Monto Total (Interés Directo para simplicidad inicial, ajustable a Francés)
    const interesTotal = monto_capital * (tasa_interes_mensual / 100) * cantidad_cuotas;
    const montoTotalConInteres = parseFloat(monto_capital) + interesTotal;
    const montoCuota = montoTotalConInteres / cantidad_cuotas;

    // 2. Insertar Préstamo
    const [loanResult]: any = await connection.query(
      'INSERT INTO prestamos (id_cliente, monto_capital, tasa_interes_mensual, cantidad_cuotas, monto_total_con_interes, destino_fondos, fecha_inicio, estado) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id_cliente, monto_capital, tasa_interes_mensual, cantidad_cuotas, montoTotalConInteres, destino_fondos, fecha_inicio, 'activo']
    );

    const loanId = loanResult.insertId;

    // 3. Generar Cuotas
    const startOffset = new Date(fecha_inicio);
    for (let i = 1; i <= cantidad_cuotas; i++) {
      const dueDate = new Date(startOffset);
      dueDate.setMonth(dueDate.getMonth() + i);

      await connection.query(
        'INSERT INTO cuotas (id_prestamo, nro_cuota, monto_cuota, fecha_vencimiento, estado_cuota) VALUES (?, ?, ?, ?, ?)',
        [loanId, i, montoCuota, dueDate, 'pendiente']
      );
    }

    // 4. Auditoría
    await connection.query(
      'INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro_afectado, detalles_cambio, ip_origen) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user?.userId, 'INSERT', 'prestamos', loanId, `Préstamo creado: $${montoTotalConInteres} en ${cantidad_cuotas} cuotas`, req.ip]
    );

    await connection.commit();
    res.status(201).json({ id: loanId, message: 'Préstamo y cuotas generados correctamente' });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: 'Error al generar el préstamo' });
  } finally {
    connection.release();
  }
};

export const getLoans = async (req: Request, res: Response): Promise<void> => {
  try {
    // Use LEFT JOIN to ensure all loans are returned, even if client is missing
    // Concatenate nombre and apellido into nombre_cliente for frontend compatibility
    const [rows] = await pool.query(`
      SELECT 
          p.*, 
          COALESCE(CONCAT(c.apellido, ', ', c.nombre), 'Cliente Desconocido') AS nombre_cliente,
          (SELECT COUNT(*) FROM cuotas WHERE id_prestamo = p.id_prestamo AND estado_cuota = 'pagado') as cuotas_pagadas
      FROM prestamos p 
      LEFT JOIN clientes c ON p.id_cliente = c.id_cliente 
      ORDER BY p.fecha_inicio DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener préstamos' });
  }
};

export const getLoanDetails = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  try {
    // Use LEFT JOIN here as well and concatenate client name
    const [loan]: any = await pool.query(`
      SELECT 
          p.*, 
          COALESCE(CONCAT(c.apellido, ', ', c.nombre), 'Cliente Desconocido') AS nombre_cliente, 
          c.dni, 
          c.telefono 
      FROM prestamos p 
      LEFT JOIN clientes c ON p.id_cliente = c.id_cliente 
      WHERE p.id_prestamo = ?
    `, [id]);

    if (loan.length === 0) {
      res.status(404).json({ message: 'Préstamo no encontrado' });
      return;
    }

    const [quotes] = await pool.query('SELECT * FROM cuotas WHERE id_prestamo = ? ORDER BY nro_cuota', [id]);

    res.json({ loan: loan[0], quotes });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener detalles del préstamo' });
  }
};

export const payQuote = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id_cuota } = req.params;
  const { monto_pagado } = req.body;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [quoteRows]: any = await connection.query('SELECT * FROM cuotas WHERE id_cuota = ?', [id_cuota]);
    if (quoteRows.length === 0) {
      res.status(404).json({ message: 'Cuota no encontrada' });
      return;
    }

    const quote = quoteRows[0];
    const nuevoMontoPagado = parseFloat(quote.monto_pagado) + parseFloat(monto_pagado);
    let nuevoEstado = 'parcial';

    if (nuevoMontoPagado >= quote.monto_cuota) {
      nuevoEstado = 'pagado';
    }

    await connection.query(
      'UPDATE cuotas SET monto_pagado = ?, estado_cuota = ?, fecha_pago = NOW() WHERE id_cuota = ?',
      [nuevoMontoPagado, nuevoEstado, id_cuota]
    );

    // Auditoría
    await connection.query(
      'INSERT INTO auditoria (id_usuario, accion, tabla_afectada, id_registro_afectado, detalles_cambio, ip_origen) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user?.userId, 'UPDATE', 'cuotas', id_cuota, `Pago registrado: $${monto_pagado} para cuota ${quote.nro_cuota}`, req.ip]
    );

    // Verificar si el préstamo terminó
    const [pendingQuotes]: any = await connection.query(
      'SELECT COUNT(*) as count FROM cuotas WHERE id_prestamo = ? AND estado_cuota != "pagado"',
      [quote.id_prestamo]
    );

    if (pendingQuotes[0].count === 0) {
      await connection.query('UPDATE prestamos SET estado = "finalizado" WHERE id_prestamo = ?', [quote.id_prestamo]);
    }

    await connection.commit();
    res.json({ message: 'Pago registrado correctamente' });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: 'Error al registrar pago' });
  } finally {
    connection.release();
  }
};
