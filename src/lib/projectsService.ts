import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Project, SiteSettings } from '@/types/portfolio';
import { DEFAULT_SITE_SETTINGS, SEED_PROJECTS } from '@/data/seedProjects';

const PROJECTS_COLLECTION = 'projects';
const SETTINGS_COLLECTION = 'siteSettings';
const SETTINGS_DOC_ID = 'global';

function ensureDb() {
  if (!db) {
    throw new Error('Firestore is not configured. Please fill in .env.local.');
  }
  return db;
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

function sortProjectsByIndex(items: Project[]): Project[] {
  return [...items].sort((a, b) =>
    String(a.index || '').localeCompare(String(b.index || ''), undefined, { numeric: true })
  );
}

export async function getProjects(): Promise<Project[]> {
  const firestore = ensureDb();
  const snapshot = await getDocs(collection(firestore, PROJECTS_COLLECTION));
  const items = snapshot.docs.map((d) => ({ ...(d.data() as Project), id: d.id }));
  return sortProjectsByIndex(items);
}

export function subscribeProjects(
  onData: (projects: Project[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  if (!db) {
    onData(SEED_PROJECTS);
    return () => {};
  }
  return onSnapshot(
    collection(db, PROJECTS_COLLECTION),
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ ...(d.data() as Project), id: d.id }));
      onData(sortProjectsByIndex(items));
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function createProject(project: Project): Promise<void> {
  const firestore = ensureDb();
  const docRef = doc(firestore, PROJECTS_COLLECTION, project.id);
  await setDoc(
    docRef,
    stripUndefined({
      ...project,
      updatedAt: Date.now(),
    })
  );
}

export async function updateProject(id: string, data: Partial<Project>): Promise<void> {
  const firestore = ensureDb();
  const docRef = doc(firestore, PROJECTS_COLLECTION, id);
  await updateDoc(
    docRef,
    stripUndefined({
      ...data,
      updatedAt: Date.now(),
    })
  );
}

export async function deleteProject(id: string): Promise<void> {
  const firestore = ensureDb();
  await deleteDoc(doc(firestore, PROJECTS_COLLECTION, id));
}

export async function toggleProjectPublish(id: string, published: boolean): Promise<void> {
  await updateProject(id, { published });
}

export async function seedInitialProjects(projects: Project[] = SEED_PROJECTS): Promise<void> {
  const firestore = ensureDb();
  const batch = writeBatch(firestore);
  projects.forEach((project) => {
    const docRef = doc(firestore, PROJECTS_COLLECTION, project.id);
    batch.set(
      docRef,
      stripUndefined({
        ...project,
        updatedAt: Date.now(),
      })
    );
  });
  await batch.commit();
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const firestore = ensureDb();
  const docRef = doc(firestore, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
  const snap = await getDoc(docRef);
  if (!snap.exists()) return DEFAULT_SITE_SETTINGS;
  return snap.data() as SiteSettings;
}

export function subscribeSiteSettings(
  onData: (settings: SiteSettings) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  if (!db) {
    onData(DEFAULT_SITE_SETTINGS);
    return () => {};
  }
  const docRef = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
  return onSnapshot(
    docRef,
    (snap) => {
      if (snap.exists()) {
        onData(snap.data() as SiteSettings);
      } else {
        onData(DEFAULT_SITE_SETTINGS);
      }
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function updateSiteSettings(settings: SiteSettings): Promise<void> {
  const firestore = ensureDb();
  const docRef = doc(firestore, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
  await setDoc(
    docRef,
    stripUndefined({
      ...settings,
      updatedAt: Date.now(),
    }),
    { merge: true }
  );
}
