import { supabase } from './supabaseClient';

const BUCKET_NAME = 'images';

export async function uploadImage(file: File, folderPath: string = 'users'): Promise<string> {
  try {
    const timestamp = Date.now();
    const filename = `${timestamp}-${file.name}`;
    const path = `${folderPath}/${filename}`;

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error('Error uploading image:', error);
      throw new Error(`Failed to upload image: ${error.message}`);
    }

    const { data: publicUrlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(path);

    if (!publicUrlData?.publicUrl) {
      throw new Error('Failed to generate public URL for uploaded image');
    }

    return publicUrlData.publicUrl;
  } catch (error) {
    console.error('Error in uploadImage:', error);
    throw error;
  }
}

export async function deleteImage(imagePath: string): Promise<void> {
  try {
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([imagePath]);

    if (error) {
      console.error('Error deleting image:', error);
      throw new Error(`Failed to delete image: ${error.message}`);
    }
  } catch (error) {
    console.error('Error in deleteImage:', error);
    throw error;
  }
}
