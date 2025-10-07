'use client';

import { useState, useEffect } from 'react';
import { createUmkmProfile, getUmkmByUserId } from '@/lib/api/umkm';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function TestUmkmPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    console.log('Session:', session);
    
    if (session?.user) {
      setUser(session.user);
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
      alert('Login berhasil!');
    }
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
  };

  const handleCreate = async () => {
    if (!user) {
      alert('User belum login!');
      return;
    }
    
    setLoading(true);
    
    const result = await createUmkmProfile({
      business_name: 'Warung Makan Sederhana',
      phone: '081234567890',
      description: 'Menyediakan makanan rumahan yang enak dan murah',
      address: 'Jl. Raya No. 123',
      city: 'Jakarta',
      whatsapp: '081234567890',
    });
    
    console.log('Create Result:', result);
    setResult(result);
    
    if (result.success) {
      alert('Berhasil membuat UMKM!\nSlug: ' + result.data?.slug);
    } else {
      alert('Gagal: ' + result.error);
    }
    
    setLoading(false);
  };

  const handleGet = async () => {
    if (!user) {
      alert('User belum login!');
      return;
    }
    
    setLoading(true);
    
    const result = await getUmkmByUserId(user.id);
    console.log('Get Result:', result);
    setResult(result);
    
    if (result.success && result.data) {
      alert('Data UMKM ditemukan!');
    } else {
      alert('Error: ' + (result.error || 'Data tidak ditemukan'));
    }
    
    setLoading(false);
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Test UMKM Actions</h1>
      
      {!user ? (
        <div className="mb-4 p-4 bg-yellow-100 rounded">
          <h3 className="font-bold mb-2">Login</h3>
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
            className="bg-blue-500 text-white px-4 py-2 rounded"
          >
            Login
          </button>
        </div>
      ) : (
        <div className="mb-4 p-4 bg-green-100 rounded">
          <p><strong>User ID:</strong> {user.id}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <button 
            onClick={handleLogout}
            className="mt-2 bg-red-500 text-white px-3 py-1 rounded text-sm"
          >
            Logout
          </button>
        </div>
      )}
      
      <div className="space-x-4 mb-4">
        <button 
          onClick={handleCreate}
          disabled={loading || !user}
          className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Create UMKM'}
        </button>
        <button 
          onClick={handleGet}
          disabled={loading || !user}
          className="bg-green-500 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Get UMKM'}
        </button>
      </div>

      {result && (
        <div className="mt-4 p-4 bg-gray-100 rounded">
          <h3 className="font-bold mb-2">Result:</h3>
          <pre className="text-sm overflow-auto">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}