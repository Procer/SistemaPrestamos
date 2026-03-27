import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Modal from '../components/Modal';
import api from '../api/api';
import { Search, Car, Plus, Settings, AlertCircle, Save } from 'lucide-react';
import { formatNumber } from '../utils/formatters';

interface Vehicle {
  id_vehiculo?: number;
  patente: string;
  marca: string;
  modelo: string;
  anio: number;
  vencimiento_seguro: string;
  proximo_service_km: number;
  estado_unidad: 'operativo' | 'taller' | 'siniestro' | 'fuera_servicio';
}

const Vehicles: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [formData, setFormData] = useState<Vehicle>({
    patente: '', marca: '', modelo: '', anio: new Date().getFullYear(),
    vencimiento_seguro: '', proximo_service_km: 0, estado_unidad: 'operativo'
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      const response = await api.get('/vehiculos');
      setVehicles(response.data);
    } catch (error) {
      console.error('Error fetching vehicles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (vehicle?: Vehicle) => {
    if (vehicle) {
      const formattedVehicle = {
        ...vehicle,
        vencimiento_seguro: vehicle.vencimiento_seguro ? vehicle.vencimiento_seguro.split('T')[0] : ''
      };
      setEditingVehicle(formattedVehicle);
      setFormData(formattedVehicle);
    } else {
      setEditingVehicle(null);
      setFormData({
        patente: '', marca: '', modelo: '', anio: new Date().getFullYear(),
        vencimiento_seguro: '', proximo_service_km: 0, estado_unidad: 'operativo'
      });
    }
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      if (editingVehicle) {
        await api.put(`/vehiculos/${editingVehicle.id_vehiculo}`, formData);
      } else {
        await api.post('/vehiculos', formData);
      }
      fetchVehicles();
      setIsModalOpen(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al guardar el vehículo');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: any = {
      operativo: 'bg-green-100 text-green-700 border-green-200',
      taller: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      siniestro: 'bg-red-100 text-red-700 border-red-200',
      fuera_servicio: 'bg-gray-100 text-gray-700 border-gray-200',
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${styles[status] || styles.fuera_servicio} uppercase tracking-wider`}>
        {status.replace('_', ' ')}
      </span>
    );
  };

  const filteredVehicles = vehicles.filter(v => 
    `${v.patente} ${v.marca} ${v.modelo}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="p-6 max-w-7xl mx-auto w-full">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestión de Vehículos</h1>
            <p className="text-gray-500">Flota de unidades asignadas a choferes DiDi</p>
          </div>
          <button 
            onClick={() => handleOpenModal()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-200 transition-all active:scale-95 w-fit"
          >
            <Plus size={20} />
            Nueva Unidad
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-3 bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-2">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Buscar por patente, marca o modelo..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="lg:col-span-3 text-center py-20 text-gray-500">Cargando flota...</div>
          ) : filteredVehicles.length === 0 ? (
            <div className="lg:col-span-3 text-center py-20 text-gray-500">No se encontraron vehículos</div>
          ) : filteredVehicles.map(v => (
            <div key={v.id_vehiculo} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all group relative overflow-hidden">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <Car size={24} />
                </div>
                {getStatusBadge(v.estado_unidad)}
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 mb-1">{v.marca} {v.modelo}</h3>
              <p className="text-sm font-mono font-bold text-blue-600 bg-blue-50 w-fit px-2 py-0.5 rounded border border-blue-100 mb-4">{v.patente}</p>
              
              <div className="space-y-3 pt-4 border-t border-gray-50">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500 flex items-center gap-1.5"><AlertCircle size={14} /> Seguro</span>
                  <span className="font-medium text-gray-700">{v.vencimiento_seguro ? new Date(v.vencimiento_seguro).toLocaleDateString() : '-'}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500 flex items-center gap-1.5"><Settings size={14} /> Próximo Service</span>
                  <span className="font-medium text-gray-700">{formatNumber(v.proximo_service_km, 0)} KM</span>
                </div>
              </div>

              <div className="mt-6 flex gap-2">
                <button 
                  onClick={() => handleOpenModal(v)}
                  className="flex-1 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 text-sm font-bold rounded-lg transition-colors border border-gray-200"
                >
                  Editar
                </button>
                <button className="px-3 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg transition-colors border border-gray-200">
                  Historial
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingVehicle ? 'Editar Vehículo' : 'Nueva Unidad'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{error}</div>}
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Patente</label>
              <input 
                required
                placeholder="ABC-123"
                className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono"
                value={formData.patente}
                onChange={(e) => setFormData({...formData, patente: e.target.value.toUpperCase()})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Estado</label>
              <select 
                className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white"
                value={formData.estado_unidad}
                onChange={(e) => setFormData({...formData, estado_unidad: e.target.value as any})}
              >
                <option value="operativo">Operativo</option>
                <option value="taller">En Taller</option>
                <option value="siniestro">Siniestro</option>
                <option value="fuera_servicio">Fuera de Servicio</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Marca</label>
              <input 
                required
                className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                value={formData.marca}
                onChange={(e) => setFormData({...formData, marca: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Modelo</label>
              <input 
                required
                className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                value={formData.modelo}
                onChange={(e) => setFormData({...formData, modelo: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Año</label>
              <input 
                type="number"
                className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                value={formData.anio}
                onChange={(e) => setFormData({...formData, anio: parseInt(e.target.value)})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Próximo Service (KM)</label>
              <input 
                type="number"
                className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                value={formData.proximo_service_km}
                onChange={(e) => setFormData({...formData, proximo_service_km: parseInt(e.target.value)})}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Vencimiento Seguro</label>
            <input 
              type="date"
              className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              value={formData.vencimiento_seguro}
              onChange={(e) => setFormData({...formData, vencimiento_seguro: e.target.value})}
            />
          </div>

          <button 
            type="submit" 
            disabled={submitting}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-95 disabled:opacity-50"
          >
            <div className="flex items-center justify-center gap-2">
              <Save size={20} />
              {submitting ? 'Guardando...' : 'Guardar Unidad'}
            </div>
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Vehicles;

