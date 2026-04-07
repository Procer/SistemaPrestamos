const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  
  let dbStatus = "No probada";
  try {
    const envPath = path.join(__dirname, '.env');
    const envExists = fs.existsSync(envPath) ? "✅ .env existe" : "❌ .env NO existe";
    
    res.end(`
      <h1>DIAGNÓSTICO ZERO PRÉSTAMOS</h1>
      <p><strong>Estado de Node.js:</strong> ✅ FUNCIONANDO</p>
      <p><strong>Directorio:</strong> ${__dirname}</p>
      <p><strong>Ruta solicitada:</strong> ${req.url}</p>
      <p><strong>Configuración:</strong> ${envExists}</p>
      <hr>
      <h3>Próximos pasos:</h3>
      <ol>
        <li>Si ves este mensaje, Node.js responde correctamente.</li>
        <li>Si al entrar a <code>/api/auth/login</code> te redirige al login de React, el problema es el ruteo de Apache.</li>
      </ol>
    `);
  } catch (err) {
    res.end(`<h1>ERROR EN DIAGNÓSTICO</h1><pre>${err.message}</pre>`);
  }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log('Servidor de diagnóstico corriendo en puerto ' + PORT);
});
