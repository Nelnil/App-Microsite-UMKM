import { supabase } from './supabase';

export interface Product {
  id?: string;
  microsite_id?: string;
  name: string;
  price: number;
  stock: number;
  description: string;
  category: string;
  image_url: string | null;
  views?: number;
}

export interface MicrositeData {
  id?: string;
  user_id?: string;
  business_name: string;
  slug: string;
  description: string;
  owner_name: string;
  phone: string;
  address: string;
  instagram: string;
  email: string;
  logo_url: string | null;
  banner_url: string | null;
  is_active?: boolean;
  created_at?: string;
  products?: Product[];
}

// Generate slug dari business name
export const generateSlug = (businessName: string): string => {
  return businessName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') + '-' + Date.now().toString().slice(-6);
};

// Upload image ke Supabase Storage
export const uploadImage = async (
  file: string, // base64 string
  folder: 'logos' | 'banners' | 'products',
  userId: string
): Promise<string | null> => {
  try {
    // Convert base64 to blob
    const base64Response = await fetch(file);
    const blob = await base64Response.blob();
    
    const fileName = `${userId}/${Date.now()}.jpg`;
    const filePath = `${folder}/${fileName}`;

    const { data, error } = await supabase.storage
      .from('umkm-images')
      .upload(filePath, blob, {
        contentType: 'image/jpeg',
        upsert: false
      });

    if (error) throw error;

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('umkm-images')
      .getPublicUrl(filePath);

    return urlData.publicUrl;
  } catch (error) {
    console.error('Upload error:', error);
    return null;
  }
};

// Create Microsite
export const createMicrosite = async (
  data: MicrositeData,
  userId: string,
  products: Product[]
): Promise<{ success: boolean; slug?: string; error?: string }> => {
  try {
    // 1. Upload images if exists
    let logoUrl = data.logo_url;
    let bannerUrl = data.banner_url;

    if (data.logo_url && data.logo_url.startsWith('data:')) {
      logoUrl = await uploadImage(data.logo_url, 'logos', userId);
    }

    if (data.banner_url && data.banner_url.startsWith('data:')) {
      bannerUrl = await uploadImage(data.banner_url, 'banners', userId);
    }

    // 2. Generate slug
    const slug = generateSlug(data.business_name);

    // 3. Insert microsite
    const { data: micrositeData, error: micrositeError } = await supabase
      .from('umkm_profiles')
      .insert({
        user_id: userId,
        business_name: data.business_name,
        slug: slug,
        description: data.description,
        owner_name: data.owner_name,
        phone: data.phone,
        whatsapp: data.phone,
        address: data.address,
        instagram: data.instagram,
        email: data.email,
        logo_url: logoUrl,
        banner_url: bannerUrl,
        is_active: true
      })
      .select()
      .single();

    if (micrositeError) throw micrositeError;

    // 4. Insert products
    if (products.length > 0) {
      const productsToInsert = await Promise.all(
        products.map(async (product) => {
          let productImageUrl = product.image_url;
          
          if (product.image_url && product.image_url.startsWith('data:')) {
            productImageUrl = await uploadImage(product.image_url, 'products', userId);
          }

          return {
            umkm_id: micrositeData.id,
            name: product.name,
            price: product.price,
            stock: product.stock,
            description: product.description,
            category_id: null, // TODO: implement categories
            image_url: productImageUrl,
            is_available: true,
            views: 0
          };
        })
      );

      const { error: productsError } = await supabase
        .from('products')
        .insert(productsToInsert);

      if (productsError) throw productsError;
    }

    return { success: true, slug };
  } catch (error: any) {
    console.error('Create microsite error:', error);
    return { success: false, error: error.message };
  }
};

// Get user's microsites
export const getUserMicrosites = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('umkm_profiles')
      .select(`
        *,
        products (count)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Get microsites error:', error);
    return [];
  }
};

export const getMicrositeById = async (id: string, userId: string) => {
  try {
    const { data: micrositeData, error: micrositeError } = await supabase
      .from('umkm_profiles')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId) // Security: only owner can access
      .single();

    if (micrositeError) throw micrositeError;

    // Get products
    const { data: productsData, error: productsError } = await supabase
      .from('products')
      .select('*')
      .eq('umkm_id', id)
      .order('created_at', { ascending: false });

    if (productsError) throw productsError;

    return {
      ...micrositeData,
      products: productsData || []
    };
  } catch (error) {
    console.error('Get microsite by ID error:', error);
    return null;
  }
};

// Get microsite by slug (for public view)
export const getMicrositeBySlug = async (slug: string) => {
  try {
    const { data: micrositeData, error: micrositeError } = await supabase
      .from('umkm_profiles')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .single();

    if (micrositeError) throw micrositeError;

    // Get products
    const { data: productsData, error: productsError } = await supabase
      .from('products')
      .select('*')
      .eq('umkm_id', micrositeData.id)
      .eq('is_available', true)
      .order('created_at', { ascending: false });

    if (productsError) throw productsError;

    return {
      ...micrositeData,
      products: productsData || []
    };
  } catch (error) {
    console.error('Get microsite by slug error:', error);
    return null;
  }
};

// Delete microsite
export const deleteMicrosite = async (id: string, userId: string) => {
  try {
    // Delete products first (foreign key constraint)
    await supabase
      .from('products')
      .delete()
      .eq('umkm_id', id);

    // Delete microsite
    const { error } = await supabase
      .from('umkm_profiles')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;
    return { success: true };
  } catch (error: any) {
    console.error('Delete microsite error:', error);
    return { success: false, error: error.message };
  }
};

// Increment product views
export const incrementProductViews = async (productId: string) => {
  try {
    const { error } = await supabase.rpc('increment_product_views', {
      product_id: productId
    });

    if (error) throw error;
  } catch (error) {
    console.error('Increment views error:', error);
  }
};

export const updateMicrosite = async (
  id: string,
  data: MicrositeData,
  userId: string,
  products: Product[]
): Promise<{ success: boolean; error?: string }> => {
  try {
    // 1. Upload new images if exists
    let logoUrl = data.logo_url;
    let bannerUrl = data.banner_url;

    if (data.logo_url && data.logo_url.startsWith('data:')) {
      logoUrl = await uploadImage(data.logo_url, 'logos', userId);
    }

    if (data.banner_url && data.banner_url.startsWith('data:')) {
      bannerUrl = await uploadImage(data.banner_url, 'banners', userId);
    }

    // 2. Update microsite
    const { error: micrositeError } = await supabase
      .from('umkm_profiles')
      .update({
        business_name: data.business_name,
        description: data.description,
        owner_name: data.owner_name,
        phone: data.phone,
        whatsapp: data.phone,
        address: data.address,
        instagram: data.instagram,
        email: data.email,
        logo_url: logoUrl,
        banner_url: bannerUrl,
      })
      .eq('id', id)
      .eq('user_id', userId); // Security: only owner can update

    if (micrositeError) throw micrositeError;

    // 3. Delete all old products
    await supabase
      .from('products')
      .delete()
      .eq('umkm_id', id);

    // 4. Insert new products
    if (products.length > 0) {
      const productsToInsert = await Promise.all(
        products.map(async (product) => {
          let productImageUrl = product.image_url;
          
          if (product.image_url && product.image_url.startsWith('data:')) {
            productImageUrl = await uploadImage(product.image_url, 'products', userId);
          }

          return {
            umkm_id: id,
            name: product.name,
            price: product.price,
            stock: product.stock,
            description: product.description,
            category_id: null,
            image_url: productImageUrl,
            is_available: true,
            views: 0
          };
        })
      );

      const { error: productsError } = await supabase
        .from('products')
        .insert(productsToInsert);

      if (productsError) throw productsError;
    }

    return { success: true };
  } catch (error: any) {
    console.error('Update microsite error:', error);
    return { success: false, error: error.message };
  }
};