export const GALLERY_TYPES = [
  'Hero',
  'Dashboard',
  'Flow',
  'Wireframe',
  'High-Fidelity',
  'Design System',
  'Packaging',
  'Collateral',
] as const;

export type GalleryType = (typeof GALLERY_TYPES)[number] | string;

export interface GallerySlide {
  id: string;
  type: GalleryType;
  caption: string;
  url: string;
  path?: string;
  mockupKey?: string;
}

export interface ColorSwatch {
  name: string;
  hex: string;
}

export type ProjectCategory = 'uiux' | 'brand';
export type GridSpan = 'full' | 'wide' | 'narrow' | 'third';

export interface Project {
  id: string;
  index: string;
  category: ProjectCategory;
  categoryLabel: string;
  title: string;
  subtitle: string;
  role: string;
  timeline: string;
  gridSpan: GridSpan;
  accentColor: string;
  published: boolean;
  isMyLab?: boolean;
  tags: string[];
  overview: string;
  challenges: string[];
  workflow: string[];
  colors: ColorSwatch[];
  gallery: GallerySlide[];
  updatedAt?: number;
}

export interface SiteSettings {
  availabilityBadge: string;
  heroHeadline: string;
  heroSubtitle: string;
  contactEmail: string;
  experienceYears: string;
  updatedAt?: number;
}
