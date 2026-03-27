import pool from './db';
import bcrypt from 'bcryptjs';

async function resetAdmin() {
  try {
    const passwordHash = await bcrypt.hash('admin123', 10);
    
    // Intentamos insertar o actualizar el usuario admin
    await pool.query(`
      INSERT INTO usuarios (nombre_completo, username, password_hash, rol, estado)
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), estado = 1
    `, ['Administrador', 'admin', passwordHash, 'admin', 1]);

    console.log('✅ Usuario "admin" configurado correctamente con contraseña "admin123"');
    process.exit(0);
  } catch (error: any) {
    console.error('❌ Error al configurar admin:', error.message);
    process.exit(1);
  }
}

resetAdmin();
