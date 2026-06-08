import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Calendar, Clock, User, CheckCircle, ChevronRight, MapPin, Save, X, Navigation, Settings } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { LoadingOverlay } from '../components/LoadingOverlay';

export function StaffDashboard({ user }: { user: any }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editingLocationId, setEditingLocationId] = useState<string | null>(null);
  const [locationText, setLocationText] = useState('');
  const [isGettingGps, setIsGettingGps] = useState(false);

  const { data: appointments, isLoading } = useQuery({
    queryKey: ['appointments'],
    queryFn: async () => (await api.get('/appointments')).data
  });

  const confirmAppointment = useMutation({
    mutationFn: async (id: string) => await api.patch(`/appointments/${id}`, { status: 'CONFIRMED' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Cita confirmada');
    },
    onError: () => toast.error('Error al confirmar cita')
  });

  const completeAppointment = useMutation({
    mutationFn: async (id: string) => await api.patch(`/appointments/${id}`, { status: 'COMPLETED' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Servicio finalizado con éxito');
    },
    onError: () => toast.error('Error al completar servicio')
  });

  const updateLocation = useMutation({
    mutationFn: async ({ id, data }: { id: string, data: any }) => 
      await api.patch(`/appointments/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      setEditingLocationId(null);
      toast.success('Dirección actualizada');
    },
    onError: () => toast.error('Error al actualizar dirección')
  });

  const handleGetGps = (apptId: string) => {
    if (!navigator.geolocation) {
      toast.error('La geolocalización no es compatible');
      return;
    }
    setIsGettingGps(true);
    toast.loading('Obteniendo coordenadas...', { id: 'staff-gps' });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        updateLocation.mutate({ 
          id: apptId, 
          data: { 
            latitude, 
            longitude, 
            location: `Ubicación GPS: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}` 
          } 
        });
        setIsGettingGps(false);
        toast.dismiss('staff-gps');
      },
      (err) => {
        setIsGettingGps(false);
        toast.dismiss('staff-gps');
        toast.error('Error: ' + err.message);
      }
    );
  };

  const today = new Date();
  const todayAppts = appointments?.filter((a: any) => 
    format(new Date(a.dateTime), 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd')
  ) || [];

  return (
    <div className="flex-1 overflow-y-auto pb-24 bg-gray-50">
      <LoadingOverlay isVisible={confirmAppointment.isPending || completeAppointment.isPending || updateLocation.isPending} />
      <div className="bg-gradient-to-br from-pink-500 via-purple-600 to-purple-700 p-8 pt-12 rounded-b-[40px] shadow-xl text-white">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
               <Calendar className="text-white w-6 h-6" />
             </div>
             <h1 className="text-2xl font-bold">Gestionar Citas</h1>
          </div>
          <button 
            onClick={() => navigate('/manage-profile')}
            className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl backdrop-blur-md flex items-center gap-2 transition-all"
          >
            <Settings size={20} />
            <span className="text-[10px] font-black uppercase">Mi Perfil</span>
          </button>
        </div>
        
        <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20">
          <p className="text-blue-100 text-xs font-bold uppercase tracking-wider mb-1">Citas de hoy</p>
          <p className="text-white font-bold">{format(today, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })}</p>
          <div className="mt-4 flex items-center gap-2">
            <span className="text-3xl font-black">{todayAppts.filter((a: any) => a.status === 'PENDING').length}</span>
            <span className="text-sm text-blue-100">por confirmar hoy</span>
          </div>
        </div>
      </div>

      <div className="p-6">
        {isLoading ? (
          <div className="text-center py-20 text-gray-400">Cargando agenda...</div>
        ) : (
          <div className="space-y-4">
            {todayAppts.length === 0 ? (
              <div className="text-center py-10 bg-white rounded-3xl border border-dashed border-gray-200">
                <p className="text-gray-400 text-sm">No hay citas para hoy</p>
              </div>
            ) : todayAppts.map((appt: any) => (
              <motion.div
                key={appt.id}
                whileTap={{ scale: 0.98 }}
                className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex flex-col gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <User size={24} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-gray-800 leading-tight">{appt.client.name}</h3>
                        <div className="flex items-center gap-2">
                          <p className="text-[10px] text-blue-500 font-medium">{appt.client.email}</p>
                          <span className="text-[10px] text-gray-300">•</span>
                          <span className="text-[10px] font-bold text-gray-400">{appt.service.name}</span>
                        </div>
                      </div>
                      <div className={`px-2 py-0.5 rounded-md text-[8px] font-bold uppercase tracking-tighter ${
                        appt.status === 'COMPLETED' ? 'bg-blue-100 text-blue-700' :
                        appt.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' :
                        appt.status === 'CANCELLED' ? 'bg-red-100 text-red-700' :
                        'bg-orange-100 text-orange-700'
                      }`}>
                        {appt.status}
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{appt.service.name}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="flex items-center gap-1 text-[10px] font-bold text-blue-600">
                        <Clock size={12} /> {format(new Date(appt.dateTime), 'HH:mm')}
                      </span>
                      <span className="text-[10px] text-gray-400">{appt.service.duration} min</span>
                    </div>
                  </div>
                </div>

                {editingLocationId === appt.id ? (
                  <div className="bg-blue-50 p-4 rounded-2xl border-2 border-blue-100 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase text-blue-600">Corregir Dirección</span>
                      <button onClick={() => setEditingLocationId(null)} className="text-blue-400 p-1">
                        <X size={14} />
                      </button>
                    </div>
                    <div className="flex gap-2">
                       <input 
                         autoFocus
                         className="flex-1 p-2.5 bg-white border border-blue-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-300"
                         value={locationText}
                         onChange={(e) => setLocationText(e.target.value)}
                         placeholder="Nueva dirección..."
                       />
                       <button 
                         onClick={() => updateLocation.mutate({ id: appt.id, data: { location: locationText } })}
                         disabled={updateLocation.isPending || !locationText}
                         className="p-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl shadow-lg active:scale-95 transition-all"
                       >
                         <Save size={18} />
                       </button>
                    </div>
                    <button 
                      onClick={() => handleGetGps(appt.id)}
                      disabled={isGettingGps}
                      className="w-full py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-all shadow-lg shadow-purple-50 disabled:opacity-50"
                    >
                      <Navigation size={14} className={isGettingGps ? 'animate-pulse' : ''} />
                      {isGettingGps ? 'Obteniendo GPS...' : 'Confirmar con mi GPS'}
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-start gap-3 bg-pink-50 p-4 rounded-2xl border-2 border-pink-100 animate-pulse-slow">
                      <div className="w-8 h-8 bg-pink-100 rounded-xl flex items-center justify-center shrink-0">
                        <MapPin size={16} className="text-pink-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <span className="text-[9px] font-black uppercase text-pink-400 tracking-wider block mb-0.5">Dirección de atención:</span>
                          <button 
                            onClick={() => {
                              setEditingLocationId(appt.id);
                              setLocationText(appt.location || '');
                            }}
                            className="bg-pink-100 text-pink-700 text-[8px] font-black uppercase px-2 py-0.5 rounded-md hover:bg-pink-200 transition-colors"
                          >
                            Modificar
                          </button>
                        </div>
                        <p className="text-xs font-bold text-pink-900 leading-tight">
                          {appt.location || 'No especificada'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                
                {appt.status !== 'COMPLETED' && appt.status !== 'CANCELLED' && (
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-50">
                    {appt.status === 'PENDING' ? (
                      <button 
                        onClick={() => confirmAppointment.mutate(appt.id)}
                        className="col-span-2 py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-black uppercase tracking-widest rounded-2xl active:scale-95 transition-all shadow-lg shadow-purple-100"
                      >
                        {confirmAppointment.isPending ? 'Confirmando...' : 'Confirmar Cita'}
                      </button>
                    ) : (
                      <button 
                        onClick={() => completeAppointment.mutate(appt.id)}
                        className="col-span-2 py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-black uppercase tracking-widest rounded-2xl active:scale-95 transition-all shadow-lg shadow-purple-100"
                      >
                        {completeAppointment.isPending ? 'Finalizando...' : 'Finalizar Servicio'}
                      </button>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        ) }
      </div>
    </div>
  );
}
