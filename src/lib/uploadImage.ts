import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from './firebase';

export interface UploadedImageResult {
  url: string;
  path: string;
}

/**
 * Uploads a project image file to Firebase Storage at `portfolio/{projectId}/{timestamp}_{filename}`
 * and returns its public download URL and storage path.
 */
export async function uploadProjectImage(
  projectId: string,
  file: File
): Promise<UploadedImageResult> {
  if (!storage) {
    throw new Error('Firebase Storage is not configured. Check your .env.local variables.');
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `portfolio/${projectId}/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, storagePath);

  await uploadBytes(storageRef, file, {
    contentType: file.type || 'image/jpeg',
  });

  const url = await getDownloadURL(storageRef);
  return { url, path: storagePath };
}

/**
 * Deletes an image from Firebase Storage given its storage path.
 */
export async function deleteProjectImage(path?: string): Promise<void> {
  if (!path || !storage) return;
  const storageRef = ref(storage, path);
  await deleteObject(storageRef);
}
