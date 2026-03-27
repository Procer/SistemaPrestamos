import React, { useState, useEffect } from 'react';
import { Landmark, Users, Car, AlertTriangle, Plus, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { formatCurrency, formatNumber } from '../utils/formatters';

interface Stats {
  capital: number;
  clientes: number;
  mora: number;
  didi: number;
}

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats>({ capital: 0, clientes: 0, mora: 0, didi: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3000/api/reportes/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(response.data);
      } catch (err) {
        console.error('Error al cargar estadísticas');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="p-10 text-slate-400 font-medium">Cargando tablero...</div>;

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Resumen General</h1>
          <p className="text-slate-500 text-sm mt-1">Información consolidada de la base de datos.</p>
        </div>
        <button 
          onClick={() => navigate('/prestamos/nuevo')}
          className="bg-slate-900 text-white text-sm px-4 py-2 rounded-lg font-medium hover:bg-slate-800 transition-all flex items-center gap-2"
        >
          <Plus size={16} /> Nuevo Préstamo
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 border-y border-slate-200 py-10">
        <KpiItem title="Capital Prestado" value={formatCurrency(stats.capital)} subValue="Monto total consolidado" />
        <KpiItem title="Clientes Totales" value={formatNumber(stats.clientes, 0)} subValue="Registrados en el sistema" />
        <KpiItem title="En Mora" value={formatNumber(stats.mora, 0)} subValue="Cuotas vencidas pendientes" isAlert={stats.mora > 0} />
        <KpiItem title="Recaudación DiDi" value={formatCurrency(stats.didi)} subValue="Últimos 30 días" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-6">
          <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Actividad Reciente</h2>
          <div className="p-8 bg-white border border-slate-100 rounded-3xl text-center">
            <p className="text-slate-400 text-sm italic">Próximamente: Historial detallado de auditoría.</p>
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Accesos Rápidos</h2>
          <div className="grid grid-cols-2 gap-4">
            <ShortcutCard onClick={() => navigate('/clientes')} label="Gestión Clientes" />
            <ShortcutCard onClick={() => navigate('/prestamos')} label="Cartera Préstamos" />
            <ShortcutCard onClick={() => navigate('/vehiculos')} label="Control Vehículos" />
            <ShortcutCard onClick={() => navigate('/recupero')} label="Seguimiento Mora" />
          </div>
        </div>
      </div>
    </div>
  );
};

const KpiItem: React.FC<{ title: string, value: string, subValue: string, isAlert?: boolean }> = ({ title, value, subValue, isAlert }) => (
  <div className="space-y-1 px-2">
    <p className="text-xs font-semibold text-slate-400 uppercase tracking-tighter">{title}</p>
    <p className={`text-3xl font-black tracking-tight ${isAlert ? 'text-rose-600' : 'text-slate-900'}`}>{value}</p>
    <p className="text-[10px] text-slate-400 font-medium">{subValue}</p>
  </div>
);

const ShortcutCard: React.FC<{ onClick: () => void, label: string }> = ({ onClick, label }) => (
  <button onClick={onClick} className="p-8 bg-white border border-slate-200 rounded-2xl text-left hover:border-blue-400 hover:shadow-sm transition-all font-bold text-slate-700 hover:text-blue-600">
    {label}
  </button>
);

export default Home;
