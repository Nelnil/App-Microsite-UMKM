'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function TestSupabase() {
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function testConnection() {
      try {
        const { data, error } = await supabase
          .from('umkm_profiles')
          .select('count')
          .limit(1)
        
        if (error) throw error
        setConnected(true)
      } catch (err: any) {
        setError(err.message)
      }
    }
    
    testConnection()
  }, [])

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Supabase Connection Test</h1>
      {connected && (
        <p className="text-green-600 font-semibold">✅ Connected to Supabase!</p>
      )}
      {error && (
        <p className="text-red-600">❌ Error: {error}</p>
      )}
    </div>
  )
}