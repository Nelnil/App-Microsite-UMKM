'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, Plus, Edit, Eye, LogOut, Trash2 } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { logout } from '@/lib/auth';
import { getMicrosites, deleteMicrosite } from '@/lib/storage';
import { Microsite } from '@/types';

export default function DashboardPage() {
  const { user, setUser, loading } = useAuth();
  const router = useRouter();
  const [microsites, setMicrosites] = useState<Microsite[]>([]);

  // ✅ Animasi halaman masuk
  const [fadeIn, setFadeIn] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    } else if (user) {
      setFadeIn(true); // aktifkan animasi setelah user ready
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      const sites = getMicrosites(user.id);
      setMicrosites(sites);
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    setUser(null);

    // Tambah class animasi keluar
    document.body.classList.add("page-exit");

    setTimeout(() => {
      document.body.classList.remove("page-exit");
      router.push('/');
    }, 300); // durasi animasi, sesuaikan dengan CSS kamu
  };

  const handleDelete = (id: string) => {
    if (confirm('Hapus microsite ini?') && user) {
      deleteMicrosite(user.id, id);
      const sites = getMicrosites(user.id);
      setMicrosites(sites);
    }
  };

  // ✅ Loading screen
  if (loading) {
    return (
    
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
    
    );
  }

  if (!user) return null;

  return (
    <div
      className={`min-h-screen bg-gray-50 transition-all duration-500 ${
        fadeIn ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
    >
      {/* NAVBAR */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center">
                <Camera className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-800">Microsite Builder</h1>
                <p className="text-xs text-gray-500">Halo, {user.name}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 transition"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </nav>

      {/* CONTENT */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Microsite Saya</h2>
            <p className="text-gray-600 mt-1">{microsites.length} microsite telah dibuat</p>
          </div>
          <button
            onClick={() => router.push('/create')}
            className="flex items-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-emerald-700 transition shadow-lg shadow-emerald-200"
          >
            <Plus className="w-5 h-5" />
            Buat Microsite
          </button>
        </div>

        {microsites.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Camera className="w-10 h-10 text-emerald-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Belum Ada Microsite</h3>
            <p className="text-gray-600 mb-6">Mulai buat microsite pertama Anda untuk bisnis UMKM</p>
            <button
              onClick={() => router.push('/create')}
              className="inline-flex items-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-emerald-700 transition"
            >
              <Plus className="w-5 h-5" />
              Buat Microsite Pertama
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {microsites.map((site) => (
              <div key={site.id} className="bg-white rounded-2xl shadow-sm hover:shadow-md transition overflow-hidden">
                <div className="aspect-video bg-gradient-to-br from-emerald-400 to-teal-500 relative">
                  {site.gallery?.[0] ? (
                    <img src={site.gallery[0]} alt={site.businessName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Camera className="w-12 h-12 text-white opacity-50" />
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-2 truncate">{site.businessName}</h3>
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">{site.description}</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => router.push(`/view?id=${site.id}`)}
                      className="flex-1 flex items-center justify-center gap-2 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl font-medium hover:bg-emerald-100 transition"
                    >
                      <Eye className="w-4 h-4" />
                      Lihat
                    </button>
                    <button
                      onClick={() => router.push(`/create?id=${site.id}`)}
                      className="flex-1 flex items-center justify-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-xl font-medium hover:bg-gray-200 transition"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(site.id)}
                      className="bg-red-50 text-red-600 px-3 py-2 rounded-xl hover:bg-red-100 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
