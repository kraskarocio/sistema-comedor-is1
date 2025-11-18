import { supabase } from './supabaseClient';

const BUCKET_NAME = 'images';
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const DEFAULT_IMAGE = 'https://via.placeholder.com/300x300?text=No+Image';

export interface UploadImageOptions {
  folderPath?: string;
  maxSize?: number;
  allowedMimeTypes?: string[];
}

export interface UploadImageResult {
  url: string;
  filename: string;
  path: string;
}

export function validateImageFile(
  file: File,
  maxSize: number = MAX_FILE_SIZE,
  allowedMimeTypes: string[] = ALLOWED_MIME_TYPES
): { valid: boolean; error?: string } {
  if (!file) {
    return { valid: false, error: 'No file provided' };
  }

  if (file.size > maxSize) {
    const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(1);
    return { valid: false, error: `File size exceeds ${maxSizeMB}MB limit` };
  }

  if (!allowedMimeTypes.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid file type. Allowed types: ${allowedMimeTypes.join(', ')}`,
    };
  }

  return { valid: true };
}

export async function uploadImage(
  file: File,
  options: UploadImageOptions = {}
): Promise<UploadImageResult> {
  const { folderPath = 'images', maxSize = MAX_FILE_SIZE, allowedMimeTypes = ALLOWED_MIME_TYPES } = options;

  try {
    const validation = validateImageFile(file, maxSize, allowedMimeTypes);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const timestamp = Date.now();
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const filename = `${timestamp}-${sanitizedName}`;
    const path = `${folderPath}/${filename}`;

    const { error } = await supabase.storage.from(BUCKET_NAME).upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });

    if (error) {
      console.error('Error uploading image:', error);
      throw new Error(`Failed to upload image: ${error.message}`);
    }

    const { data: publicUrlData } = supabase.storage.from(BUCKET_NAME).getPublicUrl(path);

    if (!publicUrlData?.publicUrl) {
      throw new Error('Failed to generate public URL for uploaded image');
    }

    return {
      url: publicUrlData.publicUrl,
      filename,
      path,
    };
  } catch (error) {
    console.error('Error in uploadImage:', error);
    throw error;
  }
}
export async function deleteImage(imagePath: string): Promise<void> {
  if (!imagePath) {
    console.warn('No image path provided for deletion');
    return;
  }

  try {
    const { error } = await supabase.storage.from(BUCKET_NAME).remove([imagePath]);

    if (error) {
      console.error('Error deleting image:', error);

      console.warn(`Failed to delete image ${imagePath}, but continuing anyway`);
    }
  } catch (error) {
    console.error('Error in deleteImage:', error);

  }
}

export function extractPathFromUrl(publicUrl: string): string {
  if (!publicUrl) return '';
  try {
    const url = new URL(publicUrl);
    const parts = url.pathname.split('/');
    const bucketIndex = parts.indexOf(BUCKET_NAME);
    if (bucketIndex >= 0) {
      return parts.slice(bucketIndex + 1).join('/');
    }
    return '';
  } catch {
    return '';
  }
}


export function getPlaceholderImage(): string {
  return DEFAULT_IMAGE;
}


export function isValidImageUrl(url: string): boolean {
  if (!url) return false;
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch {
    return false;
  }
}
