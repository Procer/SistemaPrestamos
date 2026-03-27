import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Modal from '../components/Modal';
import api from '../api/api';
import { Plus, Calculator, Calendar, Car, User, DollarSign, Save } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

interface Settlement {
  id_operacion: number;
  patente: string;
  marca: string;
  modelo: string;
  nombre: string;
  apellido: string;
  fecha_rendicion: string;
  recaudacion_bruta: string;
  comision_plataforma: string;
  gastos_combustible: string;
  gastos_mantenimiento: string;
  ganancia_neta_unidad: string;
}

const Settlements: React.FC = () => {
  const [list, setList] = useState<Settlement[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    id_vehiculo: '',
    id_chofer: '',
    fecha_rendicion: new Date().toISOString().split('T')[0],
    recaudacion_bruta: '',
    comision_plataforma: '0',
    gastos_combustible: '0',
    gastos_mantenimiento: '0'
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [sRes, vRes, cRes] = await Promise.all([
        api.get('/liquidaciones'),
        api.get('/vehiculos'),
        api.get('/clientes')
      ]);
      setList(sRes.data);
      setVehicles(vRes.data);
      setClients(cRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateNet = () => {
    const gross = parseFloat(formData.recaudacion_bruta) || 0;
    const comm = parseFloat(formData.comision_plataforma) || 0;
    const fuel = parseFloat(formData.gastos_combustible) || 0;
    const maint = parseFloat(formData.gastos_mantenimiento) || 0;
    return gross - comm - fuel - maint;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/liquidaciones', formData);
      fetchData();
      setIsModalOpen(false);
      setFormData({
        id_vehiculo: '', id_chofer: '', 
        fecha_rendicion: new Date().toISOString().split('T')[0],
        recaudacion_bruta: '', comision_plataforma: '0', 
        gastos_combustible: '0', gastos_mantenimiento: '0'
      });
    } catch (error) {
      console.error('Error creating settlement:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const netResult = calculateNet();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="p-6 max-w-7xl mx-auto w-full">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Calculator className="text-blue-600" size={32} />
              Liquidación de Choferes
            </h1>
            <p className="text-gray-500">Cálculo de recaudación neta DiDi y control de gastos</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-200 transition-all active:scale-95 w-fit"
          >
            <Plus size={20} />
            Nueva Liquidación
          </button>
        </header>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-semibold">
                  <th className="px-6 py-4">Fecha</th>
                  <th className="px-6 py-4">Vehículo</th>
                  <th className="px-6 py-4">Chofer</th>
                  <th className="px-6 py-4 text-right">Recaudación Bruta</th>
                  <th className="px-6 py-4 text-right">Gastos/Comisión</th>
                  <th className="px-6 py-4 text-right font-bold text-gray-900">Ganancia Neta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-500">Cargando liquidaciones...</td></tr>
                ) : list.length === 0 ? (
                  <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-500">No hay liquidaciones registradas</td></tr>
                ) : list.map(item => (
                  <tr key={item.id_operacion} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(item.fecha_rendicion).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900">{item.patente}</div>
                      <div className="text-xs text-gray-500">{item.marca} {item.modelo}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700 font-medium">
                      {item.apellido}, {item.nombre}
                    </td>
                    <td className="px-6 py-4 text-right text-sm">
                      {formatCurrency(item.recaudacion_bruta)}
                    </td>
                    <td className="px-6 py-4 text-right text-sm text-red-500">
                      -{formatCurrency(parseFloat(item.comision_plataforma) + parseFloat(item.gastos_combustible) + parseFloat(item.gastos_mantenimiento))}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="font-black text-green-600 text-lg">
                        {formatCurrency(item.ganancia_neta_unidad)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nueva Liquidación">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Vehículo</label>
              <div className="relative">
                <Car className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <select 
                  required
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  value={formData.id_vehiculo}
                  onChange={(e) => setFormData({...formData, id_vehiculo: e.target.value})}
                >
                  <option value="">Seleccionar...</option>
                  {vehicles.map(v => <option key={v.id_vehiculo} value={v.id_vehiculo}>{v.patente} - {v.modelo}</option>)}
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Chofer</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <select 
                  required
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  value={formData.id_chofer}
                  onChange={(e) => setFormData({...formData, id_chofer: e.target.value})}
                >
                  <option value="">Seleccionar...</option>
                  {clients.map(c => <option key={c.id_cliente} value={c.id_cliente}>{c.apellido}, {c.nombre}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Fecha de Rendición</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="date" required
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                value={formData.fecha_rendicion}
                onChange={(e) => setFormData({...formData, fecha_rendicion: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Recaudación Bruta (App)</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="number" required placeholder="0.00"
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all text-lg font-bold"
                value={formData.recaudacion_bruta}
                onChange={(e) => setFormData({...formData, recaudacion_bruta: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase">Comisión App</label>
              <input 
                type="number"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                value={formData.comision_plataforma}
                onChange={(e) => setFormData({...formData, comision_plataforma: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase">Combustible</label>
              <input 
                type="number"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                value={formData.gastos_combustible}
                onChange={(e) => setFormData({...formData, gastos_combustible: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase">Mantenimiento</label>
              <input 
                type="number"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                value={formData.gastos_mantenimiento}
                onChange={(e) => setFormData({...formData, gastos_mantenimiento: e.target.value})}
              />
            </div>
          </div>

          <div className="p-4 bg-green-50 rounded-xl border border-green-100 flex justify-between items-center">
            <span className="font-bold text-green-700">GANANCIA NETA:</span>
            <span className="text-2xl font-black text-green-600">{formatCurrency(netResult)}</span>
          </div>

          <button 
            type="submit" disabled={submitting}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-95 disabled:opacity-50"
          >
            <div className="flex items-center justify-center gap-2">
              <Save size={20} />
              {submitting ? 'Procesando...' : 'Confirmar Liquidación'}
            </div>
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Settlements;
