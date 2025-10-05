'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'id' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Translation data
const translations = {
  id: {
    // Landing Page
    'landing.title': 'Buat Microsite untuk',
    'landing.titleHighlight': 'UMKM Anda',
    'landing.subtitle': 'Platform sederhana untuk membuat landing page bisnis UMKM dalam hitungan menit. Tanpa coding, tanpa ribet.',
    'landing.cta': 'Mulai Gratis',
    'landing.noCreditCard': 'Tidak perlu kartu kredit',
    'landing.navLogin': 'Masuk',
    
    // Stats
    'landing.stats.umkm': 'UMKM Bergabung',
    'landing.stats.microsites': 'Microsite Dibuat',
    'landing.stats.free': 'Gratis',
    
    // Features
    'landing.feature1.title': 'Cepat & Mudah',
    'landing.feature1.desc': 'Buat microsite untuk bisnis Anda dalam waktu kurang dari 5 menit. Tidak perlu keahlian coding.',
    'landing.feature2.title': 'Mobile First',
    'landing.feature2.desc': 'Desain responsif yang dioptimalkan untuk tampilan smartphone, cocok untuk customer Indonesia.',
    'landing.feature3.title': 'Gratis Selamanya',
    'landing.feature3.desc': 'Tidak ada biaya tersembunyi. Buat sebanyak mungkin microsite untuk semua produk Anda.',
    
    // CTA Section
    'landing.ctaTitle': 'Siap Memulai?',
    'landing.ctaSubtitle': 'Bergabung dengan ribuan UMKM yang sudah sukses online',
    'landing.ctaButton': 'Buat Microsite Sekarang',
    
    // Footer
    'landing.footer': 'Platform untuk UMKM Indonesia.',
    
    // Login Page
    'login.title': 'Microsite Builder',
    'login.subtitle': 'Masuk ke akun Anda',
    'login.subtitleRegister': 'Buat akun baru',
    'login.name': 'Nama Lengkap',
    'login.namePlaceholder': 'Nama Anda',
    'login.email': 'Email',
    'login.emailPlaceholder': 'nama@email.com',
    'login.password': 'Password',
    'login.passwordPlaceholder': '••••••••',
    'login.passwordHint': 'Minimal 6 karakter',
    'login.loginButton': 'Masuk',
    'login.registerButton': 'Daftar',
    'login.noAccount': 'Belum punya akun?',
    'login.registerLink': 'Daftar',
    'login.hasAccount': 'Sudah punya akun?',
    'login.loginLink': 'Masuk',
    'login.backHome': 'Kembali ke beranda',
    'login.successRegister': 'Akun berhasil dibuat! Silakan cek email untuk verifikasi.',
    'login.errorName': 'Nama lengkap harus diisi',
    'login.errorGeneral': 'Terjadi kesalahan',
    
    // Dashboard
    'dashboard.welcome': 'Selamat Datang!',
    'dashboard.subtitle': 'Kelola bisnis UMKM Anda dengan mudah dari sini',
    'dashboard.hello': 'Halo',
    'dashboard.admin': 'Administrator',
    'dashboard.logout': 'Keluar',
    'dashboard.myMicrosites': 'Microsite Saya',
    'dashboard.micrositesCount': 'microsite telah dibuat',
    'dashboard.createMicrosite': 'Buat Microsite',
    
    // Stats
    'dashboard.stats.totalUmkm': 'Total UMKM',
    'dashboard.stats.products': 'Produk',
    'dashboard.stats.visitors': 'Pengunjung',
    'dashboard.stats.orders': 'Pesanan',
    
    // Quick Actions
    'dashboard.quickActions': 'Aksi Cepat',
    'dashboard.action1.title': 'Kelola UMKM',
    'dashboard.action1.desc': 'Atur profil dan informasi bisnis',
    'dashboard.action2.title': 'Tambah Produk',
    'dashboard.action2.desc': 'Upload produk baru ke katalog',
    'dashboard.action3.title': 'Lihat Pesanan',
    'dashboard.action3.desc': 'Kelola pesanan pelanggan',
    'dashboard.action4.title': 'Statistik',
    'dashboard.action4.desc': 'Lihat performa bisnis Anda',
    
    // Getting Started
    'dashboard.gettingStarted.title': 'Mulai Berjualan Online',
    'dashboard.gettingStarted.subtitle': 'Lengkapi profil UMKM Anda dan tambahkan produk pertama untuk memulai',
    'dashboard.gettingStarted.button': 'Buat Profil UMKM',
    
    // Empty State
    'dashboard.empty.title': 'Belum Ada Microsite',
    'dashboard.empty.subtitle': 'Mulai buat microsite pertama Anda untuk bisnis UMKM',
    'dashboard.empty.button': 'Buat Microsite Pertama',
    
    // Microsite Card
    'dashboard.card.view': 'Lihat',
    'dashboard.card.edit': 'Edit',
    'dashboard.card.delete': 'Hapus',
    'dashboard.card.confirmDelete': 'Hapus microsite ini?',
    
    // Common
    'common.loading': 'Memuat...',
  },
  en: {
    // Landing Page
    'landing.title': 'Create Microsite for',
    'landing.titleHighlight': 'Your Business',
    'landing.subtitle': 'Simple platform to create business landing pages for SMEs in minutes. No coding, no hassle.',
    'landing.cta': 'Get Started Free',
    'landing.noCreditCard': 'No credit card required',
    'landing.navLogin': 'Sign In',
    
    // Stats
    'landing.stats.umkm': 'SMEs Joined',
    'landing.stats.microsites': 'Microsites Created',
    'landing.stats.free': 'Free',
    
    // Features
    'landing.feature1.title': 'Fast & Easy',
    'landing.feature1.desc': 'Create microsite for your business in less than 5 minutes. No coding skills required.',
    'landing.feature2.title': 'Mobile First',
    'landing.feature2.desc': 'Responsive design optimized for smartphone display, perfect for Indonesian customers.',
    'landing.feature3.title': 'Forever Free',
    'landing.feature3.desc': 'No hidden costs. Create as many microsites as you want for all your products.',
    
    // CTA Section
    'landing.ctaTitle': 'Ready to Start?',
    'landing.ctaSubtitle': 'Join thousands of SMEs who have succeeded online',
    'landing.ctaButton': 'Create Microsite Now',
    
    // Footer
    'landing.footer': 'Platform for Indonesian SMEs.',
    
    // Login Page
    'login.title': 'Microsite Builder',
    'login.subtitle': 'Sign in to your account',
    'login.subtitleRegister': 'Create new account',
    'login.name': 'Full Name',
    'login.namePlaceholder': 'Your Name',
    'login.email': 'Email',
    'login.emailPlaceholder': 'name@email.com',
    'login.password': 'Password',
    'login.passwordPlaceholder': '••••••••',
    'login.passwordHint': 'Minimum 6 characters',
    'login.loginButton': 'Sign In',
    'login.registerButton': 'Sign Up',
    'login.noAccount': "Don't have an account?",
    'login.registerLink': 'Sign Up',
    'login.hasAccount': 'Already have an account?',
    'login.loginLink': 'Sign In',
    'login.backHome': 'Back to home',
    'login.successRegister': 'Account created successfully! Please check your email for verification.',
    'login.errorName': 'Full name is required',
    'login.errorGeneral': 'An error occurred',
    
    // Dashboard
    'dashboard.welcome': 'Welcome!',
    'dashboard.subtitle': 'Manage your SME business easily from here',
    'dashboard.hello': 'Hello',
    'dashboard.admin': 'Administrator',
    'dashboard.logout': 'Sign Out',
    'dashboard.myMicrosites': 'My Microsites',
    'dashboard.micrositesCount': 'microsites created',
    'dashboard.createMicrosite': 'Create Microsite',
    
    // Stats
    'dashboard.stats.totalUmkm': 'Total SMEs',
    'dashboard.stats.products': 'Products',
    'dashboard.stats.visitors': 'Visitors',
    'dashboard.stats.orders': 'Orders',
    
    // Quick Actions
    'dashboard.quickActions': 'Quick Actions',
    'dashboard.action1.title': 'Manage SME',
    'dashboard.action1.desc': 'Configure profile and business information',
    'dashboard.action2.title': 'Add Product',
    'dashboard.action2.desc': 'Upload new products to catalog',
    'dashboard.action3.title': 'View Orders',
    'dashboard.action3.desc': 'Manage customer orders',
    'dashboard.action4.title': 'Analytics',
    'dashboard.action4.desc': 'View your business performance',
    
    // Getting Started
    'dashboard.gettingStarted.title': 'Start Selling Online',
    'dashboard.gettingStarted.subtitle': 'Complete your SME profile and add your first product to get started',
    'dashboard.gettingStarted.button': 'Create SME Profile',
    
    // Empty State
    'dashboard.empty.title': 'No Microsites Yet',
    'dashboard.empty.subtitle': 'Start creating your first microsite for your SME business',
    'dashboard.empty.button': 'Create First Microsite',
    
    // Microsite Card
    'dashboard.card.view': 'View',
    'dashboard.card.edit': 'Edit',
    'dashboard.card.delete': 'Delete',
    'dashboard.card.confirmDelete': 'Delete this microsite?',
    
    // Common
    'common.loading': 'Loading...',
  },
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('id');

  // Load dari localStorage saat mount
  useEffect(() => {
    const saved = localStorage.getItem('language') as Language;
    if (saved && (saved === 'id' || saved === 'en')) {
      setLanguageState(saved);
    }
  }, []);

  // Save ke localStorage saat language berubah
  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
  };

  // Translation function
  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations['id']] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useTranslation must be used within LanguageProvider');
  }
  return context;
}