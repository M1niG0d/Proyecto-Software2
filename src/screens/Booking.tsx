import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { ChevronLeft, Calendar as CalendarIcon, Clock, CheckCircle2, MapPin, Sparkles, Navigation } from 'lucide-react';
import { format, addDays, startOfToday, isSameDay } from 'date-fns';
import { es } from 'date-fns/locale';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { LoadingOverlay } from '../components/LoadingOverlay';

export function Booking() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const defaultServiceId = location.state?.serviceId || '';
  const isEditing = location.state?.isEditing || false;
  const appointmentId = location.state?.appointmentId || null;

  const [selectedService, setSelectedService] = useState(defaultServiceId);
  const [selectedEmployee, setSelectedEmployee] = useState(location.state?.employeeId || '');
  const [selectedDate, setSelectedDate] = useState(location.state?.date ? new Date(location.state.date) : new Date());
  const [selectedTime, setSelectedTime] = useState(location.state?.date ? format(new Date(location.state.date), 'HH:mm') : '');
  const [address, setAddress] = useState(location.state?.location || '');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isGettingGps, setIsGettingGps] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleGetGps = () => {
    if (!navigator.geolocation) {
      toast.error('La geolocalización no es compatible');
      return;
    }

    setIsGettingGps(true);
    toast.loading('Obteniendo ubicación...', { id: 'gps-booking' });
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setAddress(`Ubicación GPS: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
        setIsGettingGps(false);
        toast.success('Ubicación capturada');
        toast.dismiss('gps-booking');
      },
      (error) => {
        setIsGettingGps(false);
        toast.dismiss('gps-booking');
        toast.error('Error al obtener la ubicación');
      },
      { enableHighAccuracy: true }
    );
  };

  const { data: services } = useQuery({
    queryKey: ['services'],
    queryFn: async () => (await api.get('/services')).data
  });

  const { data: employees } = useQuery({
    queryKey: ['employees'],
    queryFn: async () => (await api.get('/employees')).data
  });

  const saveAppointment = useMutation({
    mutationFn: async () => {
      setErrorMessage('');
      const [hours, minutes] = selectedTime.split(':');
      const dateTime = new Date(selectedDate);
      dateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      const payload = {
        dateTime,
        serviceId: selectedService,
        employeeId: selectedEmployee,
        location: address,
        notes: ''
      };

      try {
        if (isEditing && appointmentId) {
          return await api.patch(`/appointments/${appointmentId}`, { ...payload, status: 'PENDING' });
        }
        return await api.post('/appointments', payload);
      } catch (error: any) {
        const message = error.response?.data?.error || 'Ocurrió un error al agendar la cita';
        setErrorMessage(message);
        throw error;
      }
    },
    onSuccess: () => {
      setIsSuccess(true);
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success(isEditing ? 'Cita actualizada' : 'Cita reservada con éxito');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || 'Error al procesar la reserva';
      toast.error(message);
    }
  });

  // Generate next 14 days
  const days = Array.from({ length: 14 }, (_, i) => addDays(new Date(), i));

  // Time slots
  const slots = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];

  if (isSuccess) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-white">
        <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="text-green-600 w-12 h-12" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">¡Cita Agendada!</h1>
          <p className="text-gray-500 mb-8">Tu reserva ha sido confirmada con éxito. Te esperamos pronto.</p>
          <button
            onClick={() => navigate('/')}
            className="w-full py-5 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black text-xs uppercase tracking-widest rounded-3xl shadow-xl shadow-purple-100 active:scale-95 transition-all"
          >
            Volver al inicio
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 pb-24">
      <LoadingOverlay isVisible={saveAppointment.isPending || isGettingGps} />
      {/* Header */}
      <div className="bg-gradient-to-br from-pink-500 via-purple-600 to-purple-700 p-8 pt-12 rounded-b-[40px] shadow-lg text-white">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={() => navigate(-1)} className="p-2 bg-white/20 rounded-2xl backdrop-blur-md">
            <ChevronLeft size={20} />
          </button>
          <h1 className="text-2xl font-black tracking-tight">Agendar Cita</h1>
        </div>
        <p className="text-pink-100 text-[10px] font-black uppercase tracking-widest opacity-80">Selecciona la fecha y hora para tu próxima visita</p>
      </div>

      <div className="p-6 pb-40 space-y-8">
        {/* Service Selection */}
        <div>
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Servicio</h3>
          <div className="grid grid-cols-2 gap-3">
            {services?.map((service: any) => (
              <button
                key={service.id}
                onClick={() => setSelectedService(service.id)}
                className={`p-3 rounded-2xl text-left border-2 transition-all ${
                  selectedService === service.id
                    ? 'border-purple-500 bg-white shadow-md'
                    : 'border-transparent bg-white shadow-sm text-gray-500'
                }`}
              >
                <p className="text-xs font-bold leading-tight">{service.name}</p>
                <p className="text-[10px] mt-1">${service.price}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Employee Selection */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Especialista</h3>
            {selectedEmployee && (
              <button 
                onClick={() => navigate(`/staff-profile/${selectedEmployee}`)}
                className="text-[10px] font-black text-purple-600 uppercase tracking-tighter flex items-center gap-1 bg-purple-50 px-2 py-1 rounded-lg"
              >
                Ver Portafolio <Sparkles size={10} />
              </button>
            )}
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
            {employees?.map((employee: any) => (
              <button
                key={employee.id}
                onClick={() => setSelectedEmployee(employee.id)}
                className={`flex-shrink-0 flex flex-col items-center gap-2 transition-all ${
                  selectedEmployee === employee.id ? 'scale-110' : 'opacity-60'
                }`}
              >
                <div className={`w-14 h-14 rounded-2xl overflow-hidden border-2 shadow-sm ${
                  selectedEmployee === employee.id ? 'border-purple-500 p-0.5' : 'border-transparent'
                }`}>
                  <div className="w-full h-full bg-purple-100 flex items-center justify-center font-black text-purple-700">
                    {employee.profileImage ? (
                      <img src={employee.profileImage} alt={employee.user.name} className="w-full h-full object-cover" />
                    ) : (
                      employee.user.name[0]
                    )}
                  </div>
                </div>
                <span className="text-[10px] font-bold text-gray-700">{employee.user.name.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Date Selection */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <CalendarIcon size={16} /> Fecha
            </h3>
            <span className="text-xs font-bold text-purple-600">{format(selectedDate, 'MMMM yyyy', { locale: es })}</span>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            {days.map((date) => (
              <button
                key={date.toString()}
                onClick={() => setSelectedDate(date)}
                className={`flex-shrink-0 w-16 h-20 rounded-3xl flex flex-col items-center justify-center transition-all ${
                  isSameDay(date, selectedDate)
                    ? 'bg-purple-600 text-white shadow-xl shadow-purple-200'
                    : 'bg-white text-gray-500'
                }`}
              >
                <span className="text-[10px] uppercase font-bold">{format(date, 'eee', { locale: es })}</span>
                <span className="text-lg font-black">{format(date, 'd')}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Time Selection */}
        <div>
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-4">
            <Clock size={16} /> Horarios disponibles
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {slots.map((time) => (
              <button
                key={time}
                onClick={() => setSelectedTime(time)}
                className={`py-3 rounded-xl border-2 font-bold text-xs transition-all ${
                  selectedTime === time
                    ? 'border-purple-500 bg-purple-50 text-purple-700'
                    : 'border-white bg-white text-gray-400'
                }`}
              >
                {time}
              </button>
            ))}
          </div>
        </div>

        {/* Address Field */}
        <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-xl shadow-purple-500/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 rounded-full -mr-16 -mt-16 opacity-50" />
          
          <div className="relative z-10">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-black text-purple-600 uppercase tracking-widest flex items-center gap-2">
                <div className="w-8 h-8 bg-purple-100 rounded-xl flex items-center justify-center">
                  <MapPin size={16} />
                </div>
                Dirección de atención
              </h3>
              <button 
                onClick={handleGetGps}
                disabled={isGettingGps}
                className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl text-[10px] font-black uppercase shadow-lg shadow-purple-100 active:scale-95 transition-all disabled:opacity-50"
              >
                <Navigation size={12} className={isGettingGps ? 'animate-pulse' : ''} />
                {isGettingGps ? 'Buscando...' : 'Mi ubicación'}
              </button>
            </div>
            
            <div className="relative">
              <textarea
                rows={2}
                placeholder="¿Dónde te atenderemos? (Ej: Calle 123 #45-67)"
                className="w-full p-5 bg-gray-50/50 rounded-2xl border-2 border-transparent focus:border-purple-200 focus:bg-white outline-none text-sm transition-all resize-none shadow-inner"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
            
            <div className="text-[10px] text-gray-400 mt-4 flex items-start gap-2 bg-gray-50 p-3 rounded-xl border border-gray-100">
              <div className="w-1.5 h-1.5 bg-pink-400 rounded-full mt-1 shrink-0" />
              <span>Indica el nombre del edificio, local o cualquier detalle que facilite la llegada de nuestro especialista.</span>
            </div>
          </div>
        </div>
      </div>
      
      {errorMessage && (
        <div className="mx-6 p-4 bg-red-50 border-2 border-red-100 rounded-2xl text-red-600 text-xs font-bold animate-shake">
          {errorMessage === 'Employee already has an appointment at this time' 
            ? 'El especialista ya tiene una cita en este horario. Por favor selecciona otra hora.' 
            : errorMessage}
        </div>
      )}

    <div className="fixed bottom-24 left-0 right-0 p-6 pointer-events-none z-50">
        <div className="max-w-md mx-auto">
          <motion.button
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            whileHover={(!selectedService || !selectedEmployee || !selectedTime) ? {} : { scale: 1.02, translateY: -4 }}
            whileTap={(!selectedService || !selectedEmployee || !selectedTime) ? {} : { scale: 0.96 }}
            onClick={() => saveAppointment.mutate()}
            disabled={!selectedService || !selectedEmployee || !selectedTime || saveAppointment.isPending}
            className={`w-full py-5 text-white font-black rounded-3xl transition-all pointer-events-auto flex flex-col items-center justify-center gap-1 relative overflow-hidden ${
              !selectedService || !selectedEmployee || !selectedTime
                ? 'bg-gray-200 text-gray-400 border border-gray-300'
                : 'bg-gradient-to-r from-pink-500 to-purple-600 shadow-[0_20px_40px_-10px_rgba(147,51,234,0.4)]'
            }`}
          >
            {saveAppointment.isPending ? (
              <span className="flex items-center gap-3">
                <div className="w-5 h-5 border-3 border-white/20 border-t-white rounded-full animate-spin" />
                <span>Procesando Reserva</span>
              </span>
            ) : (
              <>
                {(!selectedService || !selectedEmployee || !selectedTime) ? (
                  <span className="text-xs uppercase tracking-widest italic">Completa la selección</span>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <Sparkles size={20} className="text-pink-200 animate-pulse" />
                      <span className="text-lg tracking-tight">{isEditing ? 'Actualizar Reserva' : 'Confirmar Reserva'}</span>
                      <Sparkles size={20} className="text-pink-200 animate-pulse" />
                    </div>
                    <span className="text-[10px] opacity-70 font-medium uppercase tracking-tighter">Click para finalizar agendamiento</span>
                  </>
                )}
              </>
            )}
            
            {/* Glossy overlay effect */}
            {(!selectedService || !selectedEmployee || !selectedTime) ? null : (
              <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-black/10 pointer-events-none" />
            )}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
