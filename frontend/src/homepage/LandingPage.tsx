import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowRight, Landmark, Car, Shield, BarChart3, 
  CheckCircle2, ChevronRight, Menu, X 
} from 'lucide-react';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const features = [
    {
      icon: Landmark,
      title: "Microcréditos Core",
      desc: "Gestión integral de préstamos con motor de amortización automático (Sistema Francés/Directo) y seguimiento de cuotas en tiempo real."
    },
    {
      icon: Car,
      title: "Activos Automotrices",
      desc: "Control total de flota (Autos DiDi). Gestión de seguros, servicios, mantenimiento y liquidación de recaudación neta de choferes."
    },
    {
      icon: Shield,
      title: "Módulo de Recupero",
      desc: "Seguimiento especializado de mora temprana y tardía. Herramientas de refinanciación y registro de gestiones de cobro."
    },
    {
      icon: BarChart3,
      title: "Business Intelligence",
      desc: "Visualización de ROI mensual, proyección de cashflow basada en cuotas activas y reportes de rentabilidad por unidad."
    }
  ];

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* Navigation */}
      <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img 
              src="/LogoFondoTransparente.jpg" 
              alt="Zero Préstamos Logo" 
              className="h-12 w-auto object-contain"
            />
            <h1 className="text-xl font-black tracking-tighter hidden sm:block">
              ZERO<span className="text-blue-600">PRÉSTAMOS</span>
            </h1>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#servicios" className="text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors">Servicios</a>
            <a href="#nosotros" className="text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors">Nosotros</a>
            <button 
              onClick={() => navigate('/login')}
              className="px-6 py-2.5 bg-slate-900 text-white text-sm font-bold rounded-full hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10 active:scale-95"
            >
              Entrar al Sistema
            </button>
          </div>

          <button className="md:hidden text-slate-600" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-100 p-6 space-y-4 animate-in slide-in-from-top-2">
            <a href="#servicios" className="block text-lg font-bold text-slate-900" onClick={() => setIsMenuOpen(false)}>Servicios</a>
            <a href="#nosotros" className="block text-lg font-bold text-slate-900" onClick={() => setIsMenuOpen(false)}>Nosotros</a>
            <button 
              onClick={() => navigate('/login')}
              className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl"
            >
              Entrar al Sistema
            </button>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-20 lg:pt-56 lg:pb-32 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full -z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-slate-400/10 rounded-full blur-3xl animate-pulse delay-700" />
        </div>

        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex justify-center mb-10 animate-in fade-in slide-in-from-bottom-2 duration-1000">
            <img 
              src="/LogoFondoBlanco.jpg" 
              alt="Zero Préstamos Logo Large" 
              className="h-40 w-auto object-contain drop-shadow-2xl"
            />
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-full mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <CheckCircle2 size={16} />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Gestión Financiera de Próxima Generación</span>
          </div>
          
          <h1 className="text-5xl lg:text-7xl font-black text-slate-900 tracking-tight leading-[0.95] mb-8 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-100">
            Control total de tu <br />
            <span className="text-blue-600">Capital y Activos.</span>
          </h1>
          
          <p className="max-w-2xl mx-auto text-lg text-slate-500 font-medium leading-relaxed mb-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
            Plataforma centralizada para la gestión de microcréditos, liquidación de flotas automotrices y seguimiento de mora. Eficiencia operativa en un solo lugar.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-300">
            <button 
              onClick={() => navigate('/login')}
              className="w-full sm:w-auto px-8 py-5 bg-blue-600 text-white font-black rounded-3xl hover:bg-blue-700 transition-all shadow-2xl shadow-blue-600/30 flex items-center justify-center gap-3 active:scale-95"
            >
              Comenzar ahora
              <ArrowRight size={20} />
            </button>
            <a 
              href="#servicios"
              className="w-full sm:w-auto px-8 py-5 bg-white text-slate-900 font-bold border border-slate-200 rounded-3xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              Ver soluciones
            </a>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="servicios" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-3xl lg:text-5xl font-black text-slate-900 tracking-tight mb-4">Soluciones Integrales</h2>
            <p className="text-slate-500 font-medium">Diseñado para la escalabilidad y la toma de decisiones basada en datos.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((f, i) => (
              <div 
                key={i} 
                className="group p-8 bg-white rounded-[2.5rem] border border-slate-200/50 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all hover:-translate-y-2"
              >
                <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <f.icon size={28} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-4 tracking-tight">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed font-medium">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 bg-slate-900 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-blue-600 -skew-x-12 translate-x-1/2 opacity-20" />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl lg:text-5xl font-black leading-tight mb-8">
                Optimiza tus finanzas con <br />
                <span className="text-blue-500">precisión absoluta.</span>
              </h2>
              <div className="space-y-6">
                {[
                  "Elimina la dispersión de información en hojas de Excel.",
                  "Trazabilidad completa de movimientos y auditoría.",
                  "Consistencia lógica y validación automática de cuotas.",
                  "Acceso multi-usuario con control de roles jerárquico."
                ].map((text, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                      <ChevronRight size={14} />
                    </div>
                    <p className="font-semibold text-slate-300">{text}</p>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-white/5 backdrop-blur-lg border border-white/10 p-10 rounded-[3rem] shadow-2xl">
              <div className="grid grid-cols-2 gap-8 text-center">
                <div>
                  <p className="text-4xl font-black text-blue-500 mb-2">100%</p>
                  <p className="text-xs uppercase font-bold tracking-widest text-slate-400">Digital</p>
                </div>
                <div>
                  <p className="text-4xl font-black text-white mb-2">+ ROI</p>
                  <p className="text-xs uppercase font-bold tracking-widest text-slate-400">Mensual</p>
                </div>
                <div>
                  <p className="text-4xl font-black text-white mb-2">Real</p>
                  <p className="text-xs uppercase font-bold tracking-widest text-slate-400">Time data</p>
                </div>
                <div>
                  <p className="text-4xl font-black text-blue-500 mb-2">Safe</p>
                  <p className="text-xs uppercase font-bold tracking-widest text-slate-400">Encryption</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex justify-center mb-6">
            <img 
              src="/LogoFondoTransparente.jpg" 
              alt="Zero Préstamos Logo" 
              className="h-16 w-auto object-contain grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-500"
            />
          </div>
          <h2 className="text-2xl font-black tracking-tighter mb-8">
            ZERO<span className="text-blue-600">PRÉSTAMOS</span>
          </h2>
          <p className="text-slate-400 text-sm font-medium uppercase tracking-[0.2em] mb-12">
            Plataforma de Gestión de Capital y Activos
          </p>
          <div className="flex justify-center gap-8 mb-12 font-bold text-sm text-slate-600">
            <a href="#" className="hover:text-blue-600 transition-colors">Términos</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Privacidad</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Soporte</a>
          </div>
          <p className="text-slate-300 text-[10px] font-bold uppercase tracking-widest">
            &copy; 2024 Zero Préstamos. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
