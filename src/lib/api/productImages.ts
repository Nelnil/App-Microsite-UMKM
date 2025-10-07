import { uploadImage, uploadMultipleImages, deleteImage } from '@/lib/uploadImage';

interface UploadResult {
  success: boolean;
  urls?: string[];
  errors?: string[];
}

/**
 * Upload single product image
 */
export async function uploadProductImage(
  file: File,
  userId: string
): Promise<{ url: string | null; error: string | null }> {
  return await uploadImage(file, userId, 'products');
}

/**
 * Upload multiple product images
 */
export async function uploadProductImages(
  files: File[],
  userId: string
): Promise<UploadResult> {
  const { urls, errors } = await uploadMultipleImages(files, userId, 'products');
  
  return {
    success: errors.length === 0,
    urls,
    errors: errors.length > 0 ? errors : undefined,
  };
}

/**
 * Delete product image
 */
export async function deleteProductImage(imageUrl: string): Promise<boolean> {
  return await deleteImage(imageUrl);
}