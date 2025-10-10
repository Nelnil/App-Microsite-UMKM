'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/components/AuthProvider';
import { useEffect, useState } from 'react';
import { useToast } from '@/contexts/ToastContext';
import { 
  Camera, 
  Store, 
  Phone, 
  Mail, 
  MapPin, 
  Instagram, 
  MessageCircle,
  Plus,
  X,
  Edit,
  Trash2,
  Save,
  Image as ImageIcon
} from 'lucide-react';
import { getUmkmByUserId, updateUmkmProfile, createUmkmProfile } from '@/lib/api/umkm';
import { getProductsByUmkmId, createProductWithImages, updateProductWithImages, deleteProductWithImages } from '@/lib/api/products';
import { uploadImage } from '@/lib/uploadImage';

interface Product {
  id?: string;
  umkm_id?: string;
  name: string;
  price: number;
  stock: number;
  description?: string;
  category?: string;
  image_url?: string | null;
  is_available?: boolean;
}

export default function CreateMicrositePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { success, error } = useToast();
  
  const isEditMode = searchParams.get('edit') === 'true';
  const [umkmId, setUmkmId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user && isEditMode) {
      loadExistingData();
    }
  }, [user, loading, router, isEditMode]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user && isEditMode) {
      // Force load data
      console.log('Edit mode detected, loading data...');
      loadExistingData();
    }
  }, [user, loading, isEditMode]); // Tambahin isEditMode di dependency

  useEffect(() => {
    if (user && isEditMode && !umkmId) {
      console.log('Loading existing data...');
      loadExistingData();
    }
  }, [user, isEditMode]);

  // Form State
  const [businessName, setBusinessName] = useState('');
  const [description, setDescription] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [instagram, setInstagram] = useState('');
  const [email, setEmail] = useState('');
  const [logo, setLogo] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  
  // Products State
  const [products, setProducts] = useState<Product[]>([]);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Product Form State
  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productStock, setProductStock] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [productCategory, setProductCategory] = useState('');
  const [productImage, setProductImage] = useState<string | null>(null);
  const [productImageFile, setProductImageFile] = useState<File | null>(null);

  const loadExistingData = async () => {
    if (!user) return;
    
    setIsLoading(true);
    
    const umkmResult = await getUmkmByUserId(user.id);
    if (umkmResult.success && umkmResult.data) {
      const umkm = umkmResult.data;
      setUmkmId(umkm.id!);
      setBusinessName(umkm.business_name || '');
      setDescription(umkm.description || '');
      setOwnerName(umkm.owner_name || '');
      setPhone(umkm.phone || '');
      setWhatsapp(umkm.whatsapp || '');
      setAddress(umkm.address || '');
      setCity(umkm.city || '');
      setInstagram(umkm.instagram || '');
      setEmail(umkm.email || '');
      setLogo(umkm.logo_url || null);
      setBanner(umkm.banner_url || null);
      
      const productsResult = await getProductsByUmkmId(umkm.id!);
      if (productsResult.success && productsResult.data) {
        setProducts(productsResult.data);
      }
    }
    
    setIsLoading(false);
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>, 
    setterUrl: (img: string | null) => void,
    setterFile: (file: File | null) => void
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        error('File Terlalu Besar', 'Ukuran file maksimal 5MB');
        return;
      }
      setterFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setterUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProduct = async () => {
    if (!productName || !productPrice) {
      error('Data Produk Tidak Lengkap', 'Nama dan harga produk wajib diisi');
      return;
    }

    if (!user) return;

    const productData = {
      name: productName,
      price: parseFloat(productPrice),
      stock: parseInt(productStock) || 0,
      description: productDescription,
      image_url: productImage || undefined,
      is_available: true,
    };

    if (editingProduct && editingProduct.id) {
      const result = await updateProductWithImages(
        editingProduct.id,
        user.id,
        productData,
        productImageFile ? [productImageFile] : undefined,
        true
      );
      
      if (result.success) {
        success('Produk Diupdate', `${productName} berhasil diupdate`);
        if (umkmId) {
          const productsResult = await getProductsByUmkmId(umkmId);
          if (productsResult.success) {
            setProducts(productsResult.data || []);
          }
        }
      }
    } else if (umkmId) {
      const result = await createProductWithImages(
        umkmId,
        user.id,
        productData as any,
        productImageFile ? [productImageFile] : undefined
      );
      
      if (result.success) {
        success('Produk Ditambahkan', `${productName} berhasil ditambahkan`);
        const productsResult = await getProductsByUmkmId(umkmId);
        if (productsResult.success) {
          setProducts(productsResult.data || []);
        }
      }
    } else {
      const tempProduct: Product = {
        id: Date.now().toString(),
        name: productName,
        price: parseFloat(productPrice),
        stock: parseInt(productStock) || 0,
        description: productDescription,
        image_url: productImage,
        is_available: true,
      };
      setProducts([...products, tempProduct]);
      success('Produk Ditambahkan', 'Produk akan disimpan setelah microsite dibuat');
    }

    setShowProductModal(false);
    resetProductForm();
  };

  const resetProductForm = () => {
    setProductName('');
    setProductPrice('');
    setProductStock('');
    setProductDescription('');
    setProductCategory('');
    setProductImage(null);
    setProductImageFile(null);
    setEditingProduct(null);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductName(product.name);
    setProductPrice(product.price.toString());
    setProductStock(product.stock.toString());
    setProductDescription(product.description || '');
    setProductCategory(product.category || '');
    setProductImage(product.image_url || null);
    setShowProductModal(true);
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!confirm('Hapus produk ini?')) return;

    if (product.id && product.id.length > 20) {
      const result = await deleteProductWithImages(product.id);
      if (result.success) {
        success('Produk Dihapus', 'Produk berhasil dihapus');
        if (umkmId) {
          const productsResult = await getProductsByUmkmId(umkmId);
          if (productsResult.success) {
            setProducts(productsResult.data || []);
          }
        }
      }
    } else {
      setProducts(products.filter(p => p.id !== product.id));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      error('Error', 'User tidak ditemukan, silakan login ulang');
      router.push('/login');
      return;
    }
    
    if (!businessName || !phone) {
      error('Data Tidak Lengkap', 'Nama bisnis dan nomor telepon wajib diisi');
      return;
    }

    setIsLoading(true);

    try {
      let logoUrl: string | null = logo;
      let bannerUrl: string | null = banner;

      if (logoFile) {
        const result = await uploadImage(logoFile, user.id, 'logos');
        if (result.url) logoUrl = result.url;
      }

      if (bannerFile) {
        const result = await uploadImage(bannerFile, user.id, 'banners');
        if (result.url) bannerUrl = result.url;
      }

      const micrositeData: any = {
        business_name: businessName,
        description,
        owner_name: ownerName,
        phone,
        whatsapp: whatsapp || phone,
        address,
        city,
        instagram,
        email,
        logo_url: logoUrl || undefined,
        banner_url: bannerUrl || undefined,
      };

      let result;
      let savedUmkmId = umkmId;

      if (isEditMode && umkmId) {
        result = await updateUmkmProfile(umkmId, micrositeData);
      } else {
        result = await createUmkmProfile(micrositeData);
        if (result.success && result.data) {
          savedUmkmId = result.data.id!;
          setUmkmId(savedUmkmId);
        }
      }

      if (result.success) {
        if (!isEditMode && products.length > 0 && savedUmkmId) {
          for (const product of products) {
            await createProductWithImages(
              savedUmkmId,
              user.id,
              {
                name: product.name,
                price: product.price,
                stock: product.stock,
                description: product.description,
                is_available: true,
              },
              undefined
            );
          }
        }

        success(
          isEditMode ? 'Microsite Diupdate!' : 'Microsite Berhasil Dibuat!',
          isEditMode ? 'Perubahan berhasil disimpan' : 'Microsite Anda sudah online'
        );
        router.push('/dashboard');
      } else {
        error('Gagal Menyimpan', result.error || 'Unknown error');
      }
    } catch (err) {
      console.error('Submit error:', err);
      error('Error', 'Terjadi kesalahan');
    }

    setIsLoading(false);
  };

  if (loading || (isEditMode && isLoading)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat data...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">
              {isEditMode ? 'Edit Microsite' : 'Buat Microsite'}
            </h1>
            <button
              onClick={() => router.push('/dashboard')}
              className="text-gray-600 hover:text-gray-900"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          <motion.section
            className="bg-white rounded-2xl shadow-sm p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <Store className="w-6 h-6 text-emerald-600" />
              <h2 className="text-xl font-bold text-gray-900">Informasi Bisnis</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Bisnis <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  placeholder="Toko Kue Mama"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Deskripsi Bisnis</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ceritakan tentang bisnis Anda..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nama Pemilik</label>
                <input
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                  placeholder="Ibu Siti"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Logo Bisnis</label>
                <div className="flex items-center gap-4">
                  {logo && <img src={logo} alt="Logo" className="w-20 h-20 rounded-xl object-cover" />}
                  <label className="flex-1 cursor-pointer">
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:border-emerald-500 transition">
                      <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Klik untuk upload logo</p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, setLogo, setLogoFile)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Banner/Cover</label>
                <label className="cursor-pointer block">
                  {banner ? (
                    <img src={banner} alt="Banner" className="w-full h-40 rounded-xl object-cover" />
                  ) : (
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-emerald-500 transition">
                      <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Klik untuk upload banner</p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, setBanner, setBannerFile)}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </motion.section>

          <motion.section className="bg-white rounded-2xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-6">
              <Phone className="w-6 h-6 text-emerald-600" />
              <h2 className="text-xl font-bold text-gray-900">Kontak</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nomor Telepon <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                  placeholder="08123456789"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">WhatsApp</label>
                <input
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                  placeholder="08123456789"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                  placeholder="email@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Instagram</label>
                <input
                  type="text"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                  placeholder="username"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Alamat</label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                  placeholder="Jl. Raya No. 123"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Kota</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                  placeholder="Jakarta"
                />
              </div>
            </div>
          </motion.section>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => router.push('/dashboard')}
              className="flex-1 bg-gray-100 text-gray-700 px-6 py-4 rounded-xl font-semibold hover:bg-gray-200"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-emerald-600 text-white px-6 py-4 rounded-xl font-semibold hover:bg-emerald-700 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Save className="w-5 h-5" />
              {isLoading ? 'Menyimpan...' : (isEditMode ? 'Update Microsite' : 'Simpan Microsite')}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}