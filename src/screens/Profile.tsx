import { motion } from 'motion/react';
import { User, Mail, Settings, Bell, Shield, LogOut, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { ConfirmModal } from '../components/ConfirmModal';

export function Profile({ user, logout }: { user: any, logout: () => void }) {
  const navigate = useNavigate();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Sesión cerrada con éxito');
    navigate('/login');
  };

  const professionalItems = (user.role === 'EMPLOYEE' || user.role === 'ADMIN') ? [
    { 
      icon: User, 
      label: 'Perfil Profesional', 
      color: 'bg-purple-100 text-purple-600',
      action: () => navigate('/manage-profile')
    }
  ] : [];

  const footerMenu = [
    { icon: Bell, label: 'Notificaciones', color: 'bg-blue-50 text-blue-600', action: () => toast('Próximamente', { icon: '🔔' }) },
    { icon: Shield, label: 'Privacidad', color: 'bg-green-50 text-green-600', action: () => toast('Próximamente', { icon: '🛡️' }) },
    { icon: Settings, label: 'Configuración', color: 'bg-gray-50 text-gray-600', action: () => toast('Próximamente', { icon: '⚙️' }) },
  ];

  const menuItems = [...professionalItems, ...footerMenu];

  return (
    <div className="flex-1 bg-gray-50 overflow-y-auto pb-24">
      <div className="bg-gradient-to-br from-pink-500 via-purple-600 to-purple-700 p-10 pt-16 rounded-b-[50px] shadow-2xl relative overflow-hidden">
        {/* Abstract background circles */}
        <div className="absolute top-[-20%] right-[-10%] w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-32 h-32 bg-pink-500/20 rounded-full blur-2xl"></div>

        <div className="flex flex-col items-center">
          <div className="w-24 h-24 bg-white p-1 rounded-[30px] shadow-xl mb-4 group transition-transform hover:scale-105 duration-300">
             <div className="w-full h-full bg-pink-50 rounded-[26px] flex items-center justify-center text-3xl font-black text-purple-600 overflow-hidden">
               {user.profileImage ? (
                 <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
               ) : (
                 user.name[0]
               )}
             </div>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight leading-none mb-2">{user.name}</h1>
          <p className="text-pink-100/80 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 mt-1">
            <Mail size={12} /> {user.email}
          </p>
          <div className="mt-4 px-4 py-1.5 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
            <span className="text-[10px] font-black text-white uppercase tracking-widest">{user.role}</span>
          </div>
        </div>
      </div>

      <div className="p-6 -mt-8">
        <div className="bg-white rounded-[40px] shadow-xl shadow-purple-500/5 p-4 space-y-2">
          {menuItems.map((item) => (
            <button 
              key={item.label}
              onClick={() => item.action?.()}
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50 rounded-3xl transition-colors group"
            >
              <div className="flex items-center gap-4">
                <div className={`${item.color} p-3 rounded-2xl`}>
                  <item.icon size={20} />
                </div>
                <span className="font-bold text-gray-700 tracking-tight">{item.label}</span>
              </div>
              <ChevronRight size={18} className="text-gray-300 group-hover:text-purple-500 transition-colors" />
            </button>
          ))}
          
          <div className="h-px bg-gray-50 mx-4 my-2"></div>
          
          <div className="p-4 bg-purple-50 rounded-3xl mb-2">
            <h4 className="text-xs font-bold text-purple-700 uppercase mb-1">App Móvil</h4>
            <p className="text-[10px] text-purple-600 leading-tight">
              Para instalar esta app como una **APK** en tu móvil:
              <br/>1. Abre este link en tu móvil.
              <br/>2. Pulsa en el menú del navegador.
              <br/>3. Selecciona "Instalar aplicación" o "Añadir a pantalla de inicio".
            </p>
          </div>

          <button 
            onClick={() => setConfirmLogout(true)}
            className="w-full flex items-center justify-between p-4 hover:bg-red-50 rounded-3xl transition-colors group"
          >
            <div className="flex items-center gap-4">
              <div className="bg-red-50 text-red-600 p-3 rounded-2xl">
                <LogOut size={20} />
              </div>
              <span className="font-bold text-red-600 tracking-tight">Cerrar sesión</span>
            </div>
            <ChevronRight size={18} className="text-gray-300 group-hover:text-red-500 transition-colors" />
          </button>
        </div>
      </div>

      <div className="px-10 text-center mt-6">
        <p className="text-[10px] text-gray-300 font-bold uppercase tracking-[0.2em]">GlowStyle v1.0.0 Beta</p>
      </div>

      <ConfirmModal
        isOpen={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={handleLogout}
        title="¿Cerrar Sesión?"
        message="¿Estás seguro de que deseas salir de tu cuenta?"
        confirmText="Salir ahora"
        variant="danger"
      />
    </div>
  );
}
