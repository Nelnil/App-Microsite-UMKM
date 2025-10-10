'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function TestAuth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [result, setResult] = useState<any>(null);

  const handleLogin = async () => {
    const supabase = createClient();
    
    console.log('Attempting login...');
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    console.log('Login result:', { data, error });
    setResult({ data, error });

    if (data.session) {
      alert('Login berhasil!');
    } else {
      alert('Login gagal: ' + (error?.message || 'Unknown error'));
    }
  };

  const checkSession = async () => {
    const supabase = createClient();
    const { data } = await supabase.auth.getSession();
    console.log('Current session:', data);
    setResult(data);
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Test Auth</h1>
      
      <div className="max-w-md space-y-4">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-2 border rounded"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-2 border rounded"
        />
        
        <div className="flex gap-2">
          <button
            onClick={handleLogin}
            className="bg-blue-500 text-white px-4 py-2 rounded"
          >
            Login
          </button>
          <button
            onClick={checkSession}
            className="bg-gray-500 text-white px-4 py-2 rounded"
          >
            Check Session
          </button>
        </div>

        {result && (
          <pre className="bg-gray-100 p-4 rounded text-xs overflow-auto">
            {JSON.stringify(result, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
}