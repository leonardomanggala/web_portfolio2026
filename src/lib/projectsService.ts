import { supabase } from './supabase';
import type { Project, SiteSettings } from '@/types/portfolio';
import { DEFAULT_SITE_SETTINGS, SEED_PROJECTS } from '@/data/seedProjects';

const PROJECTS_TABLE = 'projects';
const SETTINGS_TABLE = 'site_settings';
const SETTINGS_ROW_ID = 'global';

interface ProjectRow {
  id: string;
  index: string;
  category: 'uiux' | 'brand';
  category_label: string;
  title: string;
  subtitle: string;
  role: string;
  timeline: string;
  grid_span: 'full' | 'wide' | 'narrow' | 'third';
  accent_color: string;
  published: boolean;
  is_mylab: boolean;
  tags: string[];
  overview: string;
  challenges: string[];
  workflow: string[];
  colors: Project['colors'];
  gallery: Project['gallery'];
  updated_at?: number;
}

interface SiteSettingsRow {
  id: string;
  availability_badge: string;
  hero_headline: string;
  hero_subtitle: string;
  contact_email: string;
  experience_years: string;
  updated_at?: number;
}

function ensureClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Please fill in .env.local.');
  }
  return supabase;
}

function rowToProject(row: ProjectRow): Project {
  return {
    id: row.id,
    index: row.index,
    category: row.category,
    categoryLabel: row.category_label,
    title: row.title,
    subtitle: row.subtitle,
    role: row.role,
    timeline: row.timeline,
    gridSpan: row.grid_span,
    accentColor: row.accent_color,
    published: row.published,
    isMyLab: row.is_mylab,
    tags: row.tags || [],
    overview: row.overview,
    challenges: row.challenges || [],
    workflow: row.workflow || [],
    colors: row.colors || [],
    gallery: row.gallery || [],
    updatedAt: row.updated_at,
  };
}

function projectToRow(project: Project): ProjectRow {
  return {
    id: project.id,
    index: project.index,
    category: project.category,
    category_label: project.categoryLabel,
    title: project.title,
    subtitle: project.subtitle,
    role: project.role,
    timeline: project.timeline,
    grid_span: project.gridSpan,
    accent_color: project.accentColor,
    published: project.published,
    is_mylab: Boolean(project.isMyLab),
    tags: project.tags || [],
    overview: project.overview,
    challenges: project.challenges || [],
    workflow: project.workflow || [],
    colors: project.colors || [],
    gallery: project.gallery || [],
    updated_at: Date.now(),
  };
}

function rowToSettings(row: SiteSettingsRow): SiteSettings {
  return {
    availabilityBadge: row.availability_badge,
    heroHeadline: row.hero_headline,
    heroSubtitle: row.hero_subtitle,
    contactEmail: row.contact_email,
    experienceYears: row.experience_years,
    updatedAt: row.updated_at,
  };
}

function settingsToRow(settings: SiteSettings): SiteSettingsRow {
  return {
    id: SETTINGS_ROW_ID,
    availability_badge: settings.availabilityBadge,
    hero_headline: settings.heroHeadline,
    hero_subtitle: settings.heroSubtitle,
    contact_email: settings.contactEmail,
    experience_years: settings.experienceYears,
    updated_at: Date.now(),
  };
}

function sortProjectsByIndex(items: Project[]): Project[] {
  return [...items].sort((a, b) =>
    String(a.index || '').localeCompare(String(b.index || ''), undefined, { numeric: true })
  );
}

export async function getProjects(): Promise<Project[]> {
  const client = ensureClient();
  const { data, error } = await client.from(PROJECTS_TABLE).select('*');
  if (error) throw new Error(error.message);
  return sortProjectsByIndex((data as ProjectRow[]).map(rowToProject));
}

export function subscribeProjects(
  onData: (projects: Project[]) => void,
  onError?: (error: Error) => void
): () => void {
  if (!supabase) {
    onData(SEED_PROJECTS);
    return () => {};
  }

  let active = true;
  const fetchAll = async () => {
    try {
      const items = await getProjects();
      if (active) onData(items);
    } catch (err) {
      if (active && onError) {
        onError(err instanceof Error ? err : new Error('Failed to load projects'));
      }
    }
  };

  fetchAll();

  const channel = supabase
    .channel('public:projects')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: PROJECTS_TABLE },
      () => {
        fetchAll();
      }
    )
    .subscribe();

  return () => {
    active = false;
    supabase?.removeChannel(channel);
  };
}

export async function createProject(project: Project): Promise<void> {
  const client = ensureClient();
  const { error } = await client.from(PROJECTS_TABLE).upsert(projectToRow(project));
  if (error) throw new Error(error.message);
}

export async function updateProject(id: string, data: Partial<Project>): Promise<void> {
  const client = ensureClient();
  const patch: Partial<ProjectRow> = { updated_at: Date.now() };
  if (data.index !== undefined) patch.index = data.index;
  if (data.category !== undefined) patch.category = data.category;
  if (data.categoryLabel !== undefined) patch.category_label = data.categoryLabel;
  if (data.title !== undefined) patch.title = data.title;
  if (data.subtitle !== undefined) patch.subtitle = data.subtitle;
  if (data.role !== undefined) patch.role = data.role;
  if (data.timeline !== undefined) patch.timeline = data.timeline;
  if (data.gridSpan !== undefined) patch.grid_span = data.gridSpan;
  if (data.accentColor !== undefined) patch.accent_color = data.accentColor;
  if (data.published !== undefined) patch.published = data.published;
  if (data.isMyLab !== undefined) patch.is_mylab = data.isMyLab;
  if (data.tags !== undefined) patch.tags = data.tags;
  if (data.overview !== undefined) patch.overview = data.overview;
  if (data.challenges !== undefined) patch.challenges = data.challenges;
  if (data.workflow !== undefined) patch.workflow = data.workflow;
  if (data.colors !== undefined) patch.colors = data.colors;
  if (data.gallery !== undefined) patch.gallery = data.gallery;

  const { error } = await client.from(PROJECTS_TABLE).update(patch).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteProject(id: string): Promise<void> {
  const client = ensureClient();
  const { error } = await client.from(PROJECTS_TABLE).delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function toggleProjectPublish(id: string, published: boolean): Promise<void> {
  await updateProject(id, { published });
}

export async function seedInitialProjects(projects: Project[] = SEED_PROJECTS): Promise<void> {
  const client = ensureClient();
  const rows = projects.map(projectToRow);
  const { error } = await client.from(PROJECTS_TABLE).upsert(rows);
  if (error) throw new Error(error.message);
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const client = ensureClient();
  const { data, error } = await client
    .from(SETTINGS_TABLE)
    .select('*')
    .eq('id', SETTINGS_ROW_ID)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return DEFAULT_SITE_SETTINGS;
  return rowToSettings(data as SiteSettingsRow);
}

export function subscribeSiteSettings(
  onData: (settings: SiteSettings) => void,
  onError?: (error: Error) => void
): () => void {
  if (!supabase) {
    onData(DEFAULT_SITE_SETTINGS);
    return () => {};
  }

  let active = true;
  const fetchSettings = async () => {
    try {
      const settings = await getSiteSettings();
      if (active) onData(settings);
    } catch (err) {
      if (active && onError) {
        onError(err instanceof Error ? err : new Error('Failed to load site settings'));
      }
    }
  };

  fetchSettings();

  const channel = supabase
    .channel('public:site_settings')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: SETTINGS_TABLE },
      () => {
        fetchSettings();
      }
    )
    .subscribe();

  return () => {
    active = false;
    supabase?.removeChannel(channel);
  };
}

export async function updateSiteSettings(settings: SiteSettings): Promise<void> {
  const client = ensureClient();
  const { error } = await client.from(SETTINGS_TABLE).upsert(settingsToRow(settings));
  if (error) throw new Error(error.message);
}
