import React, { useState, useEffect } from 'react';
import { UserPlus, Trash2, Shield, User as UserIcon } from 'lucide-react';
import axios from 'axios';

interface Usuario {
  id_usuario: number;
  nombre_completo: string;
  username: string;
  rol: string;
  estado: number;
}

const Usuarios: React.FC = () => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    nombre_completo: '',
    username: '',
    password: '',
    rol: 'operador'
  });

  const fetchUsuarios = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:3000/api/auth/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsuarios(response.data);
    } catch (err) {
      console.error('Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:3000/api/auth/register', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowModal(false);
      setFormData({ nombre_completo: '', username: '', password: '', rol: 'operador' });
      fetchUsuarios();
    } catch (err) {
      alert('Error al crear usuario');
    }
  };

  const toggleEstado = async (id: number, estadoActual: number) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:3000/api/auth/users/${id}/status`, {
        estado: estadoActual === 1 ? 0 : 1
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchUsuarios();
    } catch (err) {
      alert('Error al actualizar estado');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestión de Usuarios</h1>
          <p className="text-slate-500 text-sm">Administra quiénes tienen acceso al sistema.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-blue-700 transition-all"
        >
          <UserPlus size={18} /> Nuevo Usuario
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase">Usuario</th>
              <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase">Rol</th>
              <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase">Estado</th>
              <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {usuarios.map((u) => (
              <tr key={u.id_usuario} className="hover:bg-slate-50/50 transition-all">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                      <UserIcon size={14} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{u.nombre_completo}</p>
                      <p className="text-[11px] text-slate-400">@{u.username}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${u.rol === 'admin' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-600'}`}>
                    {u.rol}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`text-[10px] font-bold uppercase ${u.estado === 1 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {u.estado === 1 ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  {u.username !== 'admin' && (
                    <button 
                      onClick={() => toggleEstado(u.id_usuario, u.estado)}
                      className={`p-2 rounded-lg transition-all ${u.estado === 1 ? 'text-rose-400 hover:bg-rose-50 hover:text-rose-600' : 'text-emerald-400 hover:bg-emerald-50 hover:text-emerald-600'}`}
                      title={u.estado === 1 ? 'Desactivar' : 'Activar'}
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal - Simplificado para el ejemplo */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 animate-in zoom-in duration-200">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Registrar Usuario</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input 
                type="text" 
                placeholder="Nombre Completo" 
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.nombre_completo}
                onChange={e => setFormData({...formData, nombre_completo: e.target.value})}
                required
              />
              <input 
                type="text" 
                placeholder="Nombre de Usuario" 
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.username}
                onChange={e => setFormData({...formData, username: e.target.value})}
                required
              />
              <input 
                type="password" 
                placeholder="Contraseña" 
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})}
                required
              />
              <select 
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.rol}
                onChange={e => setFormData({...formData, rol: e.target.value})}
              >
                <option value="operador">Operador</option>
                <option value="admin">Administrador</option>
              </select>
              <div className="flex gap-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-50 transition-all"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="flex-1 bg-slate-900 text-white px-4 py-3 rounded-xl font-bold hover:bg-slate-800 transition-all"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Usuarios;
