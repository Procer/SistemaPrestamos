import { Request, Response } from 'express';
import pool from '../db';
import { comparePassword, generateToken, hashPassword } from '../utils/auth';

export const login = async (req: Request, res: Response): Promise<void> => {
  const { username, password } = req.body;
  try {
    const [rows]: any = await pool.query('SELECT * FROM usuarios WHERE username = ? AND estado = 1', [username]);
    if (rows.length === 0) {
      res.status(401).json({ message: 'Usuario no encontrado o inactivo' });
      return;
    }
    const user = rows[0];
    const isMatch = await comparePassword(password, user.password_hash);
    if (!isMatch) {
      res.status(401).json({ message: 'Contraseña incorrecta' });
      return;
    }
    const token = generateToken(user.id_usuario, user.rol);
    await pool.query('UPDATE usuarios SET ultimo_ingreso = NOW() WHERE id_usuario = ?', [user.id_usuario]);
    res.json({
      token,
      user: { id: user.id_usuario, nombre: user.nombre_completo, username: user.username, rol: user.rol }
    });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Error en el servidor', error: error.message });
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
