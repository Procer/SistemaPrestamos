import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, User as UserIcon, Landmark } from 'lucide-react';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-2 text-blue-600">
        <Landmark size={28} />
        <span className="text-xl font-bold text-gray-900 tracking-tight">PrestamosZSG</span>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
            <UserIcon size={20} />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-bold text-gray-900 leading-none">{user?.nombre}</p>
            <p className="text-xs text-gray-500 capitalize">{user?.rol}</p>
          </div>
        </div>

        <button 
          onClick={logout}
          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
          title="Cerrar Sesión"
        >
          <LogOut size={22} />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
