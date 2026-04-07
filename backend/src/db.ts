import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'sistema_gestion_prestamos',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

pool.getConnection()
  .then(connection => {
    console.log('✅ CONEXIÓN EXITOSA A LA BASE DE DATOS');
    console.log(`Conectado a: ${process.env.DB_NAME} en ${process.env.DB_HOST}`);
    connection.release();
  })
  .catch(err => {
    console.error('❌ ERROR DE CONEXIÓN A DB:', {
      message: err.message,
      code: err.code,
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      database: process.env.DB_NAME
    });
  });

export default pool;
