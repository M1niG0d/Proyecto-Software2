import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Camera, Plus, Trash2, Save, Sparkles, User, Info, Image as ImageIcon, X, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { fileToBase64 } from '../lib/imageUtils';
import { LoadingOverlay } from '../components/LoadingOverlay';
import { ConfirmModal } from '../components/ConfirmModal';

export function ManageProfile({ user }: { user: any }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const portfolioInputRef = useRef<HTMLInputElement>(null);
  const [isAddingPortfolio, setIsAddingPortfolio] = useState(false);
  const [newPortfolio, setNewPortfolio] = useState({ imageUrl: '', description: '' });
  const [isProcessing, setIsProcessing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: employee, isLoading } = useQuery({
    queryKey: ['my-profile'],
    queryFn: async () => {
      const employees = await api.get('/employees');
      return employees.data.find((e: any) => e.userId === user.id);
    }
  });

  const [editForm, setEditForm] = useState({
    specialty: '',
    bio: '',
    profileImage: ''
  });

  // Sync form when data loads
  React.useEffect(() => {
    if (employee) {
      setEditForm({
        specialty: employee.specialty || '',
        bio: employee.bio || '',
        profileImage: employee.profileImage || ''
      });
    }
  }, [employee]);

  const updateProfile = useMutation({
    mutationFn: async (data: any) => await api.patch('/employees/me', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-profile'] });
      toast.success('Perfil actualizado correctamente');
    },
    onError: () => toast.error('Error al actualizar el perfil')
  });

  const handleProfileImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      setIsProcessing(true);
      const base64 = await fileToBase64(file);
      setEditForm(prev => ({ ...prev, profileImage: base64 }));
      toast.success('Imagen cargada');
    } catch (error) {
      toast.error('Error al procesar la imagen');
    } finally {
      setIsProcessing(false);
    }
  };

  const addPortfolio = useMutation({
    mutationFn: async (data: any) => await api.post('/employees/me/portfolio', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-profile'] });
      setIsAddingPortfolio(false);
      setNewPortfolio({ imageUrl: '', description: '' });
      toast.success('Trabajo añadido al portafolio');
    },
    onError: () => toast.error('Error al añadir al portafolio')
  });

  const handlePortfolioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsProcessing(true);
      const base64 = await fileToBase64(file);
      setNewPortfolio(prev => ({ ...prev, imageUrl: base64 }));
      toast.success('Imagen lista para subir');
    } catch (error) {
      toast.error('Error al procesar la imagen');
    } finally {
      setIsProcessing(false);
    }
  };

  const deletePortfolio = useMutation({
    mutationFn: async (id: string) => await api.delete(`/employees/me/portfolio/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-profile'] });
      toast.success('Imagen eliminada');
    },
    onError: () => toast.error('Error al eliminar')
  });

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white">
        <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
      </div>
    );
  }

  // Fallback if employee is null (new user)
  const safePortfolio = employee?.portfolio || [];

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 pb-12">
      <LoadingOverlay isVisible={updateProfile.isPending || addPortfolio.isPending || deletePortfolio.isPending || isProcessing} />
      <div className="bg-gradient-to-br from-pink-500 via-purple-600 to-purple-700 p-8 pt-12 rounded-b-[40px] shadow-xl text-white sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-2 bg-white/20 rounded-2xl backdrop-blur-md">
              <ChevronLeft size={20} />
            </button>
            <div>
              <h1 className="text-2xl font-black tracking-tight">Mi Perfil</h1>
              <p className="text-pink-100 text-[10px] font-black uppercase tracking-widest opacity-80 mt-1">Configuración y portafolio</p>
            </div>
          </div>
          <button 
            onClick={() => updateProfile.mutate(editForm)}
            disabled={updateProfile.isPending}
            className="bg-white text-purple-600 px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase flex items-center gap-2 shadow-lg active:scale-95 transition-all"
          >
            {updateProfile.isPending ? '...' : <><Save size={14} /> Guardar</>}
          </button>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* Profile Image & Basic Info */}
        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
          <div className="flex flex-col items-center">
            <div className="relative group">
              <div className="w-32 h-32 rounded-[40px] bg-purple-100 overflow-hidden border-4 border-white shadow-xl flex items-center justify-center text-3xl font-black text-purple-700">
                {editForm.profileImage ? (
                  <img src={editForm.profileImage} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  user.name[0]
                )}
              </div>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 bg-black/40 rounded-[40px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer border-none"
              >
                <Camera size={24} className="text-white" />
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleProfileImageUpload} 
                className="hidden" 
                accept="image/*" 
              />
            </div>
            
            <div className="w-full space-y-4 mt-8">
              <div className="relative">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest absolute -top-2 left-4 bg-white px-2">Especialidad</label>
                <input 
                  type="text" 
                  className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl text-sm focus:border-purple-200 outline-none transition-all font-bold"
                  value={editForm.specialty}
                  onChange={(e) => setEditForm(prev => ({ ...prev, specialty: e.target.value }))}
                  placeholder="Ej: Hair Stylist Senior"
                />
              </div>

              <div className="relative">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest absolute -top-2 left-4 bg-white px-2">Sobre mí (Bio)</label>
                <textarea 
                  className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl text-sm focus:border-purple-200 outline-none transition-all min-h-[120px]"
                  value={editForm.bio}
                  onChange={(e) => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                  placeholder="Cuéntales a tus clientes sobre tu experiencia y pasión..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Portfolio Section */}
        <div>
          <div className="flex justify-between items-center mb-4 px-2">
            <h2 className="text-sm font-black text-gray-400 uppercase tracking-widest">Mi Galería (Portafolio)</h2>
            <button 
              onClick={() => setIsAddingPortfolio(true)}
              className="bg-purple-100 text-purple-700 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase flex items-center gap-1"
            >
              <Plus size={14} /> Añadir Foto
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {safePortfolio.map((item: any, i: number) => (
              <motion.div 
                key={item.id} 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="relative group"
              >
                <div className="aspect-square rounded-[32px] overflow-hidden border-4 border-white shadow-sm bg-gray-100 ring-1 ring-gray-100">
                  <img src={item.imageUrl} alt={item.description} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                </div>
                <button 
                  onClick={() => setDeletingId(item.id)}
                  className="absolute top-3 right-3 p-2 bg-red-500/90 backdrop-blur-md text-white rounded-xl opacity-0 group-hover:opacity-100 transition-all shadow-lg hover:bg-red-600 active:scale-90"
                >
                  <Trash2 size={14} />
                </button>
              </motion.div>
            ))}
            
            {safePortfolio.length === 0 && (
              <div className="col-span-2 py-16 text-center bg-white rounded-[40px] border-2 border-dashed border-gray-100 flex flex-col items-center justify-center space-y-4">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center">
                  <ImageIcon size={32} className="text-gray-200" />
                </div>
                <div>
                  <p className="text-[11px] font-black text-gray-800 uppercase tracking-widest">Portafolio Vacío</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Aún no tienes fotos para mostrar</p>
                </div>
                <button 
                  onClick={() => setIsAddingPortfolio(true)}
                  className="mt-2 text-purple-600 text-[10px] font-black uppercase tracking-widest bg-purple-50 px-4 py-2 rounded-xl"
                >
                  Subir mi primera foto
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Portfolio Modal */}
      <AnimatePresence>
        {isAddingPortfolio && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-[40px] p-8 shadow-2xl space-y-6"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-black text-gray-900">Añadir al Portafolio</h3>
                <button onClick={() => setIsAddingPortfolio(false)} className="p-2 bg-gray-50 rounded-xl text-gray-400"><X size={18} /></button>
              </div>

              <div className="space-y-4">
                <div className="relative">
                   <div className="aspect-video w-full bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center overflow-hidden mb-4 relative">
                      {newPortfolio.imageUrl ? (
                        <img src={newPortfolio.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <>
                          <ImageIcon size={32} className="text-gray-300 mb-2" />
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-center px-4">Selecciona una foto para subir</p>
                        </>
                      )}
                      <button 
                        onClick={() => portfolioInputRef.current?.click()}
                        className="mt-4 flex items-center gap-2 bg-white px-4 py-2 rounded-xl text-[10px] font-black uppercase text-purple-600 shadow-sm border border-purple-100 active:scale-95 transition-all"
                      >
                        <Upload size={14} /> Elegir Imagen
                      </button>
                      <input 
                        type="file" 
                        ref={portfolioInputRef} 
                        onChange={handlePortfolioUpload} 
                        className="hidden" 
                        accept="image/*" 
                      />
                   </div>
                </div>

                <div className="relative">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest absolute -top-2 left-4 bg-white px-2">Descripción (Opcional)</label>
                  <input 
                    type="text" 
                    className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl text-sm focus:border-purple-200 outline-none transition-all"
                    value={newPortfolio.description}
                    onChange={(e) => setNewPortfolio(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Ej: Balayage increíble"
                  />
                </div>

                <button
                  onClick={() => addPortfolio.mutate(newPortfolio)}
                  disabled={addPortfolio.isPending || !newPortfolio.imageUrl}
                  className="w-full py-5 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black text-xs uppercase tracking-widest rounded-3xl shadow-xl shadow-purple-100 active:scale-95 transition-all disabled:opacity-50"
                >
                  {addPortfolio.isPending ? 'Guardando...' : 'Añadir Trabajo'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmModal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={() => deletingId && deletePortfolio.mutate(deletingId)}
        title="¿Eliminar Trabajo?"
        message="Esta acción no se puede deshacer. La imagen se borrará de tu portafolio permanentemente."
        confirmText="Eliminar"
        variant="danger"
      />
    </div>
  );
}
