
import { motion, AnimatePresence } from 'motion/react';
import { Loader2 } from 'lucide-react';

export function LoadingOverlay({ isVisible, message = 'Procesando...' }: { isVisible: boolean, message?: string }) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-[40px] p-8 flex flex-col items-center gap-4 shadow-2xl"
          >
            <div className="relative">
                <div className="w-16 h-16 border-4 border-purple-100 rounded-full" />
                <Loader2 className="w-16 h-16 text-purple-600 animate-spin absolute inset-0" />
            </div>
            <p className="text-xs font-black text-gray-500 uppercase tracking-widest">{message}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
