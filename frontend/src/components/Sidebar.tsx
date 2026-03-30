import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Landmark, Car, 
  AlertCircle, FileText, Calculator, LogOut, 
  User as UserIcon, Settings, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Resumen', path: '/' },
    { icon: Users, label: 'Clientes', path: '/clientes' },
    { icon: Landmark, label: 'Préstamos', path: '/prestamos' },
    { icon: AlertCircle, label: 'Mora', path: '/recupero' },
    { icon: Car, label: 'Vehículos', path: '/vehiculos' },
    { icon: Calculator, label: 'Liquidaciones', path: '/liquidaciones' },
    { icon: FileText, label: 'Reportes', path: '/reportes' },
  ];

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden" onClick={onClose} />
      )}

      <aside className={`
        fixed lg:sticky top-0 left-0 z-50 h-screen bg-white border-r border-slate-200 
        transition-all duration-300 ease-in-out shadow-xl lg:shadow-none
        ${isOpen ? 'w-64 translate-x-0' : 'w-64 -translate-x-full lg:translate-x-0'}
        flex flex-col
      `}>
        <div className="h-20 flex items-center justify-between px-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <img 
              src="/LogoFondoTransparente.jpg" 
              alt="Zero Préstamos Logo" 
              className="h-14 w-auto object-contain"
            />
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-400">
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => { if(window.innerWidth < 1024) onClose?.(); }}
              className={({ isActive }) => `
                flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all text-sm font-medium
                ${isActive 
                  ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/10' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}
              `}
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}

          {/* Solo visible para el admin */}
          {user?.rol === 'admin' && (
            <NavLink
              to="/usuarios"
              onClick={() => { if(window.innerWidth < 1024) onClose?.(); }}
              className={({ isActive }) => `
                flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all text-sm font-medium mt-6
                ${isActive 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/10' 
                  : 'text-slate-500 hover:bg-blue-50 hover:text-blue-600 border border-transparent hover:border-blue-100'}
              `}
            >
              <Settings size={18} />
              Usuarios
            </NavLink>
          )}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50 rounded-2xl p-3 flex items-center gap-3 mb-3 border border-slate-100">
            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate-400 border border-slate-200">
              <UserIcon size={14} />
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-slate-900 truncate">{user?.nombre}</p>
              <p className="text-[10px] text-slate-500 uppercase font-medium">{user?.rol}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all text-sm font-medium"
          >
            <LogOut size={18} />
            Cerrar Sesión
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
