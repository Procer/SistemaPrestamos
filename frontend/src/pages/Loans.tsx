import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Landmark, ChevronRight } from 'lucide-react';
import axios from 'axios';
import { formatCurrency } from '../utils/formatters';

interface Prestamo {
  id_prestamo: number;
  id_cliente: number;
  nombre_cliente: string;
  monto_capital: number;
  monto_total_con_interes: number;
  estado: string;
  fecha_inicio: string;
}

const Loans: React.FC = () => {
  const navigate = useNavigate();
  const [prestamos, setPrestamos] = useState<Prestamo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrestamos = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3000/api/prestamos', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setPrestamos(response.data);
      } catch (err) {
        console.error('Error al cargar préstamos');
      } finally {
        setLoading(false);
      }
    };
    fetchPrestamos();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cartera de Préstamos</h1>
          <p className="text-slate-500 text-sm">Listado general de créditos activos y finalizados.</p>
        </div>
        <button 
          onClick={() => navigate('/prestamos/nuevo')}
          className="w-full sm:w-auto bg-slate-900 text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all"
        >
          <Plus size={18} /> Nuevo Préstamo
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input 
          type="text" 
          placeholder="Buscar por cliente o ID..." 
          className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
        />
      </div>

      {loading ? (
        <div className="p-10 text-slate-400 italic">Cargando préstamos...</div>
      ) : (
        <>
          {/* Vista Tabla (Desktop) */}
          <div className="hidden md:block bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase">ID</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase">Cliente</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase">Monto Total</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase">Estado</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase text-right">Ver</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {prestamos.map((p) => (
                  <tr key={p.id_prestamo} className="hover:bg-slate-50/50 transition-all cursor-pointer" onClick={() => navigate(`/prestamos/${p.id_prestamo}`)}>
                    <td className="px-6 py-4 text-sm font-medium text-slate-400">#{p.id_prestamo}</td>
                    <td className="px-6 py-4 font-bold text-slate-900">{p.nombre_cliente}</td>
                    <td className="px-6 py-4 text-sm font-black text-slate-900">{formatCurrency(p.monto_total_con_interes)}</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={p.estado} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <ChevronRight size={18} className="text-slate-300 inline" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Vista Mobile (Cards) */}
          <div className="md:hidden space-y-4">
            {prestamos.map((p) => (
              <div 
                key={p.id_prestamo} 
                onClick={() => navigate(`/prestamos/${p.id_prestamo}`)}
                className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm active:scale-95 transition-transform"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">ID #{p.id_prestamo}</p>
                    <p className="text-lg font-bold text-slate-900">{p.nombre_cliente}</p>
                  </div>
                  <StatusBadge status={p.estado} />
                </div>
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Monto Total</p>
                    <p className="text-xl font-black text-slate-900">{formatCurrency(p.monto_total_con_interes)}</p>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-xl">
                    <ChevronRight size={20} className="text-slate-400" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const colors: any = {
    activo: 'bg-blue-100 text-blue-600',
    finalizado: 'bg-emerald-100 text-emerald-600',
    mora: 'bg-rose-100 text-rose-600',
    judicial: 'bg-slate-900 text-white',
    cancelado: 'bg-slate-100 text-slate-400'
  };
  return (
    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${colors[status.toLowerCase()] || 'bg-slate-100'}`}>
      {status}
    </span>
  );
};

export default Loans;
