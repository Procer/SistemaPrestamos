import { Request, Response } from 'express';
import pool from '../db';
import { comparePassword, generateToken, hashPassword } from '../utils/auth';

export const login = async (req: Request, res: Response): Promise<void> => {
  const { username, password } = req.body;
  console.log(`Intentando login para usuario: ${username}`);
  try {
    const [rows]: any = await pool.query('SELECT * FROM usuarios WHERE username = ? AND estado = 1', [username]);
    
    if (rows.length === 0) {
      console.log(`Usuario no encontrado: ${username}`);
      res.status(401).json({ message: 'Usuario no encontrado o inactivo' });
      return;
    }
    
    const user = rows[0];
    const isMatch = await comparePassword(password, user.password_hash);
    
    if (!isMatch) {
      console.log(`Contraseña incorrecta para usuario: ${username}`);
      res.status(401).json({ message: 'Contraseña incorrecta' });
      return;
    }
    
    const token = generateToken(user.id_usuario, user.rol);
    await pool.query('UPDATE usuarios SET ultimo_ingreso = NOW() WHERE id_usuario = ?', [user.id_usuario]);
    
    console.log(`Login exitoso: ${username}`);
    res.json({
      token,
      user: { id: user.id_usuario, nombre: user.nombre_completo, username: user.username, rol: user.rol }
    });
  } catch (error: any) {
    console.error('Error detallado de login:', error);
    res.status(500).json({ 
      message: 'Error en el servidor / Base de Datos', 
      error: error.message,
      code: error.code // Para ver si es un error de conexión (ECONNREFUSED, etc)
    });
  }
};

export const testDB = async (req: Request, res: Response) => {
  try {
    const [rows]: any = await pool.query('SELECT 1 + 1 AS result');
    res.json({ message: '✅ Conexión a la base de datos exitosa', result: rows[0].result });
  } catch (error: any) {
    res.status(500).json({ message: '❌ Error al conectar a la base de datos', error: error.message });
  }
};

export const register = async (req: Request, res: Response) => {
  const { nombre_completo, username, password, rol } = req.body;
  try {
    const password_hash = await hashPassword(password);
    await pool.query(
      'INSERT INTO usuarios (nombre_completo, username, password_hash, rol) VALUES (?, ?, ?, ?)',
      [nombre_completo, username, password_hash, rol || 'operador']
    );
    res.status(201).json({ message: 'Usuario creado correctamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al registrar usuario' });
  }
};

export const getUsers = async (req: Request, res: Response) => {
  try {
    const [rows] = await pool.query('SELECT id_usuario, nombre_completo, username, rol, estado FROM usuarios');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener usuarios' });
  }
};

export const updateStatus = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { estado } = req.body;
  try {
    await pool.query('UPDATE usuarios SET estado = ? WHERE id_usuario = ? AND username != "admin"', [estado, id]);
    res.json({ message: 'Estado actualizado' });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar estado' });
  }
};
