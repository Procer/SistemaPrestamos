import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';

// Importamos las rutas
import authRoutes from './routes/authRoutes';
import clientRoutes from './routes/clientRoutes';
import vehicleRoutes from './routes/vehicleRoutes';
import loanRoutes from './routes/loanRoutes';
import recoveryRoutes from './routes/recoveryRoutes';
import settlementRoutes from './routes/settlementRoutes';
import reportRoutes from './routes/reportRoutes';

dotenv.config();

const app = express();

// Configuraciones básicas
app.use(cors());
app.use(express.json());

// 1. RUTA DE ESTADO (Antes de cualquier middleware de limpieza)
// Esta ruta responderá en /sistema/backend/status
app.get(['/status', '/sistema/backend/status', '/backend/status'], (req, res) => {
  res.json({ 
    status: 'online', 
    message: 'Backend conectado correctamente',
    path_recibido: req.url 
  });
});

// 2. MIDDLEWARE DE RUTA PARA CPANEL
// Esto limpia la URL para que el resto de las rutas funcionen (/api/auth, etc)
app.use((req, res, next) => {
  if (req.url.startsWith('/sistema/backend')) {
    req.url = req.url.replace('/sistema/backend', '');
  }
  if (req.url === '') req.url = '/';
  next();
});

// 3. REGISTRO DE RUTAS
app.use('/api/auth', authRoutes);
app.use('/api/clientes', clientRoutes);
app.use('/api/vehiculos', vehicleRoutes);
app.use('/api/prestamos', loanRoutes);
app.use('/api/recupero', recoveryRoutes);
app.use('/api/liquidaciones', settlementRoutes);
app.use('/api/reportes', reportRoutes);

app.get('/', (req, res) => {
  res.send('API Zero Préstamos Operativa');
});

// 4. ARRANQUE COMPATIBLE CON PASSENGER
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor iniciado en puerto ${PORT}`);
});
