'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Save, Camera, Trash2 } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { saveMicrosite, updateMicrosite, getMicrositeById } from '@/lib/storage';
import Toast from '@/components/Toast';

export default function CreatePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [toast, setToast] = useState<{ message: string; type: 'error' | 'success' } | null>(null);
  const [formData, setFormData] = useState({
    businessName: '',
    description: '',
    whatsapp: '',
    instagram: '',
    email: '',
    gallery: [] as string[],
    ctaType: 'whatsapp' as 'whatsapp' | 'custom',
    ctaText: 'Hubungi Kami',
    ctaLink: '',
  });

  const editId = searchParams.get('id');

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/"); // ganti push jadi replace biar ga nambah history
    }
  }, [user, loading, router]);


  useEffect(() => {
    if (editId) {
      const site = getMicrositeById(editId);
      if (site) {
        setFormData(site);
      }
    }
  }, [editId]);

  const handleSubmit = () => {
    if (!user) return;

    if (!formData.businessName.trim()) {
      setToast({ message: 'Nama usaha harus diisi!', type: 'error' });
      return;
    }

    if (!formData.description.trim()) {
      setToast({ message: 'Deskripsi singkat harus diisi!', type: 'error' });
      return;
    }

    if (!formData.whatsapp.trim() && !formData.instagram.trim() && !formData.email.trim()) {
      setToast({ message: 'Minimal satu kontak harus diisi!', type: 'error' });
      return;
    }

    if (formData.whatsapp.trim() && !formData.whatsapp.match(/^[0-9]+$/)) {
      setToast({ message: 'Format WhatsApp harus angka saja (contoh: 628123456789)', type: 'error' });
      return;
    }

    if (formData.ctaType === 'whatsapp' && !formData.whatsapp.trim()) {
      setToast({ message: 'WhatsApp harus diisi jika tipe CTA adalah WhatsApp!', type: 'error' });
      return;
    }

    if (formData.ctaType === 'custom' && !formData.ctaLink.trim()) {
      setToast({ message: 'Link custom harus diisi jika tipe CTA adalah Link Custom!', type: 'error' });
      return;
    }

    if (!formData.ctaText.trim()) {
      setToast({ message: 'Teks tombol CTA harus diisi!', type: 'error' });
      return;
    }

    if (editId) {
      updateMicrosite(user.id, editId, formData);
      setToast({ message: 'Microsite berhasil diupdate! ✅', type: 'success' });
    } else {
      saveMicrosite(user.id, formData);
      setToast({ message: 'Microsite berhasil dibuat! 🎉', type: 'success' });
    }

    setTimeout(() => router.push('/dashboard'), 1500);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    if (files.length + formData.gallery.length > 6) {
      setToast({ message: 'Maksimal 6 foto saja!', type: 'error' });
      return;
    }

    const readers = Array.from(files).map(
      (file) =>
        new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(file);
        })
    );

    Promise.all(readers).then((images) => {
      setFormData({ ...formData, gallery: [...formData.gallery, ...images] });
    });
  };

  const removeImage = (index: number) => {
    const newGallery = formData.gallery.filter((_, i) => i !== index);
    setFormData({ ...formData, gallery: newGallery });
  };

  const startTransition = (path: string) => {
    document.body.classList.add("page-exit");

    setTimeout(() => {
      document.body.classList.remove("page-exit");
      router.push(path);
    }, 300); // durasi transisi
  };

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
    <div className="min-h-screen bg-gray-50">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16 gap-4">
            <button
              onClick={() => startTransition('/dashboard')}
              className="p-2 hover:bg-gray-100 rounded-xl transition"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-gray-800">{editId ? 'Edit Microsite' : 'Buat Microsite Baru'}</h1>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Informasi Usaha</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Usaha <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.businessName}
                  onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  placeholder="Contoh: Warung Makan Bu Siti"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Deskripsi Singkat <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  rows={4}
                  placeholder="Ceritakan tentang usaha Anda..."
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Informasi Kontak</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  WhatsApp <span className="text-gray-400 text-xs">(format: 628xxx)</span>
                </label>
                <input
                  type="text"
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  placeholder="628123456789"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Instagram <span className="text-gray-400 text-xs">(username saja)</span>
                </label>
                <input
                  type="text"
                  value={formData.instagram}
                  onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  placeholder="nama_usaha"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  placeholder="email@example.com"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-2">Galeri Produk</h2>
            <p className="text-sm text-gray-600 mb-6">Upload foto produk Anda (opsional, maksimal 6 foto)</p>

            {formData.gallery.length > 0 && (
              <div className="grid grid-cols-3 gap-4 mb-4">
                {formData.gallery.map((img, idx) => (
                  <div key={idx} className="relative aspect-square bg-gray-100 rounded-xl overflow-hidden group">
                    <img src={img} alt={`Product ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-lg opacity-0 group-hover:opacity-100 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {formData.gallery.length < 6 && (
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 transition">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Camera className="w-8 h-8 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500">
                    <span className="font-semibold text-emerald-600">Klik untuk upload</span> atau drag & drop
                  </p>
                  <p className="text-xs text-gray-400 mt-1">PNG, JPG, JPEG (Max 5MB)</p>
                </div>
                <input type="file" className="hidden" accept="image/*" multiple onChange={handleImageUpload} />
              </label>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Tombol Call-to-Action</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Jenis CTA</label>
                <select
                  value={formData.ctaType}
                  onChange={(e) => setFormData({ ...formData, ctaType: e.target.value as 'whatsapp' | 'custom' })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                >
                  <option value="whatsapp">WhatsApp</option>
                  <option value="custom">Link Custom</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Teks Tombol</label>
                <input
                  type="text"
                  value={formData.ctaText}
                  onChange={(e) => setFormData({ ...formData, ctaText: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  placeholder="Hubungi Kami"
                />
              </div>

              {formData.ctaType === 'custom' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Link Custom</label>
                  <input
                    type="url"
                    value={formData.ctaLink}
                    onChange={(e) => setFormData({ ...formData, ctaLink: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                    placeholder="https://..."
                  />
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => {
                document.body.classList.add("page-exit");
                setTimeout(() => {
                  document.body.classList.remove("page-exit");
                  router.push('/dashboard');
                }, 300); // durasi animasi
              }}
              className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-200 transition"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 text-white py-3 rounded-xl font-medium hover:bg-emerald-700 transition shadow-lg shadow-emerald-200"
            >
              <Save className="w-5 h-5" />
              {editId ? 'Update Microsite' : 'Simpan Microsite'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}