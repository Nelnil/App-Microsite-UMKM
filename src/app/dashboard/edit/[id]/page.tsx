'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { getMicrositeById, updateMicrosite } from '@/lib/microsite';
import { 
  getProductsByUmkmId, 
  createProductWithImages, 
  updateProductWithImages, 
  deleteProductWithImages 
} from '@/lib/api/products';
import { useAuth } from '@/components/AuthProvider';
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
  Image as ImageIcon,
  ArrowLeft,
  Package
} from 'lucide-react';

interface Product {
  id?: string;
  umkm_id?: string;
  name: string;
  price: number;
  stock: number;
  description?: string;
  category?: string;
  image_url?: string | null;
  images?: string[];
  is_available?: boolean;
}

export default function EditMicrositePage() {
  const router = useRouter();
  const params = useParams();
  const micrositeId = params.id as string;
  const { user, loading: authLoading } = useAuth();
  const { success, error: showError } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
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

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && micrositeId) {
      loadMicrositeData();
    }
  }, [user, micrositeId]);

  const loadMicrositeData = async () => {
    if (!user) return;
    
    setLoading(true);
    const data = await getMicrositeById(micrositeId, user.id);
    
    if (!data) {
      showError('Microsite Tidak Ditemukan', 'Anda tidak memiliki akses ke microsite ini');
      router.push('/dashboard');
      return;
    }

    // Populate form fields
    setBusinessName(data.business_name || '');
    setDescription(data.description || '');
    setOwnerName(data.owner_name || '');
    setPhone(data.phone || '');
    setWhatsapp(data.whatsapp || data.phone || '');
    setAddress(data.address || '');
    setCity(data.city || '');
    setInstagram(data.instagram || '');
    setEmail(data.email || '');
    setLogo(data.logo_url);
    setBanner(data.banner_url);
    
    // Load products dari API
    const productsResult = await getProductsByUmkmId(micrositeId);
    if (productsResult.success && productsResult.data) {
      setProducts(productsResult.data);
    }
    
    setLoading(false);
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>, 
    setterUrl: (img: string | null) => void,
    setterFile: (file: File | null) => void
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showError('File Terlalu Besar', 'Ukuran file maksimal 5MB');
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
      showError('Data Tidak Lengkap', 'Nama dan harga produk wajib diisi');
      return;
    }

    if (!user) return;

    const productData = {
      name: productName,
      price: parseFloat(productPrice),
      stock: parseInt(productStock) || 0,
      description: productDescription,
      is_available: true,
    };

    setSubmitting(true);

    if (editingProduct && editingProduct.id) {
      // UPDATE existing product
      const result = await updateProductWithImages(
        editingProduct.id,
        user.id,
        productData,
        productImageFile ? [productImageFile] : undefined,
        true // keep existing images
      );
      
      if (result.success) {
        success('Produk Diperbarui', `${productName} berhasil diperbarui`);
        // Reload products
        const productsResult = await getProductsByUmkmId(micrositeId);
        if (productsResult.success && productsResult.data) {
          setProducts(productsResult.data);
        }
      } else {
        showError('Gagal Update', result.error || 'Terjadi kesalahan');
      }
    } else {
      // CREATE new product
      const result = await createProductWithImages(
        micrositeId,
        user.id,
        productData as any,
        productImageFile ? [productImageFile] : undefined
      );
      
      if (result.success) {
        success('Produk Ditambahkan', `${productName} berhasil ditambahkan`);
        // Reload products
        const productsResult = await getProductsByUmkmId(micrositeId);
        if (productsResult.success && productsResult.data) {
          setProducts(productsResult.data);
        }
      } else {
        showError('Gagal Tambah', result.error || 'Terjadi kesalahan');
      }
    }

    setSubmitting(false);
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

    if (product.id) {
      const result = await deleteProductWithImages(product.id);
      if (result.success) {
        success('Produk Dihapus', `${product.name} berhasil dihapus`);
        // Reload products
        const productsResult = await getProductsByUmkmId(micrositeId);
        if (productsResult.success && productsResult.data) {
          setProducts(productsResult.data);
        }
      } else {
        showError('Gagal Hapus', result.error || 'Terjadi kesalahan');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!businessName || !phone) {
      showError('Data Tidak Lengkap', 'Nama bisnis dan nomor telepon wajib diisi');
      return;
    }

    if (!user) {
      showError('Unauthorized', 'Anda harus login terlebih dahulu');
      router.push('/login');
      return;
    }

    setSubmitting(true);

    const micrositeData = {
      business_name: businessName,
      slug: '',
      description,
      owner_name: ownerName,
      phone,
      address,
      instagram,
      email,
      logo_url: logo,
      banner_url: banner,
    };

    // Update microsite (tanpa products, products dihandle terpisah)
    const result = await updateMicrosite(micrositeId, micrositeData, user.id, []);

    setSubmitting(false);

    if (result.success) {
      success('Microsite Diperbarui!', 'Perubahan berhasil disimpan');
      router.push('/dashboard');
    } else {
      showError('Gagal Memperbarui', result.error || 'Terjadi kesalahan');
    }
  };

  if (authLoading || loading) {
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
            <h1 className="text-2xl font-bold text-gray-900">Edit Microsite</h1>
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
          
          {/* SECTION 1: INFORMASI BISNIS */}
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

          {/* SECTION 2: PRODUK */}
          <motion.section
            className="bg-white rounded-2xl shadow-sm p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Package className="w-6 h-6 text-emerald-600" />
                <h2 className="text-xl font-bold text-gray-900">Produk</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowProductModal(true)}
                className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-700 transition text-sm"
              >
                <Plus className="w-4 h-4" />
                Tambah Produk
              </button>
            </div>

            {products.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Package className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p>Belum ada produk. Klik "Tambah Produk" untuk memulai.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {products.map((product) => (
                  <div key={product.id} className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition">
                    <div className="flex gap-4">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="w-20 h-20 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                          <ImageIcon className="w-8 h-8 text-gray-400" />
                        </div>
                      )}
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 line-clamp-1">{product.name}</h3>
                        <p className="text-sm text-emerald-600 font-medium">Rp {product.price.toLocaleString()}</p>
                        <p className="text-xs text-gray-500">Stok: {product.stock}</p>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditProduct(product)}
                          className="text-blue-600 hover:text-blue-700 p-1"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(product)}
                          className="text-red-600 hover:text-red-700 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.section>

          {/* SECTION 3: KONTAK */}
          <motion.section 
            className="bg-white rounded-2xl shadow-sm p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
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

          {/* SUBMIT BUTTONS */}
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
              disabled={submitting}
              className="flex-1 bg-emerald-600 text-white px-6 py-4 rounded-xl font-semibold hover:bg-emerald-700 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Save className="w-5 h-5" />
              {submitting ? 'Menyimpan...' : 'Update Microsite'}
            </button>
          </div>
        </div>
      </form>

      {/* PRODUCT MODAL */}
      <AnimatePresence>
        {showProductModal && (
          <motion.div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setShowProductModal(false);
              resetProductForm();
            }}
          >
            <motion.div
              className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">
                  {editingProduct ? 'Edit Produk' : 'Tambah Produk'}
                </h3>
                <button
                  onClick={() => {
                    setShowProductModal(false);
                    resetProductForm();
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nama Produk <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
                    placeholder="Kue Brownies"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Harga <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={productPrice}
                      onChange={(e) => setProductPrice(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
                      placeholder="50000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Stok</label>
                    <input
                      type="number"
                      value={productStock}
                      onChange={(e) => setProductStock(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
                      placeholder="10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Deskripsi</label>
                  <textarea
                    value={productDescription}
                    onChange={(e) => setProductDescription(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
                    placeholder="Deskripsi produk..."
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Foto Produk</label>
                  <label className="cursor-pointer block">
                    {productImage ? (
                      <img src={productImage} alt="Product" className="w-full h-40 rounded-xl object-cover" />
                    ) : (
                      <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-emerald-500 transition">
                        <Camera className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">Klik untuk upload foto</p>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, setProductImage, setProductImageFile)}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowProductModal(false);
                      resetProductForm();
                    }}
                    className="flex-1 bg-gray-100 text-gray-700 px-4 py-3 rounded-xl font-medium hover:bg-gray-200 transition"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveProduct}
                    disabled={submitting}
                    className="flex-1 bg-emerald-600 text-white px-4 py-3 rounded-xl font-medium hover:bg-emerald-700 transition disabled:opacity-50"
                  >
                    {submitting ? 'Menyimpan...' : (editingProduct ? 'Update' : 'Tambah')}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}