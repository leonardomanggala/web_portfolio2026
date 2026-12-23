import { useState, useEffect, useMemo } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  X,
  FileText,
  Award,
  Briefcase,
  GraduationCap,
  Users,
  AlertCircle,
  Sparkles,
  Printer,
  Download,
  Lock,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  Maximize2,
} from 'lucide-react';
import { toast } from 'sonner';
import type { Project, SiteSettings } from '@/types/portfolio';
import { AWARDS, CORE_SKILLS, EXPERIENCE, MYLAB_PERSONAS } from '@/data/seedProjects';
import { SlideVisual } from '@/components/SlideVisual';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface PublicPortfolioProps {
  projects: Project[];
  isLoadingProjects?: boolean;
  siteSettings: SiteSettings;
  isAuthenticated: boolean;
  onNavigate: (path: '/' | '/login' | '/admin') => void;
}

const DRIVE_FOLDER_URL =
  'https://drive.google.com/drive/folders/1A768wZAJwy9RtTSg6CG_IEtv9paO22o6';

const DRIVE_DOCUMENTS = [
  {
    id: '17HFI3K7Po8iCVqnS7ouRXxaZCl8JunW2',
    title: 'Curriculum Vitae & Resume (2026)',
    fileName: 'RESUME_Leonardo Manggala Wardhana_2026.pdf',
    category: 'Primary CV',
    size: '3.0 MB',
    isPrimary: true,
  },
  {
    id: '1WZ8En3-kYSv_ndvoBQ4JmJp-lDtrGtH5',
    title: 'UI/UX Design Portfolio',
    fileName: 'Portfolio_UIX Design_Leonardo Manggala.pdf',
    category: 'Product & SaaS',
    size: '8.7 MB',
    isPrimary: false,
  },
  {
    id: '139YAnlTcd7oX6NSPHMu_F5MchKDQYJN2',
    title: 'Graphic & Brand Design Portfolio',
    fileName: 'Portfolio_Design_Leonardo Manggala.pdf',
    category: 'Brand & Print',
    size: '9.1 MB',
    isPrimary: false,
  },
  {
    id: '1R7EeIC298WiVbintz1j1ju0Gidn4UFBm',
    title: 'MyLab Digital Pathology — UX Case Study',
    fileName: 'Case UX MY Lab Neurabot.pdf',
    category: 'Case Study',
    size: '7.1 MB',
    isPrimary: false,
  },
  {
    id: '13ukjxGCn-mUMGnv2UoEssIum8hXCNAtA',
    title: 'Neurabot Brand Identity Guidelines',
    fileName: 'Brand Identity Design-Neurabot.pdf',
    category: 'Brand System',
    size: '3.4 MB',
    isPrimary: false,
  },
];

export function PublicPortfolio({
  projects,
  isLoadingProjects = false,
  siteSettings,
  isAuthenticated,
  onNavigate,
}: PublicPortfolioProps) {
  const [activeFilter, setActiveFilter] = useState<'all' | 'uiux' | 'brand'>('all');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('project');
  });
  const [lightboxState, setLightboxState] = useState<{
    projectId: string;
    slideIndex: number;
  } | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [downloadDialogOpen, setDownloadDialogOpen] = useState(false);
  const [activePersonaId, setActivePersonaId] = useState('selviyanti');
  const [emailCopied, setEmailCopied] = useState(false);
  const [copiedColorHex, setCopiedColorHex] = useState<string | null>(null);

  const openProject = (projectId: string) => {
    setSelectedProjectId(projectId);
    const url = new URL(window.location.href);
    url.searchParams.set('project', projectId);
    window.history.pushState({}, '', url.toString());
  };

  const closeProject = () => {
    setSelectedProjectId(null);
    const url = new URL(window.location.href);
    if (url.searchParams.has('project')) {
      url.searchParams.delete('project');
      window.history.pushState({}, '', url.toString());
    }
  };

  useEffect(() => {
    const handlePop = () => {
      const params = new URLSearchParams(window.location.search);
      setSelectedProjectId(params.get('project'));
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const publishedProjects = useMemo(
    () => projects.filter((p) => p.published),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'all') return publishedProjects;
    return publishedProjects.filter((p) => p.category === activeFilter);
  }, [publishedProjects, activeFilter]);

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) || null,
    [projects, selectedProjectId]
  );

  const adjacentProjects = useMemo(() => {
    if (!selectedProject || publishedProjects.length < 2) {
      return { prev: null, next: null };
    }
    const idx = publishedProjects.findIndex((p) => p.id === selectedProject.id);
    if (idx === -1) return { prev: null, next: null };
    return {
      prev: idx > 0 ? publishedProjects[idx - 1] : null,
      next: idx < publishedProjects.length - 1 ? publishedProjects[idx + 1] : null,
    };
  }, [selectedProject, publishedProjects]);

  const lightboxProject = useMemo(
    () => (lightboxState ? projects.find((p) => p.id === lightboxState.projectId) : null),
    [projects, lightboxState]
  );

  const activePersona =
    MYLAB_PERSONAS.find((p) => p.id === activePersonaId) || MYLAB_PERSONAS[0];

  // Keyboard navigation for Lightbox
  useEffect(() => {
    if (!lightboxState || !lightboxProject) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const total = lightboxProject.gallery.length;
      if (total === 0) return;
      if (e.key === 'Escape') {
        setLightboxState(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxState((prev) =>
          prev ? { ...prev, slideIndex: (prev.slideIndex + 1) % total } : null
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxState((prev) =>
          prev ? { ...prev, slideIndex: (prev.slideIndex - 1 + total) % total } : null
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxState, lightboxProject]);

  const copyToClipboard = async (text: string, label: string, isEmail = false) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback ignored
    }
    if (isEmail) {
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2000);
    }
    toast.success(label);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const getPublicGridSpanClass = (span: Project['gridSpan']) => {
    if (activeFilter !== 'all') return 'lg:col-span-6';
    switch (span) {
      case 'full':
        return 'lg:col-span-12';
      case 'wide':
        return 'lg:col-span-7';
      case 'narrow':
        return 'lg:col-span-5';
      case 'third':
        return 'lg:col-span-4';
      default:
        return 'lg:col-span-6';
    }
  };

  return (
    <div className="editorial-aurora min-h-screen text-[#09090B] antialiased selection:bg-[#0338C0] selection:text-white">
      <a
        href="#selected-work"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#0338C0] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to selected work
      </a>
      {/* 1. STICKY MINIMAL HEADER */}
      <header className="sticky top-0 z-40 border-b border-neutral-200/60 bg-white/45 backdrop-blur-md supports-[backdrop-filter]:bg-white/35">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 sm:h-16 sm:px-6 md:px-12">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="text-sm font-semibold tracking-tight text-[#09090B]"
          >
            LEONARDO M.W.
          </button>

          <nav className="hidden items-center gap-8 text-sm text-neutral-600 md:flex">
            <button
              onClick={() => scrollToSection('selected-work')}
              className="transition-colors hover:text-[#09090B]"
            >
              Selected Work
            </button>
            <button
              onClick={() => scrollToSection('about')}
              className="transition-colors hover:text-[#09090B]"
            >
              About &amp; Experience
            </button>
            <button
              onClick={() => scrollToSection('contact')}
              className="transition-colors hover:text-[#09090B]"
            >
              Contact
            </button>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setResumeOpen(true)}
              aria-label="Open Resume Summary"
              className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-200/60 sm:px-3 sm:text-sm"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Resume</span>
            </button>
            <button
              onClick={() => onNavigate(isAuthenticated ? '/admin' : '/login')}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-neutral-200/80 bg-white/70 px-2.5 text-xs font-medium text-neutral-700 backdrop-blur-xs transition-colors hover:border-neutral-400 hover:bg-white hover:text-[#09090B] sm:px-3"
            >
              <Lock className="h-3.5 w-3.5 text-[#0338C0]" aria-hidden="true" />
              <span>Admin CMS</span>
            </button>
            <button
              onClick={() => scrollToSection('contact')}
              className="hidden h-9 rounded-md bg-[#09090B] px-3.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 sm:inline-flex sm:items-center"
            >
              Let&apos;s Talk
            </button>
          </div>
        </div>
        {/* Mobile quick navigation bar */}
        <nav
          aria-label="Mobile section navigation"
          className="grid grid-cols-3 border-t border-neutral-200/80 px-2 py-1.5 text-center text-xs font-medium text-neutral-600 md:hidden"
        >
          <button
            onClick={() => scrollToSection('selected-work')}
            className="rounded py-1.5 transition-colors hover:text-[#09090B]"
          >
            Selected Work
          </button>
          <button
            onClick={() => scrollToSection('about')}
            className="rounded py-1.5 transition-colors hover:text-[#09090B]"
          >
            Experience
          </button>
          <button
            onClick={() => scrollToSection('contact')}
            className="rounded py-1.5 transition-colors hover:text-[#09090B]"
          >
            Contact
          </button>
        </nav>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-12">
        {/* 2. EDITORIAL HERO SECTION */}
        <section className="pt-10 pb-0 sm:pt-14 md:pt-24">
          <div
            className="animate-hero-enter mb-5 inline-flex items-center gap-1.5 rounded-lg border border-neutral-200/70 bg-white/65 px-3 py-1.5 text-[11px] font-medium leading-snug text-neutral-700 backdrop-blur-md sm:mb-6 sm:rounded-full sm:px-3.5 sm:py-1 sm:text-xs"
            style={{ animationDelay: '0ms' }}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#0338C0]" aria-hidden="true" />
            <span>{siteSettings.availabilityBadge}</span>
          </div>

          <h1
            className="animate-hero-enter max-w-4xl text-[2rem] leading-[1.12] font-semibold tracking-tight text-[#09090B] sm:text-5xl md:text-6xl md:leading-[1.08]"
            style={{ animationDelay: '110ms' }}
          >
            {siteSettings.heroHeadline}
          </h1>

          <p
            className="animate-hero-enter mt-4 max-w-2xl text-[15px] leading-relaxed text-neutral-600 sm:mt-6 sm:text-base md:text-lg"
            style={{ animationDelay: '220ms' }}
          >
            {siteSettings.heroSubtitle}
          </p>

          <div
            className="animate-hero-enter mt-7 grid grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-3"
            style={{ animationDelay: '330ms' }}
          >
            <button
              onClick={() => scrollToSection('selected-work')}
              className="col-span-2 inline-flex min-h-11 touch-manipulation items-center justify-center gap-1.5 rounded-md bg-[#0338C0] px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-[background-color,transform] duration-150 hover:bg-[#022991] active:scale-[0.98] sm:w-auto"
            >
              Explore Selected Work <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              onClick={() => setResumeOpen(true)}
              className="inline-flex min-h-11 touch-manipulation items-center justify-center gap-1.5 rounded-md border border-neutral-200 bg-white/95 px-3.5 py-2.5 text-xs font-medium text-[#09090B] shadow-2xs transition-[background-color,border-color,transform] duration-150 hover:border-neutral-400 hover:bg-neutral-100 active:scale-[0.98] sm:px-5 sm:text-sm"
            >
              <FileText className="h-4 w-4 shrink-0 text-neutral-500" aria-hidden="true" />
              <span>Resume Summary</span>
            </button>
            <button
              type="button"
              onClick={() => setDownloadDialogOpen(true)}
              className="inline-flex min-h-11 touch-manipulation items-center justify-center gap-1.5 rounded-md border border-neutral-200 bg-white/95 px-3.5 py-2.5 text-xs font-medium text-[#09090B] shadow-2xs transition-[background-color,border-color,transform] duration-150 hover:border-neutral-400 hover:bg-neutral-100 active:scale-[0.98] sm:px-4 sm:text-sm"
            >
              <Download className="h-4 w-4 shrink-0 text-[#0338C0]" aria-hidden="true" />
              <span>Download PDF</span>
            </button>
          </div>

          <div
            className="animate-hero-enter mt-10 grid grid-cols-1 gap-5 border-t border-neutral-200 py-7 sm:mt-14 sm:grid-cols-3 sm:gap-6 sm:py-8 md:py-10"
            style={{ animationDelay: '440ms' }}
          >
            <div>
              <p className="text-2xl font-semibold tracking-tight tabular-nums">
                {siteSettings.experienceYears} Experience
              </p>
              <p className="mt-1 text-sm text-neutral-500">
                Digital Products, SaaS &amp; Visual Communication
              </p>
            </div>
            <div>
              <p className="text-2xl font-semibold tracking-tight tabular-nums">
                20+ Medical Features
              </p>
              <p className="mt-1 text-sm text-neutral-500">
                High-Fidelity Interfaces &amp; Design Systems at Neurabot
              </p>
            </div>
            <div>
              <p className="text-2xl font-semibold tracking-tight tabular-nums">
                2 National Awards
              </p>
              <p className="mt-1 text-sm text-neutral-500">
                J&amp;J SEHAT Accelerator &amp; Kemenkes Health Innovation
              </p>
            </div>
          </div>
        </section>

        {/* 3. SELECTED WORK — ASYMMETRIC 12-COLUMN GRID */}
        <section
          id="selected-work"
          className="scroll-mt-28 border-t border-neutral-200 py-12 sm:py-16 md:scroll-mt-20 md:py-24"
        >
          <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
                Selected Work
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">
                Product Systems &amp; Brand Craft
              </h2>
            </div>

            <Tabs
              value={activeFilter}
              onValueChange={(val) => setActiveFilter(val as 'all' | 'uiux' | 'brand')}
              className="w-full sm:w-auto"
            >
              <TabsList className="grid w-full grid-cols-3 border border-neutral-200/75 bg-white/45 backdrop-blur-md sm:inline-flex sm:w-auto">
                <TabsTrigger
                  value="all"
                  className="px-2 text-[11px] data-[state=active]:bg-white/95 data-[state=active]:text-[#09090B] data-[state=active]:shadow-xs sm:px-3 sm:text-sm"
                >
                  All ({publishedProjects.length})
                </TabsTrigger>
                <TabsTrigger
                  value="uiux"
                  className="px-2 text-[11px] data-[state=active]:bg-white/95 data-[state=active]:text-[#09090B] data-[state=active]:shadow-xs sm:px-3 sm:text-sm"
                >
                  UI/UX Systems
                </TabsTrigger>
                <TabsTrigger
                  value="brand"
                  className="px-2 text-[11px] data-[state=active]:bg-white/95 data-[state=active]:text-[#09090B] data-[state=active]:shadow-xs sm:px-3 sm:text-sm"
                >
                  Brand &amp; Pack
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {isLoadingProjects ? (
            <div
              aria-busy="true"
              aria-label="Loading portfolio projects"
              className="grid grid-cols-1 gap-6 lg:grid-cols-12"
            >
              <div className="h-[340px] animate-pulse rounded-xl border border-neutral-200 bg-neutral-100 lg:col-span-12" />
              <div className="h-[340px] animate-pulse rounded-xl border border-neutral-200 bg-neutral-100 lg:col-span-7" />
              <div className="h-[340px] animate-pulse rounded-xl border border-neutral-200 bg-neutral-100 lg:col-span-5" />
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-12 text-center">
              <p className="text-sm font-medium text-neutral-700">
                No published projects found in this category.
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                Sign in to Admin CMS to seed initial projects or publish existing drafts.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {filteredProjects.map((project) => {
                const isFullFeatured = project.gridSpan === 'full' && activeFilter === 'all';
                const coverSlide = project.gallery?.[0] || {
                  id: `${project.id}-cover`,
                  type: project.categoryLabel,
                  caption: project.title,
                  url: '',
                  mockupKey: 'generic',
                };

                return (
                  <article
                    key={project.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Open case study: ${project.title}`}
                    onClick={() => openProject(project.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openProject(project.id);
                      }
                    }}
                    className={`card-hover-lift group cursor-pointer overflow-hidden rounded-xl border border-white/80 bg-white/45 ring-1 ring-neutral-200/75 backdrop-blur-xl shadow-[0_6px_28px_-6px_rgba(3,56,192,0.07)] transition-colors duration-200 hover:bg-white/65 hover:ring-neutral-400/75 ${getPublicGridSpanClass(
                      project.gridSpan
                    )} ${isFullFeatured ? 'grid grid-cols-1 lg:grid-cols-12' : 'flex flex-col'}`}
                  >
                    {/* Card Visual */}
                    <div
                      className={`relative overflow-hidden border-neutral-200/70 ${
                        isFullFeatured
                          ? 'min-h-[240px] border-b sm:min-h-[280px] lg:col-span-7 lg:min-h-[340px] lg:border-b-0 lg:border-r'
                          : project.gridSpan === 'third' && activeFilter === 'all'
                            ? 'h-60 border-b sm:h-auto sm:aspect-[4/5]'
                            : 'h-56 border-b sm:h-60'
                      }`}
                    >
                      <div className="motion-safe-scale ease-expo-out h-full w-full transition-transform duration-700 group-hover:scale-[1.03]">
                        <SlideVisual slide={coverSlide} accentColor={project.accentColor} />
                      </div>
                      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-md border border-white/60 bg-white/75 px-2 py-0.5 font-mono text-[10px] font-medium text-neutral-800 backdrop-blur-md tabular-nums">
                        <ImageIcon className="h-3 w-3 text-[#0338C0]" aria-hidden="true" />
                        {project.gallery?.length || 0} visuals
                      </span>
                    </div>

                    {/* Card Text */}
                    <div
                      className={`flex flex-1 flex-col justify-between p-6 ${
                        isFullFeatured ? 'lg:col-span-5 lg:p-8' : ''
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-mono text-[11px] font-medium text-[#0338C0]">
                            {project.index} / {project.categoryLabel}
                          </span>
                          <ArrowUpRight
                            className="h-4 w-4 shrink-0 text-neutral-500 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#09090B]"
                            aria-hidden="true"
                          />
                        </div>
                        <h3
                          className={`mt-2 font-semibold tracking-tight text-[#09090B] ${
                            isFullFeatured ? 'text-2xl' : 'text-lg md:text-xl'
                          }`}
                        >
                          {project.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
                          {project.subtitle}
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-1.5">
                        {(project.tags || []).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-neutral-200/80 bg-white/60 px-2.5 py-0.5 text-xs text-neutral-700 backdrop-blur-xs"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* 4. ABOUT, EXPERIENCE & HONORS */}
        <section
          id="about"
          className="scroll-mt-28 grid grid-cols-1 gap-10 border-t border-neutral-200 py-12 sm:gap-12 sm:py-16 md:scroll-mt-20 md:grid-cols-12 md:py-24"
        >
          <div className="space-y-6 md:col-span-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
                Approach &amp; Background
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight md:text-3xl">
                Making complex science, finance, and systems effortless to navigate.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-neutral-600">
                Experienced in Figma, Adobe Creative Suite, user-centered design, and developer
                handoff. I collaborate closely with founders, engineers, and domain experts to
                align visual clarity with business goals.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {CORE_SKILLS.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-10 md:col-span-7">
            <div>
              <h3 className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                <Briefcase className="h-4 w-4" /> Experience
              </h3>
              <div className="divide-y divide-neutral-200 border-y border-neutral-200">
                {EXPERIENCE.map((item) => (
                  <div
                    key={item.company}
                    className="flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-medium text-[#09090B]">{item.company}</p>
                      <p className="text-sm text-neutral-600">{item.role}</p>
                    </div>
                    <span className="font-mono text-xs text-neutral-500 tabular-nums">
                      {item.period}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                <Award className="h-4 w-4" /> Honors &amp; Recognition
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {AWARDS.map((award) => (
                  <div
                    key={award.title}
                    className="rounded-xl border border-neutral-200/80 bg-white/65 p-4 backdrop-blur-md"
                  >
                    <span className="font-mono text-xs font-semibold text-[#0338C0] tabular-nums">
                      {award.year}
                    </span>
                    <p className="mt-1 text-sm font-semibold">{award.title}</p>
                    <p className="mt-1 text-xs text-neutral-500">{award.org}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. FOOTER CTA */}
        <footer
          id="contact"
          className="scroll-mt-28 border-t border-neutral-200 py-12 sm:py-16 md:scroll-mt-20 md:py-24"
        >
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
                Get in Touch
              </p>
              <h2 className="mt-2 max-w-xl text-2xl font-semibold tracking-tight sm:text-3xl md:text-4xl">
                Have a complex product or brand story to clarify?
              </h2>
              <div className="mt-6">
                <button
                  onClick={() =>
                    copyToClipboard(siteSettings.contactEmail, 'Email copied to clipboard!', true)
                  }
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-[#09090B] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 sm:w-auto"
                >
                  {emailCopied ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  {siteSettings.contactEmail}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-6 text-sm text-neutral-600">
              <a
                href="https://www.linkedin.com/in/leonardo-manggala-a0717239/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#09090B]"
              >
                LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://dribbble.com/leon-design"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#09090B]"
              >
                Dribbble <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://github.com/leonardomanggala"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#09090B]"
              >
                GitHub <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </footer>
      </main>

      {/* CASE STUDY SLIDE-OVER SHEET */}
      <Sheet
        open={Boolean(selectedProject)}
        onOpenChange={(open) => {
          if (!open) closeProject();
        }}
      >
        <SheetContent
          side="right"
          className="w-full overflow-y-auto border-l border-neutral-200 bg-white p-0 sm:max-w-3xl"
        >
          {selectedProject && (
            <>
              <SheetHeader className="sticky top-0 z-20 border-b border-neutral-200 bg-white/95 px-6 py-4 backdrop-blur-md">
                <div className="flex items-center gap-2 pr-8">
                  <span className="rounded border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-xs font-medium text-[#0338C0]">
                    {selectedProject.index}
                  </span>
                  <SheetTitle className="truncate text-sm font-semibold text-[#09090B]">
                    {selectedProject.title}
                  </SheetTitle>
                </div>
                <SheetDescription className="sr-only">
                  Case study details for {selectedProject.title}
                </SheetDescription>
              </SheetHeader>

              <div className="space-y-8 p-6">
                <div>
                  <span className="inline-flex rounded-md border border-neutral-200 px-2.5 py-0.5 text-xs font-medium text-neutral-600">
                    {selectedProject.index} / {selectedProject.categoryLabel}
                  </span>
                  <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#09090B]">
                    {selectedProject.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    {selectedProject.overview}
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-4 rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-sm">
                    <div>
                      <p className="text-xs text-neutral-500">Role</p>
                      <p className="mt-0.5 font-medium">{selectedProject.role}</p>
                    </div>
                    <div>
                      <p className="text-xs text-neutral-500">Timeline</p>
                      <p className="mt-0.5 font-medium">{selectedProject.timeline}</p>
                    </div>
                  </div>
                </div>

                {/* MULTI-IMAGE GALLERY */}
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                      Visual Gallery ({selectedProject.gallery?.length || 0} Slides)
                    </h3>
                    <span className="font-mono text-[10px] text-neutral-500">
                      Click any visual to zoom
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {(selectedProject.gallery || []).map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        aria-label={`Zoom visual ${idx + 1}: ${slide.caption}`}
                        onClick={() =>
                          setLightboxState({ projectId: selectedProject.id, slideIndex: idx })
                        }
                        className={`group flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white text-left transition-colors duration-200 hover:border-[#0338C0] ${
                          idx === 0 ? 'sm:col-span-2' : ''
                        }`}
                      >
                        <div
                          className={`relative w-full overflow-hidden border-b border-neutral-100 ${
                            idx === 0 ? 'h-56 sm:h-64' : 'h-44'
                          }`}
                        >
                          <div className="motion-safe-scale ease-expo-out h-full w-full transition-transform duration-700 group-hover:scale-[1.03]">
                            <SlideVisual slide={slide} accentColor={selectedProject.accentColor} />
                          </div>
                          <span className="absolute left-3 top-3 rounded bg-white/90 px-2 py-0.5 font-mono text-[10px] font-medium text-neutral-800 shadow-2xs backdrop-blur-sm">
                            {slide.type}
                          </span>
                          <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100">
                            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        </div>
                        <div className="px-3.5 py-2.5">
                          <p className="line-clamp-1 text-xs font-medium text-neutral-800">
                            {slide.caption}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Challenges */}
                {selectedProject.challenges?.length > 0 && (
                  <div>
                    <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                      The Challenge
                    </h3>
                    <div className="space-y-2">
                      {selectedProject.challenges.map((c, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-3 text-xs leading-relaxed text-neutral-700"
                        >
                          {c}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* MyLab Interactive Personas */}
                {selectedProject.isMyLab && (
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                        User Personas
                      </h3>
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-mono text-[10px] text-amber-800">
                        Directional survey (~3 users)
                      </span>
                    </div>
                    <div className="mb-3 flex flex-wrap gap-1.5">
                      {MYLAB_PERSONAS.map((p) => (
                        <button
                          key={p.id}
                          onClick={() => setActivePersonaId(p.id)}
                          className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                            activePersonaId === p.id
                              ? 'border-[#09090B] bg-[#09090B] text-white'
                              : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                          }`}
                        >
                          {p.name.split(',')[0]}
                        </button>
                      ))}
                    </div>
                    <div className="space-y-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-xs">
                      <div className="flex items-center justify-between border-b border-neutral-200 pb-2">
                        <div>
                          <p className="font-semibold text-[#09090B]">{activePersona.name}</p>
                          <p className="text-neutral-500">
                            {activePersona.role} • {activePersona.location}
                          </p>
                        </div>
                        <Users className="h-4 w-4 text-[#0338C0]" />
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <p className="mb-1 font-semibold text-emerald-700">Goals</p>
                          <ul className="space-y-1 text-neutral-700">
                            {activePersona.goals.map((g, i) => (
                              <li key={i} className="flex items-start gap-1.5">
                                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                                <span>{g}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="mb-1 font-semibold text-rose-700">Pain Points</p>
                          <ul className="space-y-1 text-neutral-700">
                            {activePersona.frustrations.map((f, i) => (
                              <li key={i} className="flex items-start gap-1.5">
                                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
                                <span>{f}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Proposed Workflow */}
                {selectedProject.workflow?.length > 0 && (
                  <div>
                    <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                      Proposed Workflow
                    </h3>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {selectedProject.workflow.map((step) => (
                        <div
                          key={step}
                          className="rounded-lg bg-[#09090B] p-3 text-xs font-medium text-white"
                        >
                          {step}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Color Palette */}
                {selectedProject.colors?.length > 0 && (
                  <div>
                    <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                      Color System (Click to Copy)
                    </h3>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {selectedProject.colors.map((color) => {
                        const isCopied = copiedColorHex === color.hex;
                        return (
                          <button
                            key={color.hex}
                            type="button"
                            onClick={() => {
                              copyToClipboard(color.hex, `Copied ${color.name} (${color.hex})`);
                              setCopiedColorHex(color.hex);
                              setTimeout(() => setCopiedColorHex(null), 1500);
                            }}
                            className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 p-2 text-left transition-colors hover:border-neutral-400"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span
                                className="h-8 w-8 shrink-0 rounded-md border border-black/10"
                                style={{ backgroundColor: color.hex }}
                              />
                              <div className="min-w-0">
                                <p className="truncate text-xs font-medium">{color.name}</p>
                                <p className="font-mono text-[11px] text-neutral-500">
                                  {isCopied ? 'Copied!' : color.hex}
                                </p>
                              </div>
                            </div>
                            {isCopied && (
                              <Check
                                className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Previous / Next Case Study Navigation */}
                {(adjacentProjects.prev || adjacentProjects.next) && (
                  <div className="flex flex-col gap-2.5 border-t border-neutral-200 pt-6 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                    {adjacentProjects.prev ? (
                      <button
                        type="button"
                        onClick={() => openProject(adjacentProjects.prev!.id)}
                        className="group flex w-full min-w-0 items-center gap-2 rounded-lg border border-neutral-200 px-3.5 py-2.5 text-left transition-colors hover:border-neutral-400 sm:w-auto"
                      >
                        <ChevronLeft
                          className="h-4 w-4 shrink-0 text-neutral-500 transition-transform group-hover:-translate-x-0.5"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] text-neutral-500">Previous</p>
                          <p className="truncate text-xs font-semibold text-[#09090B]">
                            {adjacentProjects.prev.index} / {adjacentProjects.prev.title}
                          </p>
                        </div>
                      </button>
                    ) : (
                      <div className="hidden sm:block" />
                    )}
                    {adjacentProjects.next && (
                      <button
                        type="button"
                        onClick={() => openProject(adjacentProjects.next!.id)}
                        className="group flex w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-neutral-200 px-3.5 py-2.5 text-left transition-colors hover:border-neutral-400 sm:w-auto sm:justify-end sm:text-right"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] text-neutral-500">Next</p>
                          <p className="truncate text-xs font-semibold text-[#09090B]">
                            {adjacentProjects.next.index} / {adjacentProjects.next.title}
                          </p>
                        </div>
                        <ChevronRight
                          className="h-4 w-4 shrink-0 text-neutral-500 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* FULL-SCREEN LIGHTBOX ZOOM */}
      {lightboxState && lightboxProject && lightboxProject.gallery.length > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Image lightbox: ${lightboxProject.title}`}
          className="fixed inset-0 z-[70] flex flex-col justify-between bg-black/92 p-4 text-white backdrop-blur-md sm:p-6"
          onClick={() => setLightboxState(null)}
        >
          <div className="flex items-center justify-between" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3">
              <span className="rounded bg-white/15 px-2.5 py-1 font-mono text-xs tabular-nums">
                {lightboxState.slideIndex + 1} / {lightboxProject.gallery.length}
              </span>
              <span className="rounded border border-white/20 px-2 py-0.5 font-mono text-[11px] text-neutral-300">
                {lightboxProject.gallery[lightboxState.slideIndex]?.type}
              </span>
            </div>
            <button
              type="button"
              aria-label="Close lightbox"
              onClick={() => setLightboxState(null)}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div
            className="relative mx-auto my-4 flex w-full max-w-4xl flex-1 items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Previous image"
              onClick={() =>
                setLightboxState((prev) =>
                  prev
                    ? {
                        ...prev,
                        slideIndex:
                          (prev.slideIndex - 1 + lightboxProject.gallery.length) %
                          lightboxProject.gallery.length,
                      }
                    : null
                )
              }
              className="absolute left-0 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:-left-14"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="h-[55vh] w-full overflow-hidden rounded-xl border border-white/15 bg-white shadow-2xl">
              <SlideVisual
                slide={lightboxProject.gallery[lightboxState.slideIndex]}
                accentColor={lightboxProject.accentColor}
              />
            </div>

            <button
              type="button"
              aria-label="Next image"
              onClick={() =>
                setLightboxState((prev) =>
                  prev
                    ? {
                        ...prev,
                        slideIndex: (prev.slideIndex + 1) % lightboxProject.gallery.length,
                      }
                    : null
                )
              }
              className="absolute right-0 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:-right-14"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div
            className="mx-auto w-full max-w-3xl space-y-3 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-sm font-medium text-neutral-200">
              {lightboxProject.gallery[lightboxState.slideIndex]?.caption}
            </p>
            <div className="flex justify-center gap-2 overflow-x-auto pb-1">
              {lightboxProject.gallery.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`View slide ${idx + 1}: ${slide.caption}`}
                  onClick={() => setLightboxState({ ...lightboxState, slideIndex: idx })}
                  className={`h-12 w-20 shrink-0 overflow-hidden rounded-md border-2 transition-all ${
                    idx === lightboxState.slideIndex
                      ? 'border-[#0338C0] opacity-100'
                      : 'border-transparent opacity-50 hover:opacity-80'
                  }`}
                >
                  <SlideVisual slide={slide} accentColor={lightboxProject.accentColor} compact />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* RESUME SUMMARY DIALOG */}
      <Dialog open={resumeOpen} onOpenChange={setResumeOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto border-neutral-200 bg-white sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#09090B]">
              Leonardo Manggala Wardhana
            </DialogTitle>
            <DialogDescription className="text-xs text-neutral-500">
              Senior Graphic &amp; UI/UX Designer • Yogyakarta, Indonesia
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 pt-2 text-xs text-neutral-700">
            <p className="leading-relaxed text-neutral-600">{siteSettings.heroSubtitle}</p>

            <div className="space-y-2">
              <p className="font-semibold uppercase tracking-wider text-neutral-500">Experience</p>
              {EXPERIENCE.map((exp) => (
                <div
                  key={exp.company}
                  className="rounded-lg border border-neutral-200 bg-neutral-50 p-3"
                >
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-[#09090B]">{exp.company}</span>
                    <span className="font-mono text-[10px] text-neutral-500 tabular-nums">
                      {exp.period}
                    </span>
                  </div>
                  <p className="mt-0.5 text-neutral-600">{exp.role}</p>
                </div>
              ))}
            </div>

            <div className="flex items-start gap-2.5 rounded-lg border border-neutral-200 p-3">
              <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-[#0338C0]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#09090B]">Universitas Atma Jaya Yogyakarta</p>
                <p className="text-neutral-600">
                  Bachelor of Economics in Economic Management • GPA 3.01/4.00
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3">
              <p className="font-semibold uppercase tracking-wider text-neutral-500">
                Contact &amp; Languages
              </p>
              <p className="mt-1 text-neutral-700">
                +62 856 9493 8600 • {siteSettings.contactEmail}
              </p>
              <p className="mt-0.5 text-neutral-600">
                Indonesian (Native) • English (TOEFL Score: 530)
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setResumeOpen(false);
                  setDownloadDialogOpen(true);
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#0338C0] px-4 py-2 font-medium text-white hover:bg-[#022991]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download PDF
              </button>
              <button
                onClick={() =>
                  copyToClipboard(siteSettings.contactEmail, 'Email copied to clipboard!')
                }
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#09090B] px-4 py-2 font-medium text-white hover:bg-neutral-800"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy Email
              </button>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-neutral-200 bg-white px-4 py-2 font-medium text-[#09090B] hover:bg-neutral-100"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" /> Print
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* GOOGLE DRIVE PDF DOCUMENT PICKER DIALOG */}
      <Dialog open={downloadDialogOpen} onOpenChange={setDownloadDialogOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto border-neutral-200 bg-white p-0 sm:max-w-xl">
          <DialogHeader className="border-b border-neutral-200 px-6 py-5 text-left">
            <DialogTitle className="text-base font-semibold tracking-tight text-[#09090B]">
              Download Documents
            </DialogTitle>
            <DialogDescription className="text-xs text-neutral-500">
              Resume, selected portfolios, and case studies hosted on Google Drive.
            </DialogDescription>
          </DialogHeader>

          <div className="px-6 py-5">
            {/* Primary Document: Resume */}
            {DRIVE_DOCUMENTS.filter((d) => d.isPrimary).map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col justify-between gap-4 rounded-lg border border-neutral-200 bg-[#FAFAFA] p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] font-medium text-neutral-500">
                    <span className="text-[#0338C0]">{doc.category}</span>
                    <span>•</span>
                    <span className="font-mono tabular-nums">PDF, {doc.size}</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold tracking-tight text-[#09090B]">
                    {doc.title}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-neutral-500">
                    {doc.fileName}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={`https://drive.google.com/file/d/${doc.id}/view?usp=drivesdk`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Preview ${doc.title}`}
                    className="inline-flex h-9 items-center gap-1 rounded-md border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-400 hover:text-[#09090B]"
                  >
                    Preview
                  </a>
                  <a
                    href={`https://drive.google.com/uc?export=download&id=${doc.id}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => toast.success(`Downloading ${doc.title}`)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#0338C0] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#022991]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download
                  </a>
                </div>
              </div>
            ))}

            {/* Supporting Documents: Editorial Hairline List */}
            <div className="mt-6">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                Portfolios &amp; Case Studies
              </p>
              <div className="divide-y divide-neutral-200 border-y border-neutral-200">
                {DRIVE_DOCUMENTS.filter((d) => !d.isPrimary).map((doc, idx) => (
                  <div
                    key={doc.id}
                    className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 font-mono text-[11px] text-neutral-500 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#09090B]">
                          {doc.title}
                        </p>
                        <p className="mt-0.5 text-xs text-neutral-500 tabular-nums">
                          {doc.category} • PDF, {doc.size}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 pl-6 sm:pl-0">
                      <a
                        href={`https://drive.google.com/file/d/${doc.id}/view?usp=drivesdk`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Preview ${doc.title}`}
                        className="inline-flex h-8 items-center rounded-md px-2.5 text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-[#09090B]"
                      >
                        Preview
                      </a>
                      <a
                        href={`https://drive.google.com/uc?export=download&id=${doc.id}`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Download ${doc.title}`}
                        onClick={() => toast.success(`Downloading ${doc.title}`)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-3 text-xs font-medium text-[#09090B] transition-colors hover:border-neutral-400 hover:bg-neutral-50"
                      >
                        <Download className="h-3 w-3" aria-hidden="true" /> Download
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-neutral-200 bg-[#FAFAFA] px-6 py-3.5 text-xs">
            <span className="text-neutral-500">Portfolio Leonardo Manggala_2026</span>
            <a
              href={DRIVE_FOLDER_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#09090B] hover:text-[#0338C0]"
            >
              Open Drive Folder <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
