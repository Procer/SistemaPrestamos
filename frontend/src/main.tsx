import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Confirmación de carga en consola
console.log('--- REACT CARGANDO VERSION 1.2.4 ---');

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
