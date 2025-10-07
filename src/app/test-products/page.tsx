'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { getUmkmByUserId } from '@/lib/api/umkm';
import {
  createProductWithImages,
  getProductsByUmkmId,
  deleteProductWithImages,
} from '@/lib/api/products';
import { useRouter } from 'next/navigation';

export default function TestProductsPage() {
  const [user, setUser] = useState<any>(null);
  const [umkmId, setUmkmId] = useState<string>('');
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();

    if (session?.user) {
      setUser(session.user);
      const result = await getUmkmByUserId(session.user.id);
      if (result.success && result.data) {
        setUmkmId(result.data.id!);
        loadProducts(result.data.id!);
      }
    }
  };

  const handleLogin = async () => {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      alert('Login gagal: ' + error.message);
    } else {
      setUser(data.user);
      checkUser();
    }
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
    setUmkmId('');
    setProducts([]);
  };

  const loadProducts = async (umkmId: string) => {
    const result = await getProductsByUmkmId(umkmId);
    if (result.success) {
      setProducts(result.data || []);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedFiles(Array.from(e.target.files));
    }
  };

  const handleCreate = async () => {
    if (!umkmId || !user) {
      alert('Silakan login terlebih dahulu!');
      return;
    }

    setLoading(true);

    const result = await createProductWithImages(
      umkmId,
      user.id,
      {
        name: 'Nasi Goreng Spesial',
        description: 'Nasi goreng dengan telur, ayam, dan sayuran',
        price: 25000,
        stock: 50,
        is_available: true,
      },
      selectedFiles.length > 0 ? selectedFiles : undefined
    );

    if (result.success) {
      alert('Produk berhasil ditambahkan dengan gambar!');
      setSelectedFiles([]);
      loadProducts(umkmId);
    } else {
      alert('Gagal: ' + result.error);
    }

    setLoading(false);
  };

  const handleDelete = async (productId: string) => {
    if (!confirm('Yakin mau hapus produk ini beserta gambarnya?')) return;

    const result = await deleteProductWithImages(productId);

    if (result.success) {
      alert('Produk dan gambar berhasil dihapus!');
      loadProducts(umkmId);
    } else {
      alert('Gagal: ' + result.error);
    }
  };

  if (!user) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-4">Test Products with Images</h1>
        <div className="mb-4 p-4 bg-yellow-100 rounded max-w-md">
          <h3 className="font-bold mb-2">Login Required</h3>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2 border rounded mb-2"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2 border rounded mb-2"
          />
          <button 
            onClick={handleLogin}
            className="bg-blue-500 text-white px-4 py-2 rounded w-full"
          >
            Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Test Products with Images</h1>

      <div className="mb-4 p-4 bg-green-100 rounded">
        <p><strong>User:</strong> {user.email}</p>
        <p><strong>UMKM ID:</strong> {umkmId || 'Belum ada UMKM'}</p>
        <button 
          onClick={handleLogout}
          className="mt-2 bg-red-500 text-white px-3 py-1 rounded text-sm"
        >
          Logout
        </button>
      </div>

      {!umkmId && (
        <div className="mb-4 p-4 bg-yellow-100 rounded">
          <p>Anda belum memiliki UMKM. Silakan buat UMKM dulu di <a href="/test-umkm" className="text-blue-600 underline">/test-umkm</a></p>
        </div>
      )}

      <div className="mb-4 p-4 border rounded">
        <h3 className="font-bold mb-2">Upload Gambar Produk</h3>
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileChange}
          className="mb-2"
        />
        {selectedFiles.length > 0 && (
          <p className="text-sm text-gray-600 mb-2">
            {selectedFiles.length} file dipilih
          </p>
        )}
        <button
          onClick={handleCreate}
          disabled={loading || !umkmId}
          className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Uploading...' : 'Tambah Produk + Gambar'}
        </button>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold">Produk ({products.length})</h2>

        {products.map((product) => (
          <div key={product.id} className="p-4 border rounded">
            {product.images && product.images.length > 0 && (
              <div className="flex gap-2 mb-2 overflow-x-auto">
                {product.images.map((img: string, idx: number) => (
                  <img
                    key={idx}
                    src={img}
                    alt={product.name}
                    className="h-20 w-20 object-cover rounded"
                  />
                ))}
              </div>
            )}
            
            <h3 className="font-bold">{product.name}</h3>
            <p className="text-gray-600">{product.description}</p>
            <p className="text-green-600 font-bold">
              Rp {product.price.toLocaleString('id-ID')}
            </p>

            <div className="mt-2">
              <button
                onClick={() => handleDelete(product.id)}
                className="bg-red-500 text-white px-3 py-1 rounded text-sm"
              >
                Hapus
              </button>
            </div>
          </div>
        ))}

        {products.length === 0 && umkmId && (
          <p className="text-gray-500">Belum ada produk</p>
        )}
      </div>
    </div>
  );
}