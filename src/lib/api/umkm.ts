import { createClient } from '@/lib/supabase/client';

export interface UmkmProfile {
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

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

function generateSlug(businessName: string): string {
  return businessName
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

// UPDATED: Tambahin parameter excludeId yang optional
async function generateUniqueSlug(businessName: string, excludeId?: string): Promise<string> {
  const supabase = createClient();
  let slug = generateSlug(businessName);
  let counter = 1;

  while (true) {
    let query = supabase
      .from('umkm_profiles')
      .select('id')
      .eq('slug', slug);

    // Exclude current UMKM saat update
    if (excludeId) {
      query = query.neq('id', excludeId);
    }

    const { data } = await query;

    if (!data || data.length === 0) break;

    slug = `${generateSlug(businessName)}-${counter}`;
    counter++;
  }

  return slug;
}

export async function createUmkmProfile(
  data: Omit<UmkmProfile, 'id' | 'slug' | 'user_id'>
): Promise<ApiResponse<UmkmProfile>> {
  try {
    const supabase = createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return { success: false, error: 'User tidak terautentikasi' };
    }

    // FIXED: Panggil tanpa parameter kedua (undefined otomatis)
    const slug = await generateUniqueSlug(data.business_name);

    const { data: umkm, error } = await supabase
      .from('umkm_profiles')
      .insert({
        ...data,
        user_id: user.id,
        slug,
        is_active: true,
      })
      .select()
      .single();

    if (error) {
      console.error('Create UMKM error:', error);
      
      if (error.code === '23505') {
        return { success: false, error: 'Anda sudah memiliki profil UMKM' };
      }
      
      return { success: false, error: error.message };
    }

    return { success: true, data: umkm };
  } catch (error) {
    console.error('Create UMKM exception:', error);
    return { success: false, error: 'Gagal membuat profil UMKM' };
  }
}

export async function getUmkmByUserId(userId: string): Promise<ApiResponse<UmkmProfile>> {
  try {
    const supabase = createClient();
    
    console.log('Getting UMKM for userId:', userId);
    
    const { data, error } = await supabase
      .from('umkm_profiles')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1);

    console.log('Query result:', { data, error });

    if (error) {
      return { success: false, error: error.message };
    }

    if (!data || data.length === 0) {
      return { success: false, error: 'Profil UMKM belum dibuat' };
    }

    return { success: true, data: data[0] };
  } catch (error) {
    console.error('Get UMKM exception:', error);
    return { success: false, error: 'Gagal mengambil data UMKM' };
  }
}

export async function getUmkmBySlug(slug: string): Promise<ApiResponse<UmkmProfile>> {
  try {
    const supabase = createClient();
    
    const { data, error } = await supabase
      .from('umkm_profiles')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return { success: false, error: 'UMKM tidak ditemukan' };
      }
      console.error('Get UMKM by slug error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (error) {
    console.error('Get UMKM by slug exception:', error);
    return { success: false, error: 'Gagal mengambil data UMKM' };
  }
}

export async function updateUmkmProfile(
  id: string,
  data: Partial<UmkmProfile>
): Promise<ApiResponse<UmkmProfile>> {
  try {
    const supabase = createClient();
    
    const updateData = { ...data };
    delete updateData.id;
    delete updateData.user_id;
    
    // Jika business_name berubah, generate slug baru dengan excludeId
    if (data.business_name) {
      const newSlug = await generateUniqueSlug(data.business_name, id);
      updateData.slug = newSlug;
    }

    const { data: umkm, error } = await supabase
      .from('umkm_profiles')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Update UMKM error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data: umkm };
  } catch (error) {
    console.error('Update UMKM exception:', error);
    return { success: false, error: 'Gagal mengupdate profil UMKM' };
  }
}

export async function deleteUmkmProfile(id: string): Promise<ApiResponse> {
  try {
    const supabase = createClient();

    // Delete semua produk dulu
    const { error: productsError } = await supabase
      .from('products')
      .delete()
      .eq('umkm_id', id);

    if (productsError) {
      console.error('Delete products error:', productsError);
    }

    // Delete UMKM
    const { error } = await supabase
      .from('umkm_profiles')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Delete UMKM error:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    console.error('Delete UMKM exception:', error);
    return { success: false, error: 'Gagal menghapus UMKM' };
  }
}