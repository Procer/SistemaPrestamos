import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/api';
import { ArrowLeft, User, DollarSign, Calendar, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

interface Quote {
  id_cuota: number;
  nro_cuota: number;
  monto_cuota: string;
  fecha_vencimiento: string;
  fecha_pago: string | null;
  monto_pagado: string;
  estado_cuota: 'pendiente' | 'pagado' | 'parcial' | 'vencido';
}

const LoanDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState<number | null>(null);

  useEffect(() => {
    fetchLoanDetails();
  }, [id]);

  const fetchLoanDetails = async () => {
    try {
      const response = await api.get(`/prestamos/${id}`);
      setData(response.data);
    } catch (error) {
      console.error('Error fetching loan details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async (idCuota: number, monto: string) => {
    if (!window.confirm(`¿Confirmar pago de ${formatCurrency(monto)}?`)) return;
    
    setPaying(idCuota);
    try {
      await api.post(`/prestamos/cuota/${idCuota}/pago`, { monto_pagado: monto });
      fetchLoanDetails();
    } catch (error) {
      console.error('Error paying quote:', error);
      alert('Error al registrar el pago');
    } finally {
      setPaying(null);
    }
  };

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Cargando...</div>;
  if (!data) return <div className="min-h-screen bg-gray-50 flex items-center justify-center">No se encontró el préstamo</div>;

  const { loan, quotes } = data;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="p-6 max-w-6xl mx-auto w-full">
        <button 
          onClick={() => navigate('/prestamos')}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 transition-colors"
        >
          <ArrowLeft size={20} /> Volver
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                  <User size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{loan.apellido}, {loan.nombre}</h2>
                  <p className="text-sm text-gray-500">DNI: {loan.dni}</p>
                </div>
              </div>
              
              <div className="space-y-4 pt-4 border-t border-gray-50 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Capital entregado</span>
                  <span className="font-bold text-gray-900">{formatCurrency(loan.monto_capital)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Tasa Mensual</span>
                  <span className="font-bold text-gray-900">{loan.tasa_interes_mensual}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Plazo</span>
                  <span className="font-bold text-gray-900">{loan.cantidad_cuotas} meses</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-gray-50">
                  <span className="text-gray-900 font-bold">Total a cobrar</span>
                  <span className="text-blue-600 font-black text-lg">{formatCurrency(loan.monto_total_con_interes)}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-gray-900 mb-4">Estado del Préstamo</h3>
              <div className="flex items-center gap-3 p-3 bg-blue-50 text-blue-700 rounded-xl border border-blue-100">
                <CheckCircle2 size={20} />
                <span className="font-bold uppercase tracking-wider text-sm">{loan.estado}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                <h3 className="font-bold text-gray-900 text-lg">Plan de Cuotas</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-semibold">
                      <th className="px-6 py-4 text-center">Nro</th>
                      <th className="px-6 py-4">Vencimiento</th>
                      <th className="px-6 py-4">Monto</th>
                      <th className="px-6 py-4">Estado</th>
                      <th className="px-6 py-4 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {quotes.map((q: Quote) => (
                      <tr key={q.id_cuota} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 text-center font-bold text-gray-400">{q.nro_cuota}</td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-700">
                          {new Date(q.fecha_vencimiento).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-bold text-gray-900">{formatCurrency(q.monto_cuota)}</div>
                          {parseFloat(q.monto_pagado) > 0 && (
                            <div className="text-xs text-green-600">Pagado: {formatCurrency(q.monto_pagado)}</div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold border uppercase ${
                            q.estado_cuota === 'pagado' ? 'bg-green-100 text-green-700 border-green-200' :
                            q.estado_cuota === 'parcial' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                            'bg-gray-100 text-gray-600 border-gray-200'
                          }`}>
                            {q.estado_cuota}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {q.estado_cuota !== 'pagado' ? (
                            <button 
                              onClick={() => handlePay(q.id_cuota, q.monto_cuota)}
                              disabled={paying === q.id_cuota}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-sm font-bold shadow-md shadow-blue-100 transition-all active:scale-95 disabled:opacity-50"
                            >
                              {paying === q.id_cuota ? '...' : 'Pagar'}
                            </button>
                          ) : (
                            <div className="text-green-600 flex justify-end">
                              <CheckCircle2 size={20} />
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LoanDetails;
