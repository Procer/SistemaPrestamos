import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Modal from '../components/Modal';
import api from '../api/api';
import { Search, AlertTriangle, Phone, MessageSquare, Save, History } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

interface RecoveryLoan {
  id_recupero: number;
  id_prestamo: number;
  nombre: string;
  apellido: string;
  telefono: string;
  monto_original_deuda: string;
  saldo_pendiente_actual: string;
  saldo_total_pendiente: string;
  observaciones_gestion: string;
  fecha_pase_a_recupero: string;
}

const Recovery: React.FC = () => {
  const [list, setList] = useState<RecoveryLoan[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selected, setSelected] = useState<RecoveryLoan | null>(null);
  const [observation, setObservation] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchRecoveryList();
  }, []);

  const fetchRecoveryList = async () => {
    try {
      const response = await api.get('/recupero');
      setList(response.data);
    } catch (error) {
      console.error('Error fetching recovery list:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEdit = (item: RecoveryLoan) => {
    setSelected(item);
    setObservation(item.observaciones_gestion || '');
    setIsModalOpen(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    try {
      await api.put(`/recupero/${selected.id_recupero}`, { observaciones: observation });
      fetchRecoveryList();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error updating observation:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = list.filter(item => 
    `${item.nombre} ${item.apellido}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="p-6 max-w-7xl mx-auto w-full">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <AlertTriangle className="text-red-600" size={32} />
            Recupero de Cartera (Mora)
          </h1>
          <p className="text-gray-500">Gestión de deudas críticas y seguimiento de cobro extrajudicial</p>
        </header>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
          <div className="p-4 border-b border-gray-100 bg-gray-50/50">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Buscar deudor en mora..."
                className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-red-500 outline-none transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-semibold">
                  <th className="px-6 py-4">Deudor</th>
                  <th className="px-6 py-4">Deuda Original</th>
                  <th className="px-6 py-4">Saldo Pendiente</th>
                  <th className="px-6 py-4">Última Gestión</th>
                  <th className="px-6 py-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr><td colSpan={5} className="px-6 py-10 text-center text-gray-500">Cargando lista negra...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={5} className="px-6 py-10 text-center text-gray-500">No hay deudores en recupero</td></tr>
                ) : filtered.map(item => (
                  <tr key={item.id_recupero} className="hover:bg-red-50/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900">{item.apellido}, {item.nombre}</div>
                      <div className="text-sm text-gray-500 flex items-center gap-1">
                        <Phone size={12} /> {item.telefono || '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatCurrency(item.monto_original_deuda)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-black text-red-600">
                        {formatCurrency(item.saldo_total_pendiente)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-600 line-clamp-2 italic max-w-xs">
                        "{item.observaciones_gestion || 'Sin gestiones registradas'}"
                      </p>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleOpenEdit(item)}
                        className="bg-white hover:bg-red-50 text-red-600 border border-red-200 px-4 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ml-auto"
                      >
                        <MessageSquare size={16} />
                        Gestionar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Registrar Gestión de Cobro">
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="p-4 bg-gray-50 rounded-xl mb-4">
            <p className="text-xs font-bold text-gray-500 uppercase mb-1">Cliente</p>
            <p className="font-bold text-gray-900">{selected?.apellido}, {selected?.nombre}</p>
            <p className="text-sm text-red-600 font-bold mt-2">Saldo a recuperar: {formatCurrency(selected?.saldo_total_pendiente || '0')}</p>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Observaciones / Compromisos</label>
            <textarea 
              required
              rows={5}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-red-500 transition-all resize-none"
              placeholder="Ej: Se llamó, promete pagar la mitad el viernes..."
              value={observation}
              onChange={(e) => setObservation(e.target.value)}
            />
          </div>

          <button 
            type="submit" disabled={submitting}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-red-200 transition-all active:scale-95 disabled:opacity-50"
          >
            <div className="flex items-center justify-center gap-2">
              <Save size={20} />
              {submitting ? 'Guardando...' : 'Guardar Gestión'}
            </div>
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Recovery;
