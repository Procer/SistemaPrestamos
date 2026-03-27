import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Modal from '../components/Modal';
import api from '../api/api';
import { Search, UserPlus, Phone, Mail, MapPin, Edit2, Save } from 'lucide-react';
import { formatCurrency, formatNumber } from '../utils/formatters';

// Updated Client interface to include financial metrics
interface Client {
  id_cliente?: number;
  dni: string;
  nombre: string;
  apellido: string;
  telefono: string;
  email: string;
  domicilio: string;
  // New fields for financial metrics
  total_capital_lent: number;
  total_interest_expected: number;
  realized_profit: number;
  current_balance: number;
  total_paid_quotas: number;
  total_quotas: number;
}

// Interface for the overall financial summary
interface FinancialSummary {
  overall_total_capital_lent: number;
  overall_realized_profit: number;
}

const Clients: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingClients, setLoadingClients] = useState(true); // Renamed for clarity
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [formData, setFormData] = useState<Client>({
    dni: '', nombre: '', apellido: '', telefono: '', email: '', domicilio: '',
    total_capital_lent: 0, total_interest_expected: 0, realized_profit: 0, current_balance: 0, total_paid_quotas: 0, total_quotas: 0
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // State for the overall financial summary
  const [financialSummary, setFinancialSummary] = useState<FinancialSummary>({
    overall_total_capital_lent: 0,
    overall_realized_profit: 0,
  });
  const [summaryLoading, setSummaryLoading] = useState(true);

  useEffect(() => {
    fetchClients();
    fetchFinancialSummary(); // Fetch summary data when component mounts
  }, []);

  const fetchClients = async () => {
    try {
      const response = await api.get('/clientes');
      setClients(response.data);
    } catch (error) {
      console.error('Error fetching clients:', error);
    } finally {
      setLoadingClients(false);
    }
  };

  const fetchFinancialSummary = async () => {
    try {
      const response = await api.get('/resumen-general'); // New API endpoint for summary
      setFinancialSummary(response.data);
    } catch (error) {
      console.error('Error fetching financial summary:', error);
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleOpenModal = (client?: Client) => {
    if (client) {
      setEditingClient(client);
      setFormData({
        ...client,
        total_capital_lent: client.total_capital_lent ?? 0,
        total_interest_expected: client.total_interest_expected ?? 0,
        realized_profit: client.realized_profit ?? 0,
        current_balance: client.current_balance ?? 0,
        total_paid_quotas: client.total_paid_quotas ?? 0,
        total_quotas: client.total_quotas ?? 0,
      });
    } else {
      setEditingClient(null);
      setFormData({ dni: '', nombre: '', apellido: '', telefono: '', email: '', domicilio: '',
                   total_capital_lent: 0, total_interest_expected: 0, realized_profit: 0, current_balance: 0, total_paid_quotas: 0, total_quotas: 0 });
    }
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const dataToSend = { ...formData };
      if (!editingClient) { // If creating a new client, exclude financial fields
        delete dataToSend.total_capital_lent;
        delete dataToSend.total_interest_expected;
        delete dataToSend.realized_profit;
        delete dataToSend.current_balance;
        delete dataToSend.total_paid_quotas;
        delete dataToSend.total_quotas;
      }

      if (editingClient) {
        await api.put(`/clientes/${editingClient.id_cliente}`, dataToSend);
      } else {
        await api.post('/clientes', dataToSend);
      }
      fetchClients();
      setIsModalOpen(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al guardar el cliente');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredClients = clients.filter(client => 
    `${client.nombre} ${client.apellido} ${client.dni}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Helper function to format percentage
  const formatPercentage = (paid: number | null | undefined, total: number | null | undefined) => {
    if (paid === null || paid === undefined || total === null || total === undefined || total === 0) return '-';
    const percentage = (paid / total) * 100;
    return `${formatNumber(percentage, 1)}%`; 
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="p-6 max-w-7xl mx-auto w-full">
        
        {/* Overall Financial Summary Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Resumen General Financiero</h2>
          {summaryLoading ? (
            <p className="text-gray-500">Cargando resumen...</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-500 uppercase">Capital Total Invertido</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(financialSummary.overall_total_capital_lent)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 uppercase">Ganancia Total Realizada</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(financialSummary.overall_realized_profit)}</p>
              </div>
            </div>
          )}
        </div>
        {/* End of Overall Financial Summary Section */}

        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestión de Clientes</h1>
            <p className="text-gray-500">Administra la base de deudores y choferes</p>
          </div>
          <button 
            onClick={() => handleOpenModal()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-200 transition-all active:scale-95 w-fit"
          >
            <UserPlus size={20} />
            Nuevo Cliente
          </button>
        </header>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
            <div className="relative max-w-md w-full md:w-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Buscar por nombre, apellido o DNI..."
                className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-semibold">
                  <th className="px-6 py-4">Cliente</th>
                  <th className="px-6 py-4">Contacto</th>
                  <th className="px-6 py-4">Domicilio</th>
                  {/* New Financial Headers */}
                  <th className="px-6 py-4 text-center">Capital Prestado</th>
                  <th className="px-6 py-4 text-center">Ganancia Realizada</th>
                  <th className="px-6 py-4 text-center">Saldo Actual</th>
                  <th className="px-6 py-4 text-center">Fiabilidad Pago</th>
                  <th className="px-6 py-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loadingClients ? ( // Use loadingClients here
                  <tr><td colSpan={8} className="px-6 py-10 text-center text-gray-500">Cargando clientes...</td></tr>
                ) : filteredClients.length === 0 ? (
                  <tr><td colSpan={8} className="px-6 py-10 text-center text-gray-500">No se encontraron clientes</td></tr>
                ) : filteredClients.map(client => (
                  <tr key={client.id_cliente} className="hover:bg-gray-50/80 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900">{client.apellido}, {client.nombre}</div>
                      <div className="text-sm text-gray-500">DNI: {client.dni}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Phone size={14} className="text-gray-400" /> {client.telefono || '-'}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Mail size={14} className="text-gray-400" /> {client.email || '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-gray-400" /> {client.domicilio || '-'}
                      </div>
                    </td>
                    {/* New Financial Data Cells */}
                    <td className="px-6 py-4 text-center text-sm font-medium">
                      {formatCurrency(client.total_capital_lent)}
                    </td>
                    <td className="px-6 py-4 text-center text-sm font-bold text-green-600">
                      {formatCurrency(client.realized_profit)}
                    </td>
                    <td className="px-6 py-4 text-center text-sm font-medium">
                      {formatCurrency(client.current_balance)}
                    </td>
                    <td className="px-6 py-4 text-center text-sm font-medium">
                      {formatPercentage(client.total_paid_quotas, client.total_quotas)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleOpenModal(client)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all" 
                        title="Editar"
                      >
                        <Edit2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingClient ? 'Editar Cliente' : 'Nuevo Cliente'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{error}</div>}
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">DNI</label>
              <input 
                required
                className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                value={formData.dni}
                onChange={(e) => setFormData({...formData, dni: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Teléfono</label>
              <input 
                className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                value={formData.telefono}
                onChange={(e) => setFormData({...formData, telefono: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Nombre</label>
              <input 
                required
                className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                value={formData.nombre}
                onChange={(e) => setFormData({...formData, nombre: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Apellido</label>
              <input 
                required
                className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                value={formData.apellido}
                onChange={(e) => setFormData({...formData, apellido: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Email</label>
            <input 
              type="email"
              className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Domicilio</label>
            <textarea 
              className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none"
              rows={3}
              value={formData.domicilio}
              onChange={(e) => setFormData({...formData, domicilio: e.target.value})}
            />
          </div>

          <button 
            type="submit" 
            disabled={submitting}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-95 disabled:opacity-50"
          >
            <div className="flex items-center justify-center gap-2">
              <Save size={20} />
              {submitting ? 'Guardando...' : 'Guardar Cliente'}
            </div>
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Clients;
