// Archivo de arranque para Passenger (cPanel)
const path = require('path');

// Cargamos variables de entorno manualmente para asegurar compatibilidad
require('dotenv').config({ path: path.join(__dirname, '.env') });

// Punto de entrada al código compilado (TypeScript -> JS)
try {
    console.log('Iniciando aplicación desde app.js puente...');
    require('./dist/index.js');
} catch (err) {
    console.error('ERROR CRÍTICO AL INICIAR APP:', err);
    process.exit(1);
}
