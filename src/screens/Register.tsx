import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { LoadingOverlay } from '../components/LoadingOverlay';

export function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/register', { email, password, name });
      toast.success('Cuenta creada con éxito. ¡Ya puedes iniciar sesión!');
      navigate('/login');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Registro fallido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 bg-white">
      <LoadingOverlay isVisible={loading} message="Creando tu cuenta..." />
      <motion.div 
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="w-full max-w-sm"
      >
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">Crear Cuenta</h1>
        <p className="text-gray-500 text-center mb-10">Únete a GlowStyle Salon</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Nombre completo</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Juan Pérez"
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 font-medium"
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Correo electrónico</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 font-medium"
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 font-medium"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-5 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black text-sm uppercase tracking-widest rounded-3xl shadow-xl shadow-purple-100 active:scale-95 transition-all"
          >
            Registrarse
          </button>
        </form>

        <p className="mt-8 text-center text-gray-500">
          ¿Ya tienes cuenta? <Link to="/login" className="text-pink-500 font-bold ml-1">Inicia sesión</Link>
        </p>
      </motion.div>
    </div>
  );
}
