import pool from './db';

async function limpiarTablas() {
  try {
    console.log('--- Iniciando limpieza de base de datos ---');
    
    // Deshabilitamos temporalmente las restricciones de llaves foráneas para poder vaciar todo
    await pool.query('SET FOREIGN_KEY_CHECKS = 0');
    
    const tablas = [
      'recupero_cartera',
      'operaciones_didi',
      'cuotas',
      'prestamos',
      'vehiculos',
      'clientes',
      'auditoria'
    ];

    for (const tabla of tablas) {
      await pool.query(`TRUNCATE TABLE ${tabla}`);
      console.log(`✅ Tabla "${tabla}" vaciada correctamente.`);
    }

    // Volvemos a habilitar las restricciones
    await pool.query('SET FOREIGN_KEY_CHECKS = 1');
    
    console.log('------------------------------------------');
    console.log('✅ PROCESO COMPLETADO: El sistema esta limpio para pruebas.');
    console.log('Nota: Se mantuvo la tabla "usuarios" para conservar tu acceso admin.');
    console.log('------------------------------------------');
    
    process.exit(0);
  } catch (error: any) {
    console.error('❌ Error durante la limpieza:', error.message);
    process.exit(1);
  }
}

limpiarTablas();
