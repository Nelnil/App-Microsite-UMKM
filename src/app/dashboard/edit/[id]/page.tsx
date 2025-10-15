// ========================================
'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { getMicrositeById, updateMicrosite } from '@/lib/microsite';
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
  ArrowLeft
} from 'lucide-react';

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  description: string;
  category: string;
  image_url: string | null;
}

export default function EditMicrositePage() {
  const router = useRouter();
  const params = useParams();
  const micrositeId = params.id as string;
  const { user, loading: authLoading } = useAuth();
  const { success, error: showError } = useToast();
  
  // Loading states
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Form State
  const [businessName, setBusinessName] = useState('');
  const [description, setDescription] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [instagram, setInstagram] = useState('');
  const [email, setEmail] = useState('');
  const [logo, setLogo] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  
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

  // Redirect protection
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  // Load microsite data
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

    // Populate form
    setBusinessName(data.business_name || '');
    setDescription(data.description || '');
    setOwnerName(data.owner_name || '');
    setPhone(data.phone || '');
    setAddress(data.address || '');
    setInstagram(data.instagram || '');
    setEmail(data.email || '');
    setLogo(data.logo_url);
    setBanner(data.banner_url);
    
    // Map products to correct format
    const mappedProducts = data.products.map((p: any) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      stock: p.stock,
      description: p.description || '',
      category: '', // TODO: add category support
      image_url: p.image_url
    }));
    setProducts(mappedProducts);
    
    setLoading(false);
  };

  // Handle Image Upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: (img: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showError('File Terlalu Besar', 'Ukuran file maksimal 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setter(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Add/Edit Product
  const handleSaveProduct = () => {
    if (!productName || !productPrice) {
      showError('Data Tidak Lengkap', 'Nama dan harga produk wajib diisi');
      return;
    }

    const productData: Product = {
      id: editingProduct?.id || Date.now().toString(),
      name: productName,
      price: parseFloat(productPrice),
      stock: parseInt(productStock) || 0,
      description: productDescription,
      category: productCategory,
      image_url: productImage,
    };

    if (editingProduct) {
      setProducts(products.map(p => p.id === editingProduct.id ? productData : p));
      success('Produk Diperbarui', `${productName} berhasil diperbarui`);
    } else {
      setProducts([...products, productData]);
      success('Produk Ditambahkan', `${productName} berhasil ditambahkan`);
    }

    resetProductForm();
    setShowProductModal(false);
  };

  // Reset Product Form
  const resetProductForm = () => {
    setProductName('');
    setProductPrice('');
    setProductStock('');
    setProductDescription('');
    setProductCategory('');
    setProductImage(null);
    setEditingProduct(null);
  };

  // Edit Product
  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductName(product.name);
    setProductPrice(product.price.toString());
    setProductStock(product.stock.toString());
    setProductDescription(product.description);
    setProductCategory(product.category);
    setProductImage(product.image_url);
    setShowProductModal(true);
  };

  // Delete Product
  const handleDeleteProduct = (id: string) => {
    if (confirm('Hapus produk ini?')) {
      const deletedProduct = products.find(p => p.id === id);
      setProducts(products.filter(p => p.id !== id));
      success('Produk Dihapus', `${deletedProduct?.name} telah dihapus`);
    }
  };

  // Submit Form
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
      slug: '', // Slug tidak diubah
      description,
      owner_name: ownerName,
      phone,
      address,
      instagram,
      email,
      logo_url: logo,
      banner_url: banner,
    };

    const result = await updateMicrosite(micrositeId, micrositeData, user.id, products);

    setSubmitting(false);

    if (result.success) {
      success('Microsite Diperbarui!', 'Perubahan berhasil disimpan');
      router.push('/dashboard');
    } else {
      showError('Gagal Memperbarui', result.error || 'Terjadi kesalahan');
    }
  };

  // Loading state
  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/dashboard')}
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <h1 className="text-2xl font-bold text-gray-900">Edit Microsite</h1>
            </div>
            <button
              onClick={() => router.push('/dashboard')}
              className="text-gray-600 hover:text-gray-900"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Form - SAMA SEPERTI CREATE PAGE, tapi button jadi "Update" */}
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          
          {/* Informasi Bisnis - COPY FROM CREATE PAGE */}
          <motion.section
            className="bg-white rounded-2xl shadow-sm p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <Store className="w-6 h-6 text-emerald-600" />
              <h2 className="text-xl font-bold text-gray-900">Informasi Bisnis</h2>
            </div>

            {/* SAMA SEPERTI CREATE - Copy semua input fields */}
            {/* ... Business Name, Description, Owner Name, Logo, Banner ... */}
          </motion.section>

          {/* Produk Section - SAMA SEPERTI CREATE */}
          {/* ... */}

          {/* Kontak & Media Sosial - SAMA SEPERTI CREATE */}
          {/* ... */}

          {/* Submit Button - UBAH TEXT JADI "UPDATE" */}
          <motion.div
            className="flex gap-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <button
              type="button"
              onClick={() => router.push('/dashboard')}
              className="flex-1 bg-gray-100 text-gray-700 px-6 py-4 rounded-xl font-semibold hover:bg-gray-200 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-6 py-4 rounded-xl font-semibold hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Update Microsite
                </>
              )}
            </button>
          </motion.div>
        </div>
      </form>

      {/* Product Modal - SAMA SEPERTI CREATE */}
      {/* ... */}
    </div>
  );
}