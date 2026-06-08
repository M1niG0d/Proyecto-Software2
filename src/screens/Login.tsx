import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Scissors, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { LoadingOverlay } from '../components/LoadingOverlay';

export function Login({ setUser }: { setUser: (user: any) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
      toast.success(`¡Bienvenida de nuevo, ${data.user.name.split(' ')[0]}!`);
      navigate('/');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Login fallido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 bg-white">
      <LoadingOverlay isVisible={loading} message="Iniciando sesión..." />
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        <div className="flex justify-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
            <Scissors className="text-white w-8 h-8" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">Bienvenida</h1>
        <p className="text-gray-500 text-center mb-10">Inicia sesión para entrar a la app</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Correo electrónico</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all font-medium"
              required
            />
          </div>

          <div className="relative">
            <label className="text-sm font-medium text-gray-700 block mb-1">Contraseña</label>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all font-medium"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-10 text-gray-400"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          <div className="text-right">
            <Link to="#" className="text-pink-500 text-sm font-medium hover:underline tracking-tight">¿Olvidaste tu contraseña?</Link>
          </div>

          <button
            type="submit"
            className="w-full py-5 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black text-sm uppercase tracking-widest rounded-3xl shadow-xl shadow-purple-100 active:scale-95 transition-all"
          >
            Iniciar Sesión
          </button>
        </form>

        <p className="mt-8 text-center text-gray-500">
          ¿No tienes cuenta? <Link to="/register" className="text-pink-500 font-bold ml-1">Regístrate aquí</Link>
        </p>
      </motion.div>
    </div>
  );
}
