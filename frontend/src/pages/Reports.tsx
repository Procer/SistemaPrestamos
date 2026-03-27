import React, { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, PieChart, Download } from 'lucide-react';
import axios from 'axios';
import { formatCurrency } from '../utils/formatters';

const Reports: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3000/api/reportes/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData(response.data);
      } catch (err) {
        console.error('Error al cargar reportes');
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  if (loading) return <div className="p-10 text-slate-400 font-medium italic">Generando informes detallados...</div>;
  if (!data) return <div className="p-10 text-red-500">Error al cargar datos.</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reportes de Rentabilidad</h1>
          <p className="text-slate-500 text-sm">Visualización de ROI y Cashflow del sistema.</p>
        </div>
        <button className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-slate-50 transition-all">
          <Download size={18} /> Exportar PDF
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ReportCard 
          title="Capital Activo" 
          value={formatCurrency(data.capital)} 
          icon={<DollarSign className="text-blue-600" />} 
          color="bg-blue-50"
        />
        <ReportCard 
          title="Rentabilidad Mensual" 
          value={formatCurrency(0)} 
          icon={<TrendingUp className="text-emerald-600" />} 
          color="bg-emerald-50"
        />
        <ReportCard 
          title="Mora Proyectada" 
          value={formatCurrency(data.mora * 5000)} // Ejemplo
          icon={<PieChart className="text-rose-600" />} 
          color="bg-rose-50"
        />
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center">
         <h3 className="font-bold text-slate-900 mb-2">Proyección de Ingresos</h3>
         <p className="text-slate-400 text-sm">Gráficos de rendimiento próximamente disponibles.</p>
      </div>
    </div>
  );
};

const ReportCard: React.FC<{ title: string, value: string, icon: React.ReactNode, color: string }> = ({ title, value, icon, color }) => (
  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
    <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center mb-4`}>
      {icon}
    </div>
    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{title}</p>
    <p className="text-2xl font-black text-slate-900 mt-1">{value}</p>
  </div>
);

export default Reports;
