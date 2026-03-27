import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/api';
import { Save, ArrowLeft, DollarSign, Calendar, Info } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

const CreateLoan: React.FC = () => {
  const navigate = useNavigate();
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    id_cliente: '',
    monto_capital: '',
    tasa_interes_mensual: '10',
    cantidad_cuotas: '1',
    destino_fondos: '',
    fecha_inicio: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const response = await api.get('/clientes');
      setClients(response.data);
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  const calculateTotal = () => {
    const capital = parseFloat(formData.monto_capital) || 0;
    const tasa = parseFloat(formData.tasa_interes_mensual) || 0;
    const cuotas = parseInt(formData.cantidad_cuotas) || 0;
    const interesTotal = capital * (tasa / 100) * cuotas;
    return capital + interesTotal;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/prestamos', formData);
      navigate('/prestamos');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al crear el préstamo');
    } finally {
      setLoading(false);
    }
  };

  const total = calculateTotal();
  const cuotaMonto = total / (parseInt(formData.cantidad_cuotas) || 1);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="p-6 max-w-4xl mx-auto w-full">
        <button 
          onClick={() => navigate('/prestamos')}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 transition-colors"
        >
          <ArrowLeft size={20} /> Volver a Préstamos
        </button>

        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Nuevo Préstamo</h1>
          <p className="text-gray-500">Configura los parámetros del crédito</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-6">
              {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 text-sm">{error}</div>}

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Cliente</label>
                <select 
                  required
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  value={formData.id_cliente}
                  onChange={(e) => setFormData({...formData, id_cliente: e.target.value})}
                >
                  <option value="">Selecciona un cliente</option>
                  {clients.map(c => (
                    <option key={c.id_cliente} value={c.id_cliente}>{c.apellido}, {c.nombre} ({c.dni})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Capital Solicitado</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                      type="number" required
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                      placeholder="0.00"
                      value={formData.monto_capital}
                      onChange={(e) => setFormData({...formData, monto_capital: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Fecha de Inicio</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                      type="date" required
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                      value={formData.fecha_inicio}
                      onChange={(e) => setFormData({...formData, fecha_inicio: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Tasa Mensual (%)</label>
                  <input 
                    type="number" required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    value={formData.tasa_interes_mensual}
                    onChange={(e) => setFormData({...formData, tasa_interes_mensual: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Cantidad de Cuotas</label>
                  <input 
                    type="number" required min="1"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    value={formData.cantidad_cuotas}
                    onChange={(e) => setFormData({...formData, cantidad_cuotas: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Destino de Fondos</label>
                <input 
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  placeholder="Ej: Capital de trabajo, Inversión..."
                  value={formData.destino_fondos}
                  onChange={(e) => setFormData({...formData, destino_fondos: e.target.value})}
                />
              </div>

              <button 
                type="submit" disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-95 disabled:opacity-50"
              >
                {loading ? 'Procesando...' : 'Crear Préstamo'}
              </button>
            </form>
          </div>

          <div className="space-y-6">
            <div className="bg-blue-600 rounded-2xl p-6 text-white shadow-xl shadow-blue-100">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Info size={20} /> Resumen del Crédito
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-blue-500/50">
                  <span className="text-blue-100 text-sm">Total a Cobrar</span>
                  <span className="text-xl font-bold">{formatCurrency(total)}</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-blue-500/50">
                  <span className="text-blue-100 text-sm">Valor de Cuota</span>
                  <span className="text-xl font-bold">{formatCurrency(cuotaMonto)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-blue-100 text-sm">Ganancia Estimada</span>
                  <span className="text-lg font-bold text-green-300">+{formatCurrency(total - (parseFloat(formData.monto_capital) || 0))}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Nota Importante</h4>
              <p className="text-sm text-gray-500 leading-relaxed">
                El sistema calcula las cuotas mensualmente a partir de la fecha de inicio seleccionada. Asegúrate de que los datos sean correctos antes de confirmar.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CreateLoan;
