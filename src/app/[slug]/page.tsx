'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { getUmkmBySlug } from '@/lib/api/umkm'; // GANTI INI
import { getAvailableProductsBySlug } from '@/lib/api/products'; // GANTI INI
import { 
  Camera, 
  MessageCircle, 
  Instagram, 
  Mail, 
  MapPin, 
  Share2,
  Eye,
  ShoppingBag,
  X,
  Store
} from 'lucide-react';

// Update interface sesuai yang kita punya
interface Product {
  id?: string;
  umkm_id: string;
  category_id?: string;
  name: string;
  description?: string;
  price: number;
  discount_price?: number;
  stock: number;
  image_url?: string;
  images?: string[];
  is_available: boolean;
  views?: number;
  created_at?: string;
  updated_at?: string;
}

interface MicrositeData {
  id?: string;
  user_id: string;
  business_name: string;
  slug: string;
  description?: string;
  owner_name?: string;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  province?: string;
  logo_url?: string;
  banner_url?: string;
  whatsapp?: string;
  instagram?: string;
  facebook?: string;
  is_active?: boolean;
}

export default function PublicMicrositePage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  
  const [microsite, setMicrosite] = useState<MicrositeData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [shareSuccess, setShareSuccess] = useState(false);

  useEffect(() => {
    loadMicrosite();
  }, [slug]);

  const loadMicrosite = async () => {
    setLoading(true);
    
    // Get UMKM data
    const umkmResult = await getUmkmBySlug(slug);
    
    if (umkmResult.success && umkmResult.data) {
      setMicrosite(umkmResult.data);
      
      // Get products
      const productsResult = await getAvailableProductsBySlug(slug);
      if (productsResult.success && productsResult.data) {
        setProducts(productsResult.data);
      }
    }
    
    setLoading(false);
  };

  // Increment view counter (simple client-side tracking)
  const handleViewProduct = (product: Product) => {
    setSelectedProduct(product);
    // TODO: Bisa tambahin API call untuk increment views kalau mau
  };

  // WhatsApp Order
  const handleWhatsAppOrder = (product?: Product) => {
    if (!microsite) return;
    
    let message = `Halo, saya tertarik dengan produk dari ${microsite.business_name}`;
    
    if (product) {
      message += `\n\nProduk: ${product.name}\nHarga: Rp ${product.price.toLocaleString()}`;
    }
    
    const phone = microsite.whatsapp || microsite.phone;
    const whatsappUrl = `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  // Share Link
  const handleShare = async () => {
    const url = window.location.href;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: microsite?.business_name,
          text: microsite?.description,
          url: url
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      navigator.clipboard.writeText(url);
      setShareSuccess(true);
      setTimeout(() => setShareSuccess(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat...</p>
        </div>
      </div>
    );
  }

  if (!microsite) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <Camera className="w-20 h-20 text-gray-300 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Microsite Tidak Ditemukan</h1>
          <p className="text-gray-600 mb-6">Microsite yang Anda cari tidak tersedia</p>
          <button
            onClick={() => router.push('/')}
            className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-emerald-700 transition"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section with Banner */}
      <section className="relative">
        <div className="w-full h-64 bg-gradient-to-r from-emerald-500 to-teal-600 relative overflow-hidden">
          {microsite.banner_url ? (
            <img 
              src={microsite.banner_url} 
              alt={microsite.business_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <Camera className="w-20 h-20 text-white/30" />
            </div>
          )}
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="relative -mt-20 bg-white rounded-3xl shadow-xl p-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
              <div className="flex-shrink-0">
                {microsite.logo_url ? (
                  <img 
                    src={microsite.logo_url} 
                    alt={microsite.business_name}
                    className="w-24 h-24 rounded-2xl object-cover shadow-lg"
                  />
                ) : (
                  <div className="w-24 h-24 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <Store className="w-12 h-12 text-white" />
                  </div>
                )}
              </div>

              <div className="flex-1">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                  {microsite.business_name}
                </h1>
                <p className="text-gray-600 mb-4 leading-relaxed">
                  {microsite.description}
                </p>
                <div className="flex flex-wrap gap-3">
                  <motion.button
                    onClick={() => handleWhatsAppOrder()}
                    className="flex items-center gap-2 bg-green-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-600 transition shadow-lg"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <MessageCircle className="w-5 h-5" />
                    Hubungi WhatsApp
                  </motion.button>
                  <motion.button
                    onClick={handleShare}
                    className="flex items-center gap-2 bg-gray-100 text-gray-700 px-6 py-3 rounded-xl font-semibold hover:bg-gray-200 transition"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Share2 className="w-5 h-5" />
                    {shareSuccess ? 'Link Disalin!' : 'Bagikan'}
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Products Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="flex items-center gap-3 mb-8">
            <ShoppingBag className="w-6 h-6 text-emerald-600" />
            <h2 className="text-2xl font-bold text-gray-900">Produk Kami</h2>
          </div>

          {products.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl">
              <Camera className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Belum ada produk tersedia</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product, index) => (
                <motion.div
                  key={product.id}
                  className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all overflow-hidden group cursor-pointer"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 + index * 0.1 }}
                  whileHover={{ y: -5 }}
                  onClick={() => handleViewProduct(product)}
                >
                  <div className="aspect-square bg-gray-100 relative overflow-hidden">
                    {product.image_url ? (
                      <img 
                        src={product.image_url} 
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Camera className="w-16 h-16 text-gray-300" />
                      </div>
                    )}

                    {product.views !== undefined && (
                      <div className="absolute top-3 right-3">
                        <span className="bg-black/60 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-medium text-white flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {product.views}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <h3 className="font-bold text-gray-900 text-lg mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {product.description}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-bold text-emerald-600">
                          Rp {product.price.toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">Stok: {product.stock}</p>
                      </div>
                      
                      <motion.button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleWhatsAppOrder(product);
                        }}
                        className="bg-emerald-600 text-white p-3 rounded-xl hover:bg-emerald-700 transition"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <MessageCircle className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </section>

      {/* Contact Section */}
      <section className="bg-white border-t border-gray-200 py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Hubungi Kami</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <a
                href={`https://wa.me/${(microsite.whatsapp || microsite.phone).replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 bg-green-50 rounded-xl hover:bg-green-100 transition group"
              >
                <MessageCircle className="w-8 h-8 text-green-600" />
                <div>
                  <p className="text-sm text-gray-600">WhatsApp</p>
                  <p className="font-semibold text-gray-900 group-hover:text-green-600 transition text-sm">
                    {microsite.whatsapp || microsite.phone}
                  </p>
                </div>
              </a>

              {microsite.instagram && (
                <a
                  href={`https://instagram.com/${microsite.instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-4 bg-pink-50 rounded-xl hover:bg-pink-100 transition group"
                >
                  <Instagram className="w-8 h-8 text-pink-600" />
                  <div>
                    <p className="text-sm text-gray-600">Instagram</p>
                    <p className="font-semibold text-gray-900 group-hover:text-pink-600 transition text-sm">
                      @{microsite.instagram.replace('@', '')}
                    </p>
                  </div>
                </a>
              )}

              {microsite.email && (
                <a
                  href={`mailto:${microsite.email}`}
                  className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl hover:bg-blue-100 transition group"
                >
                  <Mail className="w-8 h-8 text-blue-600" />
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-semibold text-gray-900 group-hover:text-blue-600 transition truncate text-sm">
                      {microsite.email}
                    </p>
                  </div>
                </a>
              )}

              {microsite.address && (
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                  <MapPin className="w-8 h-8 text-gray-600" />
                  <div>
                    <p className="text-sm text-gray-600">Alamat</p>
                    <p className="font-semibold text-gray-900 text-sm line-clamp-2">
                      {microsite.address}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400">
            © 2025 {microsite.business_name}. Powered by Microsite Builder
          </p>
        </div>
      </footer>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProduct(null)}
          >
            <motion.div
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              {selectedProduct.image_url && (
                <img 
                  src={selectedProduct.image_url} 
                  alt={selectedProduct.name}
                  className="w-full h-64 object-cover"
                />
              )}
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {selectedProduct.name}
                  </h3>
                  <button
                    onClick={() => setSelectedProduct(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <p className="text-gray-600 mb-6 leading-relaxed">
                  {selectedProduct.description}
                </p>

                <div className="flex items-center justify-between mb-6 p-4 bg-gray-50 rounded-xl">
                  <div>
                    <p className="text-3xl font-bold text-emerald-600">
                      Rp {selectedProduct.price.toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-500">Stok tersedia: {selectedProduct.stock}</p>
                  </div>
                  {selectedProduct.views !== undefined && (
                    <div className="text-right">
                      <p className="text-sm text-gray-500 flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        {selectedProduct.views} views
                      </p>
                    </div>
                  )}
                </div>

                <motion.button
                  onClick={() => handleWhatsAppOrder(selectedProduct)}
                  className="w-full bg-green-500 text-white py-4 rounded-xl font-bold hover:bg-green-600 transition flex items-center justify-center gap-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <MessageCircle className="w-5 h-5" />
                  Pesan via WhatsApp
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}