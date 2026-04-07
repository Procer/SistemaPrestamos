import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import pool from './db';

dotenv.config();

async function resetUser() {
  try {
    const email = 'derosasjm@gmail.com';
    const pass = '30654047';
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(pass, salt);

    console.log('--- INICIANDO RESETEO DE USUARIOS ---');

    await pool.query('SET FOREIGN_KEY_CHECKS = 0');
    await pool.query('TRUNCATE TABLE usuarios');
    await pool.query('SET FOREIGN_KEY_CHECKS = 1');
    console.log('✅ Tabla de usuarios limpiada.');

    await pool.query(
      'INSERT INTO usuarios (nombre_completo, username, password_hash, rol, estado) VALUES (?, ?, ?, ?, ?)',
      ['Administrador Juan', email, hashedPassword, 'admin', 1]
    );

    console.log(`✅ Usuario creado con éxito: ${email}`);
    console.log('--- PROCESO FINALIZADO ---');
    process.exit(0);
  } catch (error) {
    console.error('❌ ERROR AL RESETEAR USUARIO:', error);
    process.exit(1);
  }
}

resetUser();
