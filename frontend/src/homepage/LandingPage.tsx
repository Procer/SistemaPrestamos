import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, ArrowRight } from 'lucide-react';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full bg-white rounded-[2.5rem] p-10 shadow-2xl shadow-slate-200 border border-slate-100 text-center animate-in fade-in zoom-in duration-700">
        
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <img 
            src="/LogoFondoTransparente.jpg" 
            alt="Zero Préstamos" 
            className="h-32 w-auto object-contain drop-shadow-md"
          />
        </div>

        {/* Información */}
        <h1 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">
          Préstamos a tu medida
        </h1>
        <p className="text-slate-500 font-medium leading-relaxed mb-10">
          Obtené tu microcrédito de forma rápida, sencilla y transparente. 
          Escribinos ahora para recibir asesoramiento personalizado.
        </p>

        {/* Botones de Acción */}
        <div className="space-y-4">
          <a 
            href="https://wa.me/TUNUMERODEWHATSAPP" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-3 w-full py-5 bg-[#25D366] text-white font-black rounded-3xl hover:bg-[#20ba5a] transition-all shadow-xl shadow-green-500/20 active:scale-95"
          >
            <MessageCircle size={24} />
            Consultar por WhatsApp
          </a>

          <button 
            onClick={() => navigate('/login')}
            className="flex items-center justify-center gap-2 w-full py-4 text-slate-400 font-bold hover:text-slate-600 transition-colors text-sm"
          >
            Acceso al Sistema
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Footer simple */}
      <p className="mt-12 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
        &copy; 2024 Zero Préstamos. Gestión de Capital.
      </p>
    </div>
  );
};

export default LandingPage;
