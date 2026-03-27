import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes';
import clientRoutes from './routes/clientRoutes';
import vehicleRoutes from './routes/vehicleRoutes';
import loanRoutes from './routes/loanRoutes';
import recoveryRoutes from './routes/recoveryRoutes';
import settlementRoutes from './routes/settlementRoutes';
import reportRoutes from './routes/reportRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/clientes', clientRoutes);
app.use('/api/vehiculos', vehicleRoutes);
app.use('/api/prestamos', loanRoutes);
app.use('/api/recupero', recoveryRoutes);
app.use('/api/liquidaciones', settlementRoutes);
app.use('/api/reportes', reportRoutes);

app.get('/', (req, res) => {
  res.send('API de Préstamos funcionando');
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
