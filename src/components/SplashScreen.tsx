import { motion } from 'motion/react';
import { Scissors } from 'lucide-react';

export function SplashScreen() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-gradient-to-br from-pink-500 to-purple-600 text-white h-screen w-full">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: [1, 1.2, 1], opacity: 1 }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-[30px] flex items-center justify-center mb-6 shadow-2xl"
      >
        <Scissors size={48} className="text-white" />
      </motion.div>
      <motion.h1 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-4xl font-black tracking-tighter"
      >
        StyleApp
      </motion.h1>
      <motion.p
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="text-purple-100 font-medium mt-2"
      >
        Hair & Beauty Studio
      </motion.p>
    </div>
  );
}
