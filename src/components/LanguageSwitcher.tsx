'use client';

import { motion } from 'framer-motion';
import { useTranslation } from '@/contexts/LanguageContext';

export default function LanguageSwitcher() {
  const { language, setLanguage } = useTranslation();

  return (
    <div className="relative inline-flex items-center bg-white/90 backdrop-blur-sm rounded-full p-1 shadow-md border border-gray-200">
      {/* Background slider */}
      <motion.div
        className="absolute inset-y-1 w-14 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full shadow-md"
        initial={false}
        animate={{
          x: language === 'id' ? 2 : 58,
        }}
        transition={{
          type: 'spring',
          stiffness: 300,
          damping: 30,
        }}
      />

      {/* ID Button */}
      <motion.button
        onClick={() => setLanguage('id')}
        className={`relative z-10 px-4 py-2 text-sm font-semibold rounded-full transition-colors ${
          language === 'id' ? 'text-white' : 'text-gray-600 hover:text-gray-800'
        }`}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        IND
      </motion.button>

      {/* EN Button */}
      <motion.button
        onClick={() => setLanguage('en')}
        className={`relative z-10 px-4 py-2 text-sm font-semibold rounded-full transition-colors ${
          language === 'en' ? 'text-white' : 'text-gray-600 hover:text-gray-800'
        }`}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        ENG
      </motion.button>
    </div>
  );
}