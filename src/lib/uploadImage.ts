import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { storage } from './firebase';

export interface UploadedImageResult {
  url: string;
  path: string;
}

/**
 * Uploads a project image file to Firebase Storage at `portfolio/{projectId}/{timestamp}_{filename}`
 * following the official Firebase Web SDK v9+ modular uploadBytesResumable pattern.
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

  const metadata = {
    contentType: file.type || 'image/jpeg',
  };

  const snapshot = await uploadBytesResumable(storageRef, file, metadata);
  const url = await getDownloadURL(snapshot.ref);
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
