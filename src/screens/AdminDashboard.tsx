import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'motion/react';
import { TrendingUp, Users, Scissors, DollarSign, Calendar, UserPlus, Plus, Edit2, X, MapPin } from 'lucide-react';
import { useState } from 'react';
import { format } from 'date-fns';
import api from '../lib/api';

export function AdminDashboard() {
  const queryClient = useQueryClient();
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [showAddService, setShowAddService] = useState(false);
  const [editingEmployeeId, setEditingEmployeeId] = useState<string | null>(null);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  
  const [newEmp, setNewEmp] = useState({ name: '', email: '', password: '', specialty: '' });
  const [newService, setNewService] = useState({ name: '', description: '', price: 0, duration: 30 });
  
  const [editEmp, setEditEmp] = useState({ name: '', specialty: '' });
  const [editService, setEditService] = useState({ name: '', description: '', price: 0, duration: 30 });

  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => (await api.get('/dashboard/stats')).data
  });

  const { data: employees } = useQuery({
    queryKey: ['employees'],
    queryFn: async () => (await api.get('/employees')).data
  });

  const { data: services } = useQuery({
    queryKey: ['services'],
    queryFn: async () => (await api.get('/services')).data
  });

  const createEmployee = useMutation({
    mutationFn: async (payload: any) => await api.post('/auth/register', { ...payload, role: 'EMPLOYEE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setShowAddEmployee(false);
      setNewEmp({ name: '', email: '', password: '', specialty: '' });
    }
  });

  const updateEmployee = useMutation({
    mutationFn: async ({ id, payload }: { id: string, payload: any }) => 
      await api.patch(`/employees/${id}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      setEditingEmployeeId(null);
    }
  });

  const createService = useMutation({
    mutationFn: async (payload: any) => await api.post('/services', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
      setShowAddService(false);
      setNewService({ name: '', description: '', price: 0, duration: 30 });
    }
  });

  const updateService = useMutation({
    mutationFn: async ({ id, payload }: { id: string, payload: any }) => 
      await api.patch(`/services/${id}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
      setEditingServiceId(null);
    }
  });

  const handleStartEdit = (emp: any) => {
    setEditingEmployeeId(emp.id);
    setEditEmp({ name: emp.user.name, specialty: emp.specialty });
    setShowAddEmployee(false);
    setEditingServiceId(null);
  };

  const handleStartEditService = (service: any) => {
    setEditingServiceId(service.id);
    setEditService({ 
      name: service.name, 
      description: service.description || '', 
      price: service.price, 
      duration: service.duration 
    });
    setShowAddService(false);
    setEditingEmployeeId(null);
  };

  const { data: appointments } = useQuery({
    queryKey: ['admin-appointments'],
    queryFn: async () => (await api.get('/appointments')).data
  });

  const updateAppointmentStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string, status: string }) => 
      await api.patch(`/appointments/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-appointments'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    }
  });

  const cards = [
    { name: 'Citas Totales', value: stats?.totalAppointments || 0, icon: Calendar, color: 'bg-pink-500' },
    { name: 'Ingresos', value: `$${stats?.totalRevenue || 0}`, icon: DollarSign, color: 'bg-purple-600' },
    { name: 'Clientes', value: stats?.totalClients || 0, icon: Users, color: 'bg-pink-600' },
    { name: 'Empleados', value: stats?.totalEmployees || 0, icon: Scissors, color: 'bg-purple-700' },
  ];

  return (
    <div className="flex-1 overflow-y-auto pb-32 bg-gray-50">
      <div className="bg-gradient-to-br from-pink-500 via-purple-600 to-purple-700 p-8 pt-12 rounded-b-[40px] shadow-xl text-white">
        <h1 className="text-2xl font-black tracking-tight">Panel Administrativo</h1>
        <p className="text-pink-100 text-[10px] font-black uppercase tracking-widest opacity-80 mt-1">Resumen general del negocio</p>
      </div>

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 gap-4">
          {cards.map((card, i) => (
            <motion.div
              key={card.name}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 flex flex-col items-center text-center"
            >
              <div className={`${card.color} p-4 rounded-2xl mb-4 shadow-lg shadow-gray-100`}>
                <card.icon className="text-white w-6 h-6" />
              </div>
              <p className="text-[10px] uppercase font-bold text-gray-400 tracking-widest mb-1">{card.name}</p>
              <p className="text-2xl font-black text-gray-800 tracking-tighter">{card.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Manage Staff Section */}
        <div className="bg-white p-6 rounded-[40px] shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
              <UserPlus size={18} className="text-pink-500" /> Gestión de Staff
            </h3>
            <button 
              onClick={() => {
                setShowAddEmployee(!showAddEmployee);
                setShowAddService(false);
                setEditingEmployeeId(null);
                setEditingServiceId(null);
              }}
              className="p-2 bg-pink-50 text-pink-600 rounded-xl"
            >
              <Plus size={20} />
            </button>
          </div>

          {showAddEmployee && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="mb-6 space-y-3 bg-gray-50 p-4 rounded-2xl">
              <input 
                placeholder="Nombre completo"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                value={newEmp.name}
                onChange={e => setNewEmp({...newEmp, name: e.target.value})}
              />
              <input 
                placeholder="Email corporativo"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                value={newEmp.email}
                onChange={e => setNewEmp({...newEmp, email: e.target.value})}
              />
              <input 
                type="password"
                placeholder="Contraseña temporal"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                value={newEmp.password}
                onChange={e => setNewEmp({...newEmp, password: e.target.value})}
              />
              <input 
                placeholder="Especialidad (ej: Barbero)"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                value={newEmp.specialty}
                onChange={e => setNewEmp({...newEmp, specialty: e.target.value})}
              />
              <button 
                onClick={() => createEmployee.mutate(newEmp)}
                disabled={createEmployee.isPending}
                className="w-full py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black text-xs uppercase tracking-widest rounded-3xl shadow-xl shadow-purple-50 active:scale-95 transition-all"
              >
                {createEmployee.isPending ? 'Guardando...' : 'Registrar Empleado'}
              </button>
            </motion.div>
          )}

          <div className="space-y-3">
            {employees?.map((emp: any) => (
              <div key={emp.id} className="bg-gray-50 rounded-[20px] overflow-hidden">
                {editingEmployeeId === emp.id ? (
                  <div className="p-4 space-y-3 bg-indigo-50/50">
                    <div className="flex justify-between items-center mb-2">
                       <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">Editando Perfil</span>
                       <button onClick={() => setEditingEmployeeId(null)} className="text-gray-400"><X size={16} /></button>
                    </div>
                    <input 
                      className="w-full p-2 text-sm rounded-lg border border-indigo-100"
                      value={editEmp.name}
                      onChange={e => setEditEmp({...editEmp, name: e.target.value})}
                    />
                    <input 
                      className="w-full p-2 text-sm rounded-lg border border-indigo-100"
                      value={editEmp.specialty}
                      onChange={e => setEditEmp({...editEmp, specialty: e.target.value})}
                    />
                    <button 
                      onClick={() => updateEmployee.mutate({ id: emp.id, payload: editEmp })}
                      className="w-full py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-purple-50 active:scale-95 transition-all"
                    >
                      {updateEmployee.isPending ? 'Guardando...' : 'Guardar Cambios'}
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-4 p-3">
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-bold text-gray-400">
                      {emp.user.name[0]}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-gray-800">{emp.user.name}</p>
                      <p className="text-[10px] text-gray-400">{emp.specialty}</p>
                    </div>
                    <button 
                      onClick={() => handleStartEdit(emp)}
                      className="p-2 text-gray-300 hover:text-indigo-500 transition-colors"
                    >
                      <Edit2 size={16} />
                    </button>
                    <div className="px-2 py-1 bg-green-100 text-green-700 text-[8px] font-bold rounded-md uppercase">Activo</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Manage Services Section */}
        <div className="bg-white p-6 rounded-[40px] shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
              <Scissors size={18} className="text-purple-500" /> Servicios
            </h3>
            <button 
              onClick={() => {
                setShowAddService(!showAddService);
                setShowAddEmployee(false);
                setEditingEmployeeId(null);
                setEditingServiceId(null);
              }}
              className="p-2 bg-purple-50 text-purple-600 rounded-xl"
            >
              <Plus size={20} />
            </button>
          </div>

          {showAddService && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="mb-6 space-y-3 bg-gray-50 p-4 rounded-2xl">
              <input 
                placeholder="Nombre del servicio"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                value={newService.name}
                onChange={e => setNewService({...newService, name: e.target.value})}
              />
              <input 
                placeholder="Descripción"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                value={newService.description}
                onChange={e => setNewService({...newService, description: e.target.value})}
              />
              <div className="flex gap-3">
                <input 
                  type="number"
                  placeholder="Precio"
                  className="flex-1 p-3 rounded-xl border border-gray-200 text-sm"
                  value={newService.price || ''}
                  onChange={e => setNewService({...newService, price: parseFloat(e.target.value)})}
                />
                <input 
                  type="number"
                  placeholder="Duración (min)"
                  className="flex-1 p-3 rounded-xl border border-gray-200 text-sm"
                  value={newService.duration || ''}
                  onChange={e => setNewService({...newService, duration: parseInt(e.target.value)})}
                />
              </div>
              <button 
                onClick={() => createService.mutate(newService)}
                disabled={createService.isPending}
                className="w-full py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black text-xs uppercase tracking-widest rounded-3xl shadow-xl shadow-purple-50 active:scale-95 transition-all"
              >
                {createService.isPending ? 'Guardando...' : 'Crear Servicio'}
              </button>
            </motion.div>
          )}

          <div className="space-y-3">
            {services?.map((service: any) => (
              <div key={service.id} className="bg-gray-50 rounded-[20px] overflow-hidden">
                {editingServiceId === service.id ? (
                  <div className="p-4 space-y-3 bg-purple-50/50">
                    <div className="flex justify-between items-center mb-2">
                       <span className="text-[10px] font-bold text-purple-500 uppercase tracking-widest">Editando Servicio</span>
                       <button onClick={() => setEditingServiceId(null)} className="text-gray-400"><X size={16} /></button>
                    </div>
                    <input 
                      className="w-full p-2 text-sm rounded-lg border border-purple-100"
                      value={editService.name}
                      onChange={e => setEditService({...editService, name: e.target.value})}
                    />
                    <input 
                      className="w-full p-2 text-sm rounded-lg border border-purple-100"
                      value={editService.description}
                      onChange={e => setEditService({...editService, description: e.target.value})}
                    />
                    <div className="flex gap-2">
                      <input 
                        type="number"
                        className="flex-1 p-2 text-sm rounded-lg border border-purple-100"
                        value={editService.price}
                        onChange={e => setEditService({...editService, price: parseFloat(e.target.value)})}
                      />
                      <input 
                        type="number"
                        className="flex-1 p-2 text-sm rounded-lg border border-purple-100"
                        value={editService.duration}
                        onChange={e => setEditService({...editService, duration: parseInt(e.target.value)})}
                      />
                    </div>
                    <button 
                      onClick={() => updateService.mutate({ id: service.id, payload: editService })}
                      className="w-full py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-purple-50 active:scale-95 transition-all"
                    >
                      {updateService.isPending ? 'Guardando...' : 'Actualizar'}
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-4 p-3">
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-bold text-purple-400">
                      <Scissors size={18} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-gray-800">{service.name}</p>
                      <p className="text-[10px] text-gray-400">${service.price} • {service.duration} min</p>
                    </div>
                    <button 
                      onClick={() => handleStartEditService(service)}
                      className="p-2 text-gray-300 hover:text-purple-500 transition-colors"
                    >
                      <Edit2 size={16} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Manage Appointments Section */}
        <div className="bg-white p-6 rounded-[40px] shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 flex items-center gap-2 mb-6">
            <Calendar size={18} className="text-blue-500" /> Gestión de Citas
          </h3>
          
          <div className="space-y-4">
            {appointments?.length === 0 ? (
              <div className="text-center py-6 text-gray-400 text-sm">No hay citas registradas</div>
            ) : appointments?.map((appt: any) => (
              <div key={appt.id} className="p-4 bg-gray-50 rounded-[24px] border border-gray-100">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="text-xs font-bold text-gray-800">{appt.client.name}</p>
                    <p className="text-[9px] text-indigo-500 font-medium mb-1">{appt.client.email}</p>
                    <div className="flex items-center gap-1.5">
                      <p className="text-[10px] text-gray-400">{appt.service.name}</p>
                      <span className="text-[10px] text-gray-300">•</span>
                      <p className="text-[10px] font-bold text-gray-500">{appt.employee.user.name}</p>
                    </div>
                  </div>
                  <div className={`px-2 py-0.5 rounded-md text-[8px] font-bold uppercase ${
                    appt.status === 'COMPLETED' ? 'bg-blue-100 text-blue-700' :
                    appt.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' :
                    appt.status === 'CANCELLED' ? 'bg-red-100 text-red-700' :
                    'bg-orange-100 text-orange-700'
                  }`}>
                    {appt.status}
                  </div>
                </div>
                
                <div className="flex items-center gap-4 text-[10px] text-gray-500 mb-3">
                  <div className="flex items-center gap-1">
                    <Calendar size={12} /> {format(new Date(appt.dateTime), 'dd/MM/yy')}
                  </div>
                  <div className="flex items-center gap-1">
                    <TrendingUp size={12} /> {format(new Date(appt.dateTime), 'HH:mm')}
                  </div>
                </div>

                {appt.location && (
                  <div className="flex items-start gap-2.5 text-[11px] text-indigo-900 mb-4 bg-indigo-50 p-3 rounded-2xl border-2 border-indigo-100 shadow-sm">
                    <div className="w-6 h-6 bg-indigo-100 rounded-lg flex items-center justify-center shrink-0">
                      <MapPin size={14} className="text-indigo-600" />
                    </div>
                    <div className="flex-1">
                      <span className="text-[8px] font-black uppercase text-indigo-400 block mb-0.5">Ubicación Cliente:</span>
                      <span className="leading-tight font-medium">{appt.location}</span>
                    </div>
                  </div>
                )}

                {appt.status !== 'COMPLETED' && appt.status !== 'CANCELLED' && (
                  <div className="flex gap-2">
                    {appt.status === 'PENDING' && (
                      <button 
                        onClick={() => updateAppointmentStatus.mutate({ id: appt.id, status: 'CONFIRMED' })}
                        className="flex-1 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-lg active:scale-95 transition-all"
                      >
                        Confirmar
                      </button>
                    )}
                    {appt.status === 'CONFIRMED' && (
                      <button 
                        onClick={() => updateAppointmentStatus.mutate({ id: appt.id, status: 'COMPLETED' })}
                        className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-purple-800 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-lg active:scale-95 transition-all"
                      >
                        Completar
                      </button>
                    )}
                    <button 
                      onClick={() => updateAppointmentStatus.mutate({ id: appt.id, status: 'CANCELLED' })}
                      className="flex-1 py-3 bg-red-50 text-red-500 text-[10px] font-black uppercase tracking-widest rounded-2xl border border-red-100 active:scale-95 transition-all"
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-8">
             <div>
               <h3 className="font-black text-gray-800 tracking-tight">Crecimiento Mensual</h3>
               <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Citas por mes</p>
             </div>
             <div className="w-10 h-10 bg-green-50 rounded-2xl flex items-center justify-center">
               <TrendingUp className="text-green-500" size={20} />
             </div>
          </div>
          <div className="h-48 flex items-end gap-3 px-2">
            {stats?.monthlyStats?.map((s: any, i: number) => {
              const maxCount = Math.max(...stats.monthlyStats.map((item: any) => item.count), 1);
              const height = (s.count / maxCount) * 100;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-3 group h-full justify-end">
                  <div className="flex-1 w-full flex flex-col justify-end">
                    <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: `${Math.max(height, 5)}%` }} // At least 5% so it's visible
                      className={`w-full rounded-t-2xl group-hover:opacity-80 transition-all relative overflow-hidden ${
                        i === stats.monthlyStats.length - 1 
                          ? 'bg-gradient-to-t from-purple-700 to-pink-500' 
                          : 'bg-gray-100'
                      }`}
                    >
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-gray-900 text-white text-[10px] font-black px-2 py-1 rounded-lg transition-opacity shadow-xl z-10">
                        {s.count}
                      </div>
                    </motion.div>
                  </div>
                  <span className={`text-[9px] font-black uppercase tracking-widest ${
                    i === stats.monthlyStats.length - 1 ? 'text-purple-600' : 'text-gray-300'
                  }`}>
                    {s.name}
                  </span>
                </div>
              );
            })}
            {!stats?.monthlyStats && [1,2,3,4,5,6].map((_, i) => (
              <div key={i} className="flex-1 h-32 bg-gray-50 rounded-t-2xl animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
