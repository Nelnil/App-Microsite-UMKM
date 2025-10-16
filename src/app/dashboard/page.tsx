'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, Plus, Edit, Eye, LogOut, Trash2 } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { useTranslation } from '@/contexts/LanguageContext';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { motion, AnimatePresence } from 'framer-motion';
import { getUserMicrosites, deleteMicrosite } from '@/lib/microsite';
import { useToast } from '@/contexts/ToastContext';

export default function DashboardPage() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  const { t } = useTranslation();
  const [microsites, setMicrosites] = useState<any[]>([]);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { success, error, warning } = useToast();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      loadMicrosites();
    }
  }, [user]);

  const loadMicrosites = async () => {
    if (!user) return;
    const data = await getUserMicrosites(user.id);
    setMicrosites(data);
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await signOut();
      router.push('/');
    } catch (error) {
      console.error('Error logout:', error);
      setIsLoggingOut(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t('dashboard.card.confirmDelete'))) return;
    
    const result = await deleteMicrosite(id, user!.id);
    
    if (result.success) {
      success('Microsite Dihapus', 'Microsite berhasil dihapus');
      await loadMicrosites();
    } else {
      error('Gagal Menghapus', result.error);
    }
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <motion.div
      className="min-h-screen bg-gray-50"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* NAVBAR - RESPONSIVE */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16">
            <motion.div
              className="flex items-center gap-2 sm:gap-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-emerald-600 rounded-lg sm:rounded-xl flex items-center justify-center">
                <Camera className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <div>
                <h1 className="text-sm sm:text-base md:text-lg font-bold text-gray-800">Microsite Builder</h1>
                <p className="text-xs text-gray-500 hidden sm:block">
                  {t('dashboard.hello')}, {user.name}
                </p>
              </div>
            </motion.div>

            <div className="flex items-center gap-2 sm:gap-4">
              <LanguageSwitcher />

              <motion.button
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="flex items-center gap-2 px-2 sm:px-4 py-2 text-gray-600 hover:text-gray-800 transition disabled:opacity-50"
                whileHover={{ scale: isLoggingOut ? 1 : 1.05 }}
                whileTap={{ scale: isLoggingOut ? 1 : 0.95 }}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
              >
                {isLoggingOut ? (
                  <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
                ) : (
                  <LogOut className="w-4 h-4" />
                )}
                <span className="hidden sm:inline text-sm">{t('dashboard.logout')}</span>
              </motion.button>
            </div>
          </div>
        </div>
      </nav>

      {/* CONTENT - RESPONSIVE */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <motion.div
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 sm:mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800">{t('dashboard.myMicrosites')}</h2>
            <p className="text-sm sm:text-base text-gray-600 mt-1">
              {microsites.length} {t('dashboard.micrositesCount')}
            </p>
          </div>
          <motion.button
            onClick={() => router.push('/create')}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-emerald-600 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl text-sm sm:text-base font-medium hover:bg-emerald-700 transition shadow-lg shadow-emerald-200"
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
          >
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>{t('dashboard.createMicrosite')}</span>
          </motion.button>
        </motion.div>

        <AnimatePresence mode="wait">
          {microsites.length === 0 ? (
            <motion.div
              key="empty"
              className="bg-white rounded-2xl shadow-sm p-8 sm:p-12 text-center"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4, delay: 0.3 }}
            >
              <motion.div
                className="w-16 h-16 sm:w-20 sm:h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4"
                animate={{
                  scale: [1, 1.1, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <Camera className="w-8 h-8 sm:w-10 sm:h-10 text-emerald-600" />
              </motion.div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-800 mb-2">
                {t('dashboard.empty.title')}
              </h3>
              <p className="text-sm sm:text-base text-gray-600 mb-6">
                {t('dashboard.empty.subtitle')}
              </p>
              <motion.button
                onClick={() => router.push('/create')}
                className="inline-flex items-center gap-2 bg-emerald-600 text-white px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl text-sm sm:text-base font-medium hover:bg-emerald-700 transition"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                {t('dashboard.empty.button')}
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              key="grid"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.3 }}
            >
              {microsites.map((site, index) => (
                <motion.div
                  key={site.id}
                  className="bg-white rounded-xl sm:rounded-2xl shadow-sm hover:shadow-md transition overflow-hidden"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: 0.3 + index * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -5, scale: 1.02 }}
                >
                  <div className="aspect-video bg-gradient-to-br from-emerald-400 to-teal-500 relative overflow-hidden">
                    {site.banner_url ? (
                      <motion.img
                        src={site.banner_url}
                        alt={site.business_name}
                        className="w-full h-full object-cover"
                        initial={{ scale: 1.1 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 0.6 }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Camera className="w-10 h-10 sm:w-12 sm:h-12 text-white opacity-50" />
                      </div>
                    )}
                  </div>
                  <div className="p-4 sm:p-6">
                    <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-2 truncate">{site.business_name}</h3>
                    <p className="text-xs sm:text-sm text-gray-600 mb-4 line-clamp-2">{site.description}</p>
                    
                    {/* BUTTONS - RESPONSIVE */}
                    <div className="flex flex-col sm:flex-row gap-2">
                      <motion.button
                        onClick={() => router.push(`/${site.slug}`)}
                        className="flex-1 flex items-center justify-center gap-1.5 sm:gap-2 bg-emerald-50 text-emerald-600 px-3 py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium hover:bg-emerald-100 transition"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>{t('dashboard.card.view')}</span>
                      </motion.button>
                      <motion.button
                        onClick={() => router.push(`/dashboard/edit/${site.id}`)}
                        className="flex-1 flex items-center justify-center gap-1.5 sm:gap-2 bg-gray-100 text-gray-700 px-3 py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium hover:bg-gray-200 transition"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Edit className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>{t('dashboard.card.edit')}</span>
                      </motion.button>
                      <motion.button
                        onClick={() => handleDelete(site.id)}
                        className="sm:flex-none bg-red-50 text-red-600 px-3 py-2 rounded-lg sm:rounded-xl hover:bg-red-100 transition flex items-center justify-center gap-2 sm:gap-0"
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span className="sm:hidden text-xs font-medium">Hapus</span>
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}