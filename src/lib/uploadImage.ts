import { supabase } from './supabase';

export interface UploadedImageResult {
  url: string;
  path: string;
}

const BUCKET = 'portfolio';

/**
 * Uploads a project image file to Supabase Storage at `{projectId}/{timestamp}_{filename}`
 * and returns its public URL and storage path.
 */
export async function uploadProjectImage(
  projectId: string,
  file: File
): Promise<UploadedImageResult> {
  if (!supabase) {
    throw new Error('Supabase Storage is not configured. Check your .env.local variables.');
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${projectId}/${Date.now()}_${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, file, {
      contentType: file.type || 'image/jpeg',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
  return { url: data.publicUrl, path: storagePath };
}

/**
 * Deletes an image from Supabase Storage given its storage path.
 */
export async function deleteProjectImage(path?: string): Promise<void> {
  if (!path || !supabase) return;
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) {
    throw new Error(error.message);
  }
}
