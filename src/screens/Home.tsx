import { useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import { Star, Clock, ChevronRight, Scissors, Sparkles, Smile } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';

export function Home({ user }: { user: any }) {
  const navigate = useNavigate();
  const { data: services, isLoading } = useQuery({
    queryKey: ['services'],
    queryFn: async () => {
      const { data } = await api.get('/services');
      return data;
    }
  });

  return (
    <div className="flex-1 overflow-y-auto pb-24">
      {/* Header */}
      <div className="bg-gradient-to-br from-pink-500 via-purple-600 to-purple-700 p-8 pt-12 rounded-b-[40px] shadow-xl text-white">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-pink-100 text-[10px] font-black uppercase tracking-widest opacity-80">Hola, {user.name} 👋</h2>
            <h1 className="text-2xl font-black mt-1 tracking-tight">¡Encuentra tu estilo!</h1>
          </div>
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
            <Smile className="text-white w-6 h-6" />
          </div>
        </div>
        
        <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl flex items-center gap-4">
          <div className="bg-pink-500 p-3 rounded-xl">
            <Sparkles className="text-white w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-purple-100">Próxima cita</p>
            <p className="text-sm font-bold">No tienes citas agendadas</p>
          </div>
          <button 
            onClick={() => navigate('/book')}
            className="ml-auto bg-gradient-to-r from-pink-500 to-purple-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-purple-500/20 active:scale-95 transition-all"
          >
            Agendar
          </button>
        </div>
      </div>

      {/* Categories */}
      <div className="p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Servicios Populares</h3>
        <div className="grid grid-cols-2 gap-4">
          {isLoading ? (
            <div className="col-span-2 text-center py-10 text-gray-400">Cargando servicios...</div>
          ) : (
            services?.map((service: any) => (
              <motion.div
                key={service.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/book', { state: { serviceId: service.id } })}
                className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex flex-col gap-2 relative overflow-hidden group cursor-pointer"
              >
                <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center mb-2 group-hover:bg-purple-100 transition-colors">
                  <Scissors className="text-purple-600 w-5 h-5" />
                </div>
                <h4 className="font-bold text-gray-800 text-sm leading-tight">{service.name}</h4>
                <div className="flex items-center gap-1 text-[10px] text-gray-500">
                  <Clock size={12} />
                  <span>{service.duration} min</span>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-purple-700 font-bold text-sm">${service.price}</span>
                  <div className="bg-gray-50 p-1 rounded-full text-gray-400">
                    <ChevronRight size={14} />
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Promo Section */}
      <div className="px-6 pb-6">
        <div className="bg-pink-50 p-6 rounded-[30px] border border-pink-100 flex items-center gap-4">
          <div className="flex-1">
            <p className="text-pink-600 text-[10px] font-bold uppercase tracking-wider mb-1">Oferta de Verano</p>
            <h3 className="text-pink-900 font-bold text-lg leading-tight">20% Descuento en Tintes</h3>
            <p className="text-pink-700 text-xs mt-1">Válido hasta el 30 de Mayo</p>
          </div>
          <div className="w-20 h-20 bg-pink-200 rounded-2xl flex items-center justify-center transform rotate-6">
             <Star className="text-pink-600 fill-pink-600 w-10 h-10" />
          </div>
        </div>
      </div>
    </div>
  );
}
