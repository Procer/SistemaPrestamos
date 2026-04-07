const http = require('http');
const path = require('path');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  
  try {
    res.write('<h1>DIAGNÓSTICO DE ARRANQUE</h1>');
    res.write('<p>Intentando cargar Express...</p>');
    const express = require('express');
    res.write('<p>✅ Express cargado correctamente.</p>');

    res.write('<p>Intentando cargar tu archivo compilado (dist/index.js)...</p>');
    // Intentamos requerir el archivo real para ver si tiene errores de sintaxis o rutas
    const miApp = require('./dist/index.js');
    res.write('<p>✅ Archivo dist/index.js cargado sin errores de sintaxis.</p>');
    
    res.end('<p><strong>Resultado:</strong> El código parece estar bien. Si sigues viendo el login, el problema es la configuración de la "Application URL" en cPanel.</p>');

  } catch (err) {
    res.write('<h2>❌ ERROR DETECTADO</h2>');
    res.write(`<p style="color:red; font-family:monospace; background:#eee; padding:10px;">${err.stack.replace(/\n/g, '<br>')}</p>`);
    res.write('<hr><h3>¿Cómo arreglarlo?</h3>');
    if (err.message.includes('Cannot find module')) {
      res.write('<p>El servidor no encuentra las librerías. Haz clic en <strong>"Run JS Install"</strong> en tu panel de Node.js de cPanel.</p>');
    }
    res.end();
  }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT);
