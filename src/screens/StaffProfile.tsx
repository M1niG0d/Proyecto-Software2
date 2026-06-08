import { useQuery } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  ChevronLeft, 
  Award, 
  Star, 
  Clock, 
  Instagram, 
  Twitter, 
  ExternalLink, 
  Image as ImageIcon, 
  CheckCircle2, 
  Sparkles, 
  MessageSquare, 
  Quote, 
  ChevronRight,
  Info 
} from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import api from '../lib/api';

export function StaffProfile() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: employee, isLoading, error } = useQuery({
    queryKey: ['employee', id],
    queryFn: async () => (await api.get(`/employees/${id}`)).data
  });

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white">
        <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-white">
        <h2 className="text-xl font-bold text-gray-800">No se encontró el especialista</h2>
        <button onClick={() => navigate(-1)} className="mt-4 py-4 px-8 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black text-xs uppercase tracking-widest rounded-3xl shadow-xl shadow-purple-100 active:scale-95 transition-all">Volver</button>
      </div>
    );
  }

  const portfolio = employee.portfolio || [];

  const averageRating = employee.reviews?.length > 0 
    ? (employee.reviews.reduce((acc: number, r: any) => acc + r.rating, 0) / employee.reviews.length).toFixed(1)
    : '5.0';

  return (
    <div className="flex-1 overflow-y-auto bg-white pb-12">
      {/* Header Profile Section */}
      <div className="relative">
        <div className="h-48 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500" />
        <button 
          onClick={() => navigate(-1)} 
          className="absolute top-12 left-6 p-2 bg-white/20 backdrop-blur-md rounded-xl text-white hover:bg-white/30 transition-colors"
        >
          <ChevronLeft size={20} />
        </button>
        
        <div className="px-6 -mt-16">
          <div className="relative inline-block">
            <div className="w-32 h-32 rounded-[40px] bg-white p-1.5 shadow-2xl relative">
              <div className="w-full h-full rounded-[34px] bg-purple-100 flex items-center justify-center text-3xl font-black text-purple-700 overflow-hidden border-4 border-purple-50">
                {employee.profileImage ? (
                  <img src={employee.profileImage} alt={employee.user.name} className="w-full h-full object-cover" />
                ) : (
                  employee.user.name[0]
                )}
              </div>
            </div>
            <div className="absolute -bottom-1 -right-1 w-10 h-10 bg-green-500 border-4 border-white rounded-full flex items-center justify-center">
              <CheckCircle2 size={18} className="text-white" />
            </div>
          </div>
          
          <div className="mt-4 flex justify-between items-end">
            <div>
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">{employee.user.name}</h1>
              <p className="text-purple-600 font-bold uppercase text-[10px] tracking-widest mt-0.5">{employee.specialty}</p>
            </div>
            <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1.5 rounded-full border border-yellow-100">
              <Star size={14} className="fill-yellow-400 text-yellow-400" />
              <span className="text-xs font-black text-yellow-700">{averageRating} ({employee.reviews?.length || 0})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Info Stats */}
      <div className="grid grid-cols-3 gap-4 px-6 mt-8">
        <div className="bg-gray-50 p-4 rounded-3xl border border-gray-100 text-center">
          <div className="w-10 h-10 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-2">
            <Award size={18} className="text-blue-600" />
          </div>
          <p className="text-[10px] font-bold text-gray-400 uppercase">Exp.</p>
          <p className="text-xs font-black text-gray-800">5+ Años</p>
        </div>
        <div className="bg-gray-50 p-4 rounded-3xl border border-gray-100 text-center">
          <div className="w-10 h-10 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-2">
            <Clock size={18} className="text-indigo-600" />
          </div>
          <p className="text-[10px] font-bold text-gray-400 uppercase">Feedback</p>
          <p className="text-xs font-black text-gray-800">100%</p>
        </div>
        <div className="bg-gray-50 p-4 rounded-3xl border border-gray-100 text-center">
          <div className="w-10 h-10 bg-pink-100 rounded-2xl flex items-center justify-center mx-auto mb-2">
            <Sparkles size={18} className="text-pink-600" />
          </div>
          <p className="text-[10px] font-bold text-gray-400 uppercase">Nivel</p>
          <p className="text-xs font-black text-gray-800">Sénior</p>
        </div>
      </div>

      {/* Bio */}
      <div className="px-6 mt-8">
        <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-3">Sobre mí</h3>
        {employee.bio ? (
          <p className="text-sm text-gray-600 leading-relaxed font-medium bg-purple-50/50 p-4 rounded-3xl border border-purple-100">
            {employee.bio}
          </p>
        ) : (
          <div className="bg-gray-50 p-6 rounded-3xl border border-dashed border-gray-200 text-center">
            <Info size={18} className="mx-auto text-gray-300 mb-2" />
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Sin biografía disponible</p>
          </div>
        )}
      </div>

      {/* Portfolio Gallery */}
      <div className="px-6 mt-10">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">Trabajos Realizados</h3>
          <span className="px-2 py-1 bg-gray-100 rounded-lg text-[9px] font-black text-gray-500">{portfolio.length} FOTOS</span>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          {portfolio.length > 0 ? (
            portfolio.map((item: any, idx: number) => (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="group relative"
              >
                <div className="aspect-square rounded-[32px] overflow-hidden border-4 border-gray-50 shadow-sm relative">
                  <img 
                    src={item.imageUrl} 
                    alt={item.description} 
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                    <p className="text-white text-[10px] font-bold">{item.description || 'Resultado Increíble'}</p>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-2 py-12 text-center bg-gray-50 rounded-[40px] border border-dashed border-gray-200">
              <ImageIcon size={24} className="mx-auto text-gray-300 mb-2" />
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Sin fotos aún</p>
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <div className="px-6 mt-12">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">Opiniones de Clientes</h3>
          <div className="flex items-center gap-1">
            <MessageSquare size={12} className="text-purple-600" />
            <span className="text-[10px] font-black text-purple-600">{employee.reviews?.length || 0} COMENTARIOS</span>
          </div>
        </div>

        <div className="space-y-4">
          {employee.reviews?.length > 0 ? (
            employee.reviews.map((review: any) => (
              <div key={review.id} className="bg-gray-50 p-5 rounded-[32px] border border-gray-100">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-100 to-indigo-100 flex items-center justify-center text-[10px] font-black text-purple-700">
                      {review.client.name[0]}
                    </div>
                    <div>
                      <p className="text-[11px] font-black text-gray-800 leading-none">{review.client.name}</p>
                      <p className="text-[9px] font-bold text-gray-400 mt-1">
                        {format(new Date(review.createdAt), "d 'de' MMMM, yyyy", { locale: es })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-gray-100">
                    <Star size={10} className="fill-yellow-400 text-yellow-400" />
                    <span className="text-[10px] font-black text-gray-700">{review.rating}</span>
                  </div>
                </div>
                <div className="relative">
                  <Quote size={12} className="absolute -left-1 -top-1 text-purple-200" />
                  <p className="text-xs text-gray-600 font-medium pl-3 italic leading-relaxed">
                    {review.comment || 'Sin comentario, solo calificación.'}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-[40px] border border-dashed border-gray-200">
              <Star size={24} className="mx-auto text-gray-300 mb-2" />
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Sin reseñas aún</p>
            </div>
          )}
        </div>
      </div>

      {/* Social Links */}
      <div className="px-6 mt-12 mb-12">
        <div className="flex items-center gap-4 p-5 bg-gray-900 rounded-[32px] shadow-xl">
          <div className="flex-1">
            <p className="text-white font-bold text-sm">Sígueme en redes</p>
            <p className="text-gray-400 text-[10px] font-medium mt-0.5">Ve más de mis procesos diarios</p>
          </div>
          <div className="flex gap-2">
            <button className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-white hover:bg-pink-500 transition-colors">
              <Instagram size={18} />
            </button>
            <button className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-white hover:bg-blue-400 transition-colors">
              <Twitter size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Action CTA */}
      <div className="px-6 pb-8 sticky bottom-4">
        <button 
          onClick={() => navigate('/book', { state: { employeeId: employee.id } })}
          className="w-full py-5 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black text-xs uppercase tracking-widest rounded-3xl shadow-[0_20px_40px_-10px_rgba(236,72,153,0.4)] flex items-center justify-center gap-3 active:scale-95 transition-all"
        >
          Agendar con {employee.user.name.split(' ')[0]}
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
