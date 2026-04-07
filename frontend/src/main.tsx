import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Confirmación de carga en consola
console.log('--- REACT CARGANDO VERSION 1.2.4 ---');

// Limpieza de emergencia si el localStorage está corrupto
try {
  const checkKeys = ['user', 'token'];
  checkKeys.forEach(key => {
    const val = localStorage.getItem(key);
    if (val === 'undefined' || val === 'null') {
      console.warn(`Limpiando clave corrupta: ${key}`);
      localStorage.removeItem(key);
    }
  });
} catch (e) {
  console.error('Error al verificar el localStorage');
}

window.onerror = (msg, url, lineNo, columnNo, error) => {
  console.error('ERROR GLOBAL CAPTURADO:', { msg, url, lineNo, columnNo, error });
  return false;
};

const container = document.getElementById('root');

if (container) {
  const root = createRoot(container);
  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  );
} else {
  console.error('No se encontró el elemento root en el DOM');
}
