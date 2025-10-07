import { createClient } from '@/lib/supabase/client';
import { uploadProductImages, deleteProductImage } from './productImages';

export interface Product {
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

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * CREATE - Tambah produk baru
 */
export async function createProduct(
  umkmId: string,
  data: Omit<Product, 'id' | 'umkm_id' | 'views' | 'created_at' | 'updated_at'>
): Promise<ApiResponse<Product>> {
  try {
    const supabase = createClient();

    const { data: product, error } = await supabase
      .from('products')
      .insert({
        umkm_id: umkmId,
        ...data,
      })
      .select()
      .single();

    if (error) {
      console.error('Create product error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data: product };
  } catch (error) {
    console.error('Create product exception:', error);
    return { success: false, error: 'Gagal menambahkan produk' };
  }
}

/**
 * READ - Get semua produk by UMKM ID
 */
export async function getProductsByUmkmId(umkmId: string): Promise<ApiResponse<Product[]>> {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('umkm_id', umkmId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Get products error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data: data || [] };
  } catch (error) {
    console.error('Get products exception:', error);
    return { success: false, error: 'Gagal mengambil data produk' };
  }
}

/**
 * READ - Get single product by ID
 */
export async function getProductById(productId: string): Promise<ApiResponse<Product>> {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', productId)
      .single();

    if (error) {
      console.error('Get product error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (error) {
    console.error('Get product exception:', error);
    return { success: false, error: 'Gagal mengambil data produk' };
  }
}

/**
 * UPDATE - Update produk
 */
export async function updateProduct(
  productId: string,
  data: Partial<Omit<Product, 'id' | 'umkm_id' | 'created_at' | 'updated_at'>>
): Promise<ApiResponse<Product>> {
  try {
    const supabase = createClient();

    const { data: product, error } = await supabase
      .from('products')
      .update(data)
      .eq('id', productId)
      .select()
      .single();

    if (error) {
      console.error('Update product error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data: product };
  } catch (error) {
    console.error('Update product exception:', error);
    return { success: false, error: 'Gagal mengupdate produk' };
  }
}

/**
 * DELETE - Hapus produk
 */
export async function deleteProduct(productId: string): Promise<ApiResponse> {
  try {
    const supabase = createClient();

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', productId);

    if (error) {
      console.error('Delete product error:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    console.error('Delete product exception:', error);
    return { success: false, error: 'Gagal menghapus produk' };
  }
}

/**
 * Toggle availability - Aktifkan/nonaktifkan produk
 */
export async function toggleProductAvailability(
  productId: string,
  isAvailable: boolean
): Promise<ApiResponse<Product>> {
  try {
    const supabase = createClient();

    const { data: product, error } = await supabase
      .from('products')
      .update({ is_available: isAvailable })
      .eq('id', productId)
      .select()
      .single();

    if (error) {
      console.error('Toggle availability error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data: product };
  } catch (error) {
    console.error('Toggle availability exception:', error);
    return { success: false, error: 'Gagal mengubah status produk' };
  }
}

/**
 * Get available products - Untuk public view
 */
export async function getAvailableProductsBySlug(slug: string): Promise<ApiResponse<Product[]>> {
  try {
    const supabase = createClient();

    // Get UMKM by slug first
    const { data: umkm, error: umkmError } = await supabase
      .from('umkm_profiles')
      .select('id')
      .eq('slug', slug)
      .eq('is_active', true)
      .single();

    if (umkmError || !umkm) {
      return { success: false, error: 'UMKM tidak ditemukan' };
    }

    // Get available products
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('umkm_id', umkm.id)
      .eq('is_available', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Get available products error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data: data || [] };
  } catch (error) {
    console.error('Get available products exception:', error);
    return { success: false, error: 'Gagal mengambil data produk' };
  }
}

/**
 * CREATE - Tambah produk dengan images
 */
export async function createProductWithImages(
  umkmId: string,
  userId: string,
  data: Omit<Product, 'id' | 'umkm_id' | 'views' | 'created_at' | 'updated_at' | 'images'>,
  imageFiles?: File[]
): Promise<ApiResponse<Product>> {
  try {
    const supabase = createClient();

    // Upload images dulu kalau ada
    let imageUrls: string[] = [];
    if (imageFiles && imageFiles.length > 0) {
      const uploadResult = await uploadProductImages(imageFiles, userId);
      
      if (!uploadResult.success || !uploadResult.urls) {
        return { 
          success: false, 
          error: 'Gagal mengupload gambar: ' + (uploadResult.errors?.join(', ') || 'Unknown error')
        };
      }
      
      imageUrls = uploadResult.urls;
    }

    // Insert product dengan images
    const { data: product, error } = await supabase
      .from('products')
      .insert({
        umkm_id: umkmId,
        ...data,
        images: imageUrls,
        image_url: imageUrls[0] || null,
      })
      .select()
      .single();

    if (error) {
      // Kalau insert gagal, hapus images yang udah diupload
      if (imageUrls.length > 0) {
        await Promise.all(imageUrls.map((url: string) => deleteProductImage(url)));
      }
      
      console.error('Create product error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data: product };
  } catch (error) {
    console.error('Create product exception:', error);
    return { success: false, error: 'Gagal menambahkan produk' };
  }
}

/**
 * UPDATE - Update produk dengan images baru
 */
export async function updateProductWithImages(
  productId: string,
  userId: string,
  data: Partial<Omit<Product, 'id' | 'umkm_id' | 'created_at' | 'updated_at' | 'images'>>,
  newImageFiles?: File[],
  keepExistingImages: boolean = true
): Promise<ApiResponse<Product>> {
  try {
    const supabase = createClient();

    // Get existing product
    const { data: existingProduct, error: getError } = await supabase
      .from('products')
      .select('images')
      .eq('id', productId)
      .single();

    if (getError) {
      return { success: false, error: getError.message };
    }

    let finalImages: string[] = keepExistingImages ? (existingProduct.images || []) : [];

    // Upload new images
    if (newImageFiles && newImageFiles.length > 0) {
      const uploadResult = await uploadProductImages(newImageFiles, userId);
      
      if (!uploadResult.success || !uploadResult.urls) {
        return { 
          success: false, 
          error: 'Gagal mengupload gambar: ' + (uploadResult.errors?.join(', ') || 'Unknown error')
        };
      }
      
      finalImages = [...finalImages, ...uploadResult.urls];
    }

    // Update product
    const { data: product, error } = await supabase
      .from('products')
      .update({
        ...data,
        images: finalImages,
        image_url: finalImages[0] || null,
      })
      .eq('id', productId)
      .select()
      .single();

    if (error) {
      console.error('Update product error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data: product };
  } catch (error) {
    console.error('Update product exception:', error);
    return { success: false, error: 'Gagal mengupdate produk' };
  }
}

/**
 * DELETE - Hapus produk beserta images
 */
export async function deleteProductWithImages(productId: string): Promise<ApiResponse> {
  try {
    const supabase = createClient();

    // Get product images first
    const { data: product, error: getError } = await supabase
      .from('products')
      .select('images')
      .eq('id', productId)
      .single();

    if (getError) {
      return { success: false, error: getError.message };
    }

    // Delete product
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', productId);

    if (error) {
      console.error('Delete product error:', error);
      return { success: false, error: error.message };
    }

    // Delete images from storage
    if (product?.images && product.images.length > 0) {
      await Promise.all(product.images.map((url: string) => deleteProductImage(url)));
    }

    return { success: true };
  } catch (error) {
    console.error('Delete product exception:', error);
    return { success: false, error: 'Gagal menghapus produk' };
  }
}