'use client';

import { useRouter } from 'next/navigation';
import { Camera, Rocket, Zap, Shield, ArrowRight, Sparkles, TrendingUp, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { useTranslation } from '@/contexts/LanguageContext';

export default function LandingPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const features = [
    {
      icon: Rocket,
      titleKey: 'landing.feature1.title',
      descKey: 'landing.feature1.desc',
      bgGradient: 'from-emerald-100 to-emerald-200',
      iconColor: 'text-emerald-600',
      hoverBg: 'from-emerald-50 to-transparent',
    },
    {
      icon: Zap,
      titleKey: 'landing.feature2.title',
      descKey: 'landing.feature2.desc',
      bgGradient: 'from-teal-100 to-teal-200',
      iconColor: 'text-teal-600',
      hoverBg: 'from-teal-50 to-transparent',
    },
    {
      icon: Shield,
      titleKey: 'landing.feature3.title',
      descKey: 'landing.feature3.desc',
      bgGradient: 'from-cyan-100 to-cyan-200',
      iconColor: 'text-cyan-600',
      hoverBg: 'from-cyan-50 to-transparent',
    },
  ];

  const stats = [
    { icon: Users, value: '10K+', labelKey: 'landing.stats.umkm' },
    { icon: TrendingUp, value: '50K+', labelKey: 'landing.stats.microsites' },
    { icon: Sparkles, value: '100%', labelKey: 'landing.stats.free' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 overflow-hidden">
      {/* Animated Background Blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -top-40 -right-40 w-64 h-64 sm:w-96 sm:h-96 bg-emerald-200/30 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 50, 0],
            y: [0, 30, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute -bottom-40 -left-40 w-64 h-64 sm:w-96 sm:h-96 bg-teal-200/30 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.3, 1],
            x: [0, -30, 0],
            y: [0, -50, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      {/* Navbar - RESPONSIVE */}
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="bg-white/70 backdrop-blur-xl border-b border-white/20 sticky top-0 z-50 shadow-sm"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16">
            <motion.div
              className="flex items-center gap-2 sm:gap-3 cursor-pointer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg shadow-emerald-200">
                <Camera className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <span className="text-base sm:text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Microsite Builder
              </span>
            </motion.div>
            
            <div className="flex items-center gap-2 sm:gap-4">
              <LanguageSwitcher />
              
              <motion.button
                onClick={() => router.push('/login')}
                className="relative bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-sm sm:text-base font-medium shadow-lg shadow-emerald-200 overflow-hidden group"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="relative z-10">{t('landing.navLogin')}</span>
              </motion.button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section - RESPONSIVE */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 md:py-32">
        <motion.div
          className="text-center max-w-4xl mx-auto"
          style={{
            transform: `translateY(${scrollY * 0.3}px)`,
          }}
        >
          {/* Floating Icon */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl sm:rounded-3xl mb-6 sm:mb-8 shadow-2xl shadow-emerald-300"
              animate={{
                y: [0, -10, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Camera className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-white" />
            </motion.div>
          </motion.div>

          {/* Title - RESPONSIVE */}
          <motion.h1
            className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-extrabold text-gray-900 mb-4 sm:mb-6 leading-tight px-4"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {t('landing.title')}
            <span className="block bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
              {t('landing.titleHighlight')}
            </span>
          </motion.h1>

          {/* Description - RESPONSIVE */}
          <motion.p
            className="text-base sm:text-lg md:text-xl lg:text-2xl text-gray-600 mb-8 sm:mb-10 max-w-2xl mx-auto leading-relaxed px-4"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            {t('landing.subtitle')}
          </motion.p>

          {/* CTA Button - RESPONSIVE */}
          <motion.div
            className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center px-4"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <motion.button
              onClick={() => router.push('/login')}
              className="w-full sm:w-auto relative bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-8 sm:px-10 py-4 sm:py-5 rounded-xl sm:rounded-2xl font-bold text-base sm:text-lg shadow-2xl shadow-emerald-300 flex items-center justify-center gap-2 sm:gap-3 overflow-hidden group"
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="relative z-10 flex items-center gap-2 sm:gap-3">
                {t('landing.cta')}
                <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 group-hover:translate-x-1 transition-transform" />
              </span>
            </motion.button>

            <motion.div
              className="text-xs sm:text-sm text-gray-500 flex items-center gap-2"
              whileHover={{ scale: 1.05 }}
            >
              <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 text-emerald-600" />
              {t('landing.noCreditCard')}
            </motion.div>
          </motion.div>

          {/* Stats - RESPONSIVE */}
          <div className="grid grid-cols-3 gap-3 sm:gap-6 mt-12 sm:mt-16 max-w-2xl mx-auto px-4">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                className="bg-white/60 backdrop-blur-sm rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-sm hover:shadow-md transition-shadow border border-white/20"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.8 + index * 0.1 }}
                whileHover={{ y: -5, scale: 1.05 }}
              >
                <stat.icon className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600 mx-auto mb-1 sm:mb-2" />
                <div className="text-lg sm:text-2xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-[10px] sm:text-xs text-gray-600">{t(stat.labelKey)}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Features Section - RESPONSIVE */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="relative bg-white/80 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-white/20 group overflow-hidden"
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              whileHover={{ y: -10, scale: 1.02 }}
            >
              {/* Gradient overlay */}
              <motion.div
                className={`absolute inset-0 bg-gradient-to-br ${feature.hoverBg} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
              />

              <div className="relative z-10">
                <motion.div
                  className={`w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br ${feature.bgGradient} rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 shadow-md`}
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                >
                  <feature.icon className={`w-6 h-6 sm:w-7 sm:h-7 ${feature.iconColor}`} />
                </motion.div>

                <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 mb-2 sm:mb-3 group-hover:text-emerald-600 transition-colors">
                  {t(feature.titleKey)}
                </h3>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  {t(feature.descKey)}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section - RESPONSIVE */}
      <motion.section
        className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20"
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <div className="relative bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl sm:rounded-3xl p-8 sm:p-12 shadow-2xl overflow-hidden">
          {/* Background pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
              backgroundSize: '30px 30px',
            }} />
          </div>

          <div className="relative z-10 text-center text-white">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4">
              {t('landing.ctaTitle')}
            </h2>
            <p className="text-base sm:text-lg md:text-xl mb-6 sm:mb-8 text-emerald-50">
              {t('landing.ctaSubtitle')}
            </p>
            <motion.button
              onClick={() => router.push('/login')}
              className="w-full sm:w-auto bg-white text-emerald-600 px-8 sm:px-10 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-bold text-base sm:text-lg shadow-xl hover:shadow-2xl flex items-center justify-center gap-2 sm:gap-3 mx-auto group"
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.95 }}
            >
              {t('landing.ctaButton')}
              <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 group-hover:translate-x-2 transition-transform" />
            </motion.button>
          </div>
        </div>
      </motion.section>

      {/* Footer - RESPONSIVE */}
      <footer className="bg-white/70 backdrop-blur-sm border-t border-gray-200 py-8 sm:py-12 mt-12 sm:mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 sm:gap-3 mb-3 sm:mb-4">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg sm:rounded-xl flex items-center justify-center">
                <Camera className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <span className="text-base sm:text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Microsite Builder
              </span>
            </div>
            <p className="text-xs sm:text-sm text-gray-600">© 2025 Microsite Builder. {t('landing.footer')}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}