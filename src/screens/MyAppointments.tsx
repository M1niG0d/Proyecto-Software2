import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Clock, Scissors, XCircle, AlertCircle, MapPin, Navigation, Save, X, ExternalLink, Star, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { LoadingOverlay } from '../components/LoadingOverlay';
import { ConfirmModal } from '../components/ConfirmModal';

export function MyAppointments({ user }: { user: any }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [editingLocationId, setEditingLocationId] = useState<string | null>(null);
  const [locationText, setLocationText] = useState('');
  const [isGettingGps, setIsGettingGps] = useState(false);
  const [ratingApptId, setRatingApptId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [ratingComment, setRatingComment] = useState('');

  const { data: appointments, isLoading } = useQuery({
    queryKey: ['appointments'],
    queryFn: async () => (await api.get('/appointments')).data
  });

  const cancelAppointment = useMutation({
    mutationFn: async (id: string) => {
      return await api.patch(`/appointments/${id}`, { status: 'CANCELLED' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Cita cancelada con éxito');
    },
    onError: (error: any) => {
      toast.error('Error al cancelar la cita');
    }
  });

  const updateLocation = useMutation({
    mutationFn: async ({ id, data }: { id: string, data: any }) => 
      await api.patch(`/appointments/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      setEditingLocationId(null);
      setIsGettingGps(false);
      toast.success('Ubicación actualizada');
    },
    onError: () => {
      toast.error('Error al actualizar ubicación');
      setIsGettingGps(false);
    }
  });

  const submitReview = useMutation({
    mutationFn: async (data: { appointmentId: string, rating: number, comment: string }) => 
      await api.post('/reviews', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      setRatingApptId(null);
      setRating(5);
      setRatingComment('');
      toast.success('¡Gracias por tu calificación!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Error al enviar calificación');
    }
  });

  const handleShareGps = (apptId: string) => {
    if (!navigator.geolocation) {
      alert('La geolocalización no es compatible con tu navegador');
      return;
    }

    setIsGettingGps(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        updateLocation.mutate({ 
          id: apptId, 
          data: { 
            latitude, 
            longitude, 
            location: `Ubicación compartida (${latitude.toFixed(4)}, ${longitude.toFixed(4)})` 
          } 
        });
      },
      (error) => {
        setIsGettingGps(false);
        alert('Error al obtener la ubicación: ' + error.message);
      }
    );
  };

  const handleEdit = (appt: any) => {
    navigate('/book', { 
      state: { 
        appointmentId: appt.id,
        serviceId: appt.serviceId,
        employeeId: appt.employeeId,
        date: appt.dateTime,
        isEditing: true
      } 
    });
  };

  return (
    <div className="flex-1 overflow-y-auto pb-24 bg-gray-50">
      <LoadingOverlay isVisible={cancelAppointment.isPending || updateLocation.isPending || submitReview.isPending} />
      <div className="bg-gradient-to-br from-pink-500 via-purple-600 to-purple-700 p-8 pt-12 rounded-b-[40px] text-white shadow-lg">
        <h1 className="text-2xl font-black tracking-tight">Mis Citas</h1>
        <p className="text-pink-100 text-[10px] font-black uppercase tracking-widest opacity-80 mt-1">Gestiona tus reservas próximas y pasadas</p>
      </div>

      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Próximas citas ({appointments?.filter((a: any) => a.status === 'PENDING' || a.status === 'CONFIRMED').length || 0})</h2>
        </div>

        {isLoading ? (
          <div className="text-center py-20 text-gray-400">Cargando...</div>
        ) : appointments?.length === 0 ? (
          <div className="text-center py-20">
            <Calendar className="mx-auto text-gray-200 w-16 h-16 mb-4" />
            <p className="text-gray-400">No tienes citas agendadas</p>
          </div>
        ) : (
          <div className="space-y-4">
            {appointments?.map((appt: any) => (
              <motion.div
                key={appt.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-2xl ${appt.status === 'CANCELLED' ? 'bg-red-50 text-red-500' : 'bg-purple-50 text-purple-600'}`}>
                      <Scissors size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800 leading-tight">{appt.service.name}</h3>
                      <div className="flex flex-col mt-0.5">
                        <button 
                          onClick={() => navigate(`/staff-profile/${appt.employee.id}`)}
                          className="text-left group"
                        >
                          <span className="text-xs text-gray-400 font-medium group-hover:text-purple-600 transition-colors flex items-center gap-1">
                            Con {appt.employee.user.name} <ExternalLink size={10} />
                          </span>
                        </button>
                        {(user.role === 'ADMIN' || user.role === 'EMPLOYEE') && (
                          <div className="flex flex-col mt-1 bg-blue-50/50 p-2 rounded-lg border border-blue-100">
                            <span className="text-[9px] font-black uppercase text-blue-400">Cliente:</span>
                            <span className="text-[10px] font-bold text-blue-900">{appt.client.name}</span>
                            <span className="text-[9px] text-blue-600 truncate">{appt.client.email}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                    appt.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' :
                    appt.status === 'CANCELLED' ? 'bg-red-100 text-red-700' :
                    appt.status === 'COMPLETED' ? 'bg-blue-100 text-blue-700' :
                    'bg-orange-100 text-orange-700'
                  }`}>
                    {appt.status}
                  </div>
                </div>

                {appt.status === 'COMPLETED' && (
                  <div className="mb-4 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                    <div className="flex justify-between items-center mb-2">
                       <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Tu Experiencia</span>
                       {appt.review ? (
                         <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-gray-100">
                           <Star size={10} className="fill-yellow-400 text-yellow-400" />
                           <span className="text-[10px] font-black text-gray-700">{appt.review.rating}</span>
                         </div>
                       ) : (
                         <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">Pendiente por calificar</span>
                       )}
                    </div>
                    {appt.review ? (
                      <p className="text-xs text-gray-500 font-medium italic break-words line-clamp-2">
                        "{appt.review.comment || 'Solo calificación.'}"
                      </p>
                    ) : (
                      <button 
                         onClick={() => setRatingApptId(appt.id)}
                         className="w-full py-3.5 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest active:scale-95 transition-all shadow-lg shadow-purple-50"
                      >
                         Calificar Servicio
                      </button>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-6 py-3 border-t border-gray-50">
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Calendar size={14} className="text-purple-400" />
                    <span>{format(new Date(appt.dateTime), 'EEEE, d MMM', { locale: es })}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Clock size={14} className="text-purple-400" />
                    <span>{format(new Date(appt.dateTime), 'HH:mm')}</span>
                  </div>
                </div>

                {(appt.status === 'CONFIRMED' || appt.status === 'PENDING') && (
                  <div className="mt-4 pt-4 border-t border-gray-50">
                    {editingLocationId === appt.id ? (
                      <div className="space-y-3">
                        <div className="flex justify-between items-center bg-purple-50 p-3 rounded-2xl">
                           <span className="text-[10px] font-bold text-purple-700 uppercase">Añadir dirección</span>
                           <button onClick={() => setEditingLocationId(null)} className="text-gray-400 p-1">
                             <X size={14} />
                           </button>
                        </div>
                        <div className="flex gap-2">
                          <input 
                            autoFocus
                            placeholder="Ej: Calle 123 #45-67"
                            className="flex-1 p-3 bg-gray-50 border border-gray-100 rounded-xl text-xs focus:ring-2 focus:ring-purple-200 outline-none"
                            value={locationText}
                            onChange={(e) => setLocationText(e.target.value)}
                          />
                          <button 
                            onClick={() => updateLocation.mutate({ id: appt.id, data: { location: locationText } })}
                            disabled={updateLocation.isPending || !locationText}
                            className="p-3 bg-purple-600 text-white rounded-xl active:scale-95 transition-transform disabled:opacity-50"
                          >
                            <Save size={18} />
                          </button>
                        </div>
                          <button 
                            onClick={() => handleShareGps(appt.id)}
                            disabled={isGettingGps}
                            className="w-full py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-all shadow-lg shadow-purple-50 disabled:opacity-50"
                          >
                            <Navigation size={14} className={isGettingGps ? 'animate-pulse' : ''} />
                            {isGettingGps ? 'Obteniendo GPS...' : 'Compartir mi GPS actual'}
                          </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 flex-1">
                          <MapPin size={14} className="text-pink-500" />
                          <span className="text-xs text-gray-600 truncate">
                            {appt.location || 'Falta dirección de atención'}
                          </span>
                        </div>
                        <button 
                          onClick={() => {
                            setEditingLocationId(appt.id);
                            setLocationText(appt.location || '');
                          }}
                          className="text-[10px] font-bold text-purple-600 bg-purple-50 px-3 py-1.5 rounded-lg active:scale-95 transition-all"
                        >
                          {appt.location ? 'Cambiar' : 'Agregar'}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {appt.status !== 'CANCELLED' && appt.status !== 'COMPLETED' && (
                    <div className={`grid ${user.role === 'ADMIN' || user.id === appt.clientId ? 'grid-cols-2' : 'grid-cols-1'} gap-3 mt-4`}>
                    {(user.role === 'ADMIN' || user.id === appt.clientId) && (
                      <button 
                        onClick={() => handleEdit(appt)}
                        className="py-4 bg-gray-50 text-gray-500 text-[10px] font-black uppercase tracking-widest rounded-2xl active:scale-95 transition-all flex items-center justify-center gap-2 border border-gray-100 shadow-sm"
                      >
                         Modificar
                      </button>
                    )}
                    {(user.role === 'ADMIN' || user.id === appt.clientId || user.role === 'EMPLOYEE') && (
                      <button 
                        onClick={() => setCancellingId(appt.id)}
                        disabled={cancelAppointment.isPending}
                        className="py-4 bg-red-50 text-red-500 text-[10px] font-black uppercase tracking-widest rounded-2xl active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 border border-red-100 shadow-sm"
                      >
                        {cancelAppointment.isPending ? '...' : <><XCircle size={14} /> Cancelar</>}
                      </button>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {ratingApptId && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-[40px] overflow-hidden shadow-2xl"
            >
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-8 text-white relative">
                <button 
                   onClick={() => setRatingApptId(null)}
                   className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 rounded-xl"
                >
                  <X size={18} />
                </button>
                <div className="w-16 h-16 bg-white/20 rounded-[28px] flex items-center justify-center mb-4">
                  <Star size={32} className="fill-white text-white" />
                </div>
                <h3 className="text-xl font-black">Calificar Servicio</h3>
                <p className="text-purple-100 text-sm mt-1">¿Cómo fue tu experiencia hoy?</p>
              </div>

              <div className="p-8 space-y-6">
                <div className="flex justify-center gap-3">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      onClick={() => setRating(num)}
                      className="group"
                    >
                      <Star 
                        size={32} 
                        className={`transition-all duration-300 ${
                          rating >= num ? 'fill-yellow-400 text-yellow-400 scale-110' : 'text-gray-200 group-hover:text-yellow-200'
                        }`} 
                      />
                    </button>
                  ))}
                </div>

                <div className="space-y-4">
                  <div className="relative">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest absolute -top-2 left-4 bg-white px-2">
                       Comentario (Opcional)
                    </label>
                    <textarea 
                      className="w-full p-5 bg-gray-50 border-2 border-gray-100 rounded-3xl text-sm focus:border-purple-200 focus:bg-white outline-none min-h-[120px] transition-all"
                      placeholder="Cuéntanos qué tal te pareció la atención..."
                      value={ratingComment}
                      onChange={(e) => setRatingComment(e.target.value)}
                    />
                  </div>

                  <button
                    onClick={() => submitReview.mutate({ appointmentId: ratingApptId, rating, comment: ratingComment })}
                    disabled={submitReview.isPending}
                    className="w-full py-5 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black text-xs uppercase tracking-widest rounded-3xl shadow-xl shadow-purple-100 active:scale-95 transition-all disabled:opacity-50"
                  >
                    {submitReview.isPending ? 'Guardando...' : 'Enviar Calificación'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmModal
        isOpen={!!cancellingId}
        onClose={() => setCancellingId(null)}
        onConfirm={() => cancellingId && cancelAppointment.mutate(cancellingId)}
        title="¿Cancelar Cita?"
        message="¿Estás seguro de que deseas cancelar tu cita? Esta acción le notificará al staff."
        confirmText="Sí, Cancelar"
        variant="danger"
      />
    </div>
  );
}
