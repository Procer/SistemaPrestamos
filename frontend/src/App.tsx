import React, { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { Menu } from 'lucide-react'
import Sidebar from './components/Sidebar'
import Home from './pages/Home'
import Login from './pages/Login'
import Clients from './pages/Clients'
import Vehicles from './pages/Vehicles'
import Loans from './pages/Loans'
import CreateLoan from './pages/CreateLoan'
import LoanDetails from './pages/LoanDetails'
import Recovery from './pages/Recovery'
import Settlements from './pages/Settlements'
import Reports from './pages/Reports'
import Usuarios from './pages/Users'
// import LandingPage from './homepage/LandingPage' // Comentado o eliminado

const ProtectedLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  
  if (!isAuthenticated) return <Navigate to="/login" />

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <h1 className="font-bold text-slate-900">
              ZERO<span className="text-blue-600">PRÉSTAMOS</span>
            </h1>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 text-slate-500 hover:bg-slate-50 rounded-lg"
          >
            <Menu size={24} />
          </button>
        </header>

        <main className="flex-1 p-4 md:p-8 lg:p-10 overflow-x-hidden">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <Router basename="/sistema">
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<ProtectedLayout><Home /></ProtectedLayout>} />
          <Route path="/clientes" element={<ProtectedLayout><Clients /></ProtectedLayout>} />
          <Route path="/vehiculos" element={<ProtectedLayout><Vehicles /></ProtectedLayout>} />
          <Route path="/prestamos" element={<ProtectedLayout><Loans /></ProtectedLayout>} />
          <Route path="/prestamos/nuevo" element={<ProtectedLayout><CreateLoan /></ProtectedLayout>} />
          <Route path="/prestamos/:id" element={<ProtectedLayout><LoanDetails /></ProtectedLayout>} />
          <Route path="/recupero" element={<ProtectedLayout><Recovery /></ProtectedLayout>} />
          <Route path="/liquidaciones" element={<ProtectedLayout><Settlements /></ProtectedLayout>} />
          <Route path="/reportes" element={<ProtectedLayout><Reports /></ProtectedLayout>} />
          <Route path="/usuarios" element={<ProtectedLayout><Usuarios /></ProtectedLayout>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
