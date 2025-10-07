import { supabase } from './supabase';

type FolderType = 'logos' | 'banners' | 'products';

interface UploadResult {
  url: string | null;
  error: string | null;
  path?: string;
}

/**
 * Upload single image ke Supabase Storage
 * Struktur folder: umkm-images/{userId}/{folderType}/{timestamp}-{filename}
 */
export async function uploadImage(
  file: File,
  userId: string,
  folder: FolderType
): Promise<UploadResult> {
  try {
    // Validasi file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      return { 
        url: null, 
        error: 'Format file tidak didukung. Gunakan JPG, PNG, atau WebP' 
      };
    }

    // Validasi file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return { 
        url: null, 
        error: 'Ukuran file terlalu besar. Maksimal 5MB' 
      };
    }

    // Generate unique filename
    const fileExt = file.name.split('.').pop();
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 8);
    const fileName = `${userId}/${folder}/${timestamp}-${randomStr}.${fileExt}`;

    // Upload ke Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('umkm-images')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return { url: null, error: uploadError.message };
    }

    // Get public URL
    const { data } = supabase.storage
      .from('umkm-images')
      .getPublicUrl(fileName);

    return { 
      url: data.publicUrl, 
      error: null,
      path: fileName 
    };
  } catch (error) {
    console.error('Upload exception:', error);
    return { 
      url: null, 
      error: 'Gagal mengupload gambar. Silakan coba lagi.' 
    };
  }
}

/**
 * Upload multiple images sekaligus
 */
export async function uploadMultipleImages(
  files: File[],
  userId: string,
  folder: FolderType
): Promise<{ urls: string[]; errors: string[] }> {
  const urls: string[] = [];
  const errors: string[] = [];

  for (const file of files) {
    const result = await uploadImage(file, userId, folder);
    if (result.url) {
      urls.push(result.url);
    } else {
      errors.push(result.error || 'Upload failed');
    }
  }

  return { urls, errors };
}

/**
 * Delete image dari Supabase Storage
 */
export async function deleteImage(imageUrl: string): Promise<boolean> {
  try {
    // Extract path from URL
    // URL format: https://{project}.supabase.co/storage/v1/object/public/umkm-images/{path}
    const urlParts = imageUrl.split('/umkm-images/');
    
    if (urlParts.length < 2) {
      console.error('Invalid image URL format');
      return false;
    }

    const path = urlParts[1];

    const { error } = await supabase.storage
      .from('umkm-images')
      .remove([path]);

    if (error) {
      console.error('Delete error:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Delete exception:', error);
    return false;
  }
}

/**
 * Delete multiple images sekaligus
 */
export async function deleteMultipleImages(imageUrls: string[]): Promise<{
  success: number;
  failed: number;
}> {
  let success = 0;
  let failed = 0;

  for (const url of imageUrls) {
    const result = await deleteImage(url);
    if (result) {
      success++;
    } else {
      failed++;
    }
  }

  return { success, failed };
}

/**
 * Replace image (delete old, upload new)
 */
export async function replaceImage(
  oldImageUrl: string | null,
  newFile: File,
  userId: string,
  folder: FolderType
): Promise<UploadResult> {
  // Delete old image if exists
  if (oldImageUrl) {
    await deleteImage(oldImageUrl);
  }

  // Upload new image
  return await uploadImage(newFile, userId, folder);
}