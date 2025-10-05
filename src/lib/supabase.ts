import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types (bisa di-generate otomatis nanti)
export type UmkmProfile = {
  id: string
  user_id: string
  business_name: string
  slug: string
  description?: string
  owner_name?: string
  phone?: string
  email?: string
  address?: string
  city?: string
  province?: string
  logo_url?: string
  banner_url?: string
  whatsapp?: string
  instagram?: string
  facebook?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export type Product = {
  id: string
  umkm_id: string
  category_id?: string
  name: string
  description?: string
  price: number
  discount_price?: number
  stock: number
  image_url?: string
  images?: string[]
  is_available: boolean
  views: number
  created_at: string
  updated_at: string
}

export type Category = {
  id: string
  umkm_id: string
  name: string
  description?: string
  icon?: string
  created_at: string
}