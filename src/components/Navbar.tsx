import { NavLink } from 'react-router-dom';
import { Home, Calendar, User, LayoutDashboard, Briefcase, LogOut } from 'lucide-react';

export function Navbar({ logout, role }: { logout: () => void, role: string }) {
  return (
    <nav className="absolute bottom-6 left-6 right-6 max-w-md mx-auto bg-white/90 backdrop-blur-2xl border border-white/50 rounded-[35px] px-8 py-3 flex justify-between items-center z-50 shadow-2xl shadow-purple-500/20">
      <NavLink 
        to="/" 
        className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-purple-600 scale-110' : 'text-gray-400 hover:text-purple-300'}`}
      >
        {({ isActive }) => (
          <>
            <Home size={22} strokeWidth={isActive ? 2.5 : 2} />
            <span className="text-[10px] font-bold">Inicio</span>
          </>
        )}
      </NavLink>

      <NavLink 
        to="/my-appointments" 
        className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-purple-600 scale-110' : 'text-gray-400 hover:text-purple-300'}`}
      >
        {({ isActive }) => (
          <>
            <Calendar size={22} strokeWidth={isActive ? 2.5 : 2} />
            <span className="text-[10px] font-bold">Mis Citas</span>
          </>
        )}
      </NavLink>

      {role === 'ADMIN' && (
        <NavLink 
          to="/admin" 
          className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-purple-600 scale-110' : 'text-gray-400 hover:text-purple-300'}`}
        >
          {({ isActive }) => (
            <>
              <LayoutDashboard size={22} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-bold">Admin</span>
            </>
          )}
        </NavLink>
      )}

      {role === 'EMPLOYEE' && (
        <NavLink 
          to="/staff" 
          className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-purple-600 scale-110' : 'text-gray-400 hover:text-purple-300'}`}
        >
          {({ isActive }) => (
            <>
              <Briefcase size={22} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-bold">Agenda</span>
            </>
          )}
        </NavLink>
      )}

      <NavLink 
        to="/profile" 
        className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-purple-600 scale-110' : 'text-gray-400 hover:text-purple-300'}`}
      >
        {({ isActive }) => (
          <>
            <User size={22} strokeWidth={isActive ? 2.5 : 2} />
            <span className="text-[10px] font-bold">Perfil</span>
          </>
        )}
      </NavLink>
    </nav>
  );
}
