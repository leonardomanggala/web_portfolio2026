import { useState, useMemo, type ChangeEvent, type FormEvent } from 'react';
import { signOut } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Database,
  Eye,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { auth } from '@/lib/firebase';
import {
  createProject,
  deleteProject,
  seedInitialProjects,
  toggleProjectPublish,
  updateProject,
  updateSiteSettings,
} from '@/lib/projectsService';
import { deleteProjectImage, uploadProjectImage } from '@/lib/uploadImage';
import { SEED_PROJECTS } from '@/data/seedProjects';
import {
  GALLERY_TYPES,
  type GridSpan,
  type Project,
  type ProjectCategory,
  type SiteSettings,
} from '@/types/portfolio';
import { SlideVisual } from '@/components/SlideVisual';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface CmsDashboardProps {
  projects: Project[];
  siteSettings: SiteSettings;
  userEmail: string;
  onNavigate: (path: '/' | '/login' | '/admin') => void;
}

interface EditingProjectState extends Project {
  isNew: boolean;
  tagsText: string;
}

export function CmsDashboard({
  projects,
  siteSettings,
  userEmail,
  onNavigate,
}: CmsDashboardProps) {
  const [cmsTab, setCmsTab] = useState<'overview' | 'projects' | 'settings'>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cmsSearch, setCmsSearch] = useState('');
  const [cmsCategoryFilter, setCmsCategoryFilter] = useState<'all' | 'uiux' | 'brand'>('all');

  const [editingProject, setEditingProject] = useState<EditingProjectState | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(siteSettings);

  const [isSavingProject, setIsSavingProject] = useState(false);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const filteredCmsProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesCat = cmsCategoryFilter === 'all' || p.category === cmsCategoryFilter;
      const matchesSearch =
        !cmsSearch.trim() ||
        p.title.toLowerCase().includes(cmsSearch.toLowerCase()) ||
        p.categoryLabel.toLowerCase().includes(cmsSearch.toLowerCase()) ||
        p.index.toLowerCase().includes(cmsSearch.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [projects, cmsCategoryFilter, cmsSearch]);

  const totalGalleryVisuals = useMemo(
    () => projects.reduce((sum, p) => sum + (p.gallery?.length || 0), 0),
    [projects]
  );

  const publishedCount = useMemo(
    () => projects.filter((p) => p.published).length,
    [projects]
  );

  const draftCount = projects.length - publishedCount;

  const handleLogout = async () => {
    if (auth) {
      await signOut(auth);
    }
    toast.success('Signed out of Admin CMS');
    onNavigate('/');
  };

  const handleSeedProjects = async () => {
    setIsSeeding(true);
    try {
      await seedInitialProjects(SEED_PROJECTS);
      toast.success('Seeded 8 initial portfolio projects to Firestore');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to seed projects');
    } finally {
      setIsSeeding(false);
    }
  };

  const handleTogglePublish = async (project: Project) => {
    try {
      await toggleProjectPublish(project.id, !project.published);
      toast.success(
        `${project.title} marked as ${!project.published ? 'Published' : 'Draft'}`
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    const target = projects.find((p) => p.id === projectId);
    try {
      if (target?.gallery?.length) {
        await Promise.all(
          target.gallery.map((slide) =>
            slide.path ? deleteProjectImage(slide.path).catch(() => {}) : Promise.resolve()
          )
        );
      }
      await deleteProject(projectId);
      toast.success('Project deleted from Firestore');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete project');
    } finally {
      setDeleteConfirmId(null);
    }
  };

  const handleCreateNewProject = () => {
    const nextNum = String(projects.length + 1).padStart(2, '0');
    setCmsTab('projects');
    setEditingProject({
      id: `project-${Date.now()}`,
      isNew: true,
      index: nextNum,
      title: '',
      subtitle: '',
      category: 'uiux',
      categoryLabel: 'UI/UX Case Study',
      role: 'UI/UX Designer',
      timeline: '2026',
      gridSpan: 'wide',
      accentColor: '#0338C0',
      published: true,
      tags: ['UI/UX', 'Design System'],
      tagsText: 'UI/UX, Design System',
      overview: '',
      challenges: ['Define the core user and business problem here.'],
      workflow: ['01. Discovery', '02. Wireframing', '03. Visual Design', '04. Handoff'],
      colors: [
        { name: 'Primary Blue', hex: '#0338C0' },
        { name: 'Neutral Ink', hex: '#09090B' },
      ],
      gallery: [],
    });
  };

  const handleEditProject = (project: Project) => {
    setCmsTab('projects');
    setEditingProject({
      ...project,
      isNew: false,
      tagsText: (project.tags || []).join(', '),
      challenges: [...(project.challenges || [])],
      workflow: [...(project.workflow || [])],
      colors: (project.colors || []).map((c) => ({ ...c })),
      gallery: (project.gallery || []).map((g) => ({ ...g })),
    });
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    if (!editingProject.title.trim()) {
      toast.error('Please enter a project title');
      return;
    }

    setIsSavingProject(true);
    try {
      const cleanedTags = editingProject.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const { isNew, tagsText: _tagsText, ...rest } = editingProject;
      const payload: Project = {
        ...rest,
        tags: cleanedTags.length ? cleanedTags : ['Design'],
        challenges: editingProject.challenges.filter((c) => c.trim() !== ''),
        workflow: editingProject.workflow.filter((w) => w.trim() !== ''),
        colors: editingProject.colors.filter((c) => c.hex.trim() !== ''),
      };

      if (isNew) {
        await createProject(payload);
        setCmsSearch('');
        setCmsCategoryFilter('all');
        toast.success(`Created "${payload.title}" in Firestore`);
      } else {
        await updateProject(payload.id, payload);
        toast.success(`Saved changes to "${payload.title}"`);
      }
      setEditingProject(null);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to save project');
    } finally {
      setIsSavingProject(false);
    }
  };

  const handleMultiImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!editingProject) return;
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setIsUploadingImages(true);
    try {
      const uploadedSlides = await Promise.all(
        files.map(async (file) => {
          const { url, path } = await uploadProjectImage(editingProject.id, file);
          return {
            id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            type: 'High-Fidelity',
            caption: file.name.replace(/\.[^/.]+$/, ''),
            url,
            path,
            mockupKey: 'generic',
          };
        })
      );

      const nextGallery = [...editingProject.gallery, ...uploadedSlides];
      setEditingProject((prev) => (prev ? { ...prev, gallery: nextGallery } : null));

      if (!editingProject.isNew) {
        await updateProject(editingProject.id, { gallery: nextGallery });
      }
      toast.success(`Uploaded ${files.length} image(s) to Firebase Storage`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setIsUploadingImages(false);
      e.target.value = '';
    }
  };

  const handleRemoveGallerySlide = async (idx: number) => {
    if (!editingProject) return;
    const slide = editingProject.gallery[idx];
    const nextGallery = editingProject.gallery.filter((_, i) => i !== idx);

    setEditingProject((prev) => (prev ? { ...prev, gallery: nextGallery } : null));
    if (slide?.path) {
      await deleteProjectImage(slide.path).catch(() => {});
    }
    if (!editingProject.isNew) {
      await updateProject(editingProject.id, { gallery: nextGallery }).catch(() => {});
    }
    toast.success('Removed gallery slide');
  };

  const handleMoveGallerySlide = (idx: number, direction: -1 | 1) => {
    setEditingProject((prev) => {
      if (!prev) return prev;
      const next = [...prev.gallery];
      const target = idx + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, gallery: next };
    });
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    try {
      await updateSiteSettings(settingsDraft);
      toast.success('Site settings saved to Firestore');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to save site settings');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const navItems = [
    { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
    { id: 'projects' as const, label: 'Projects', icon: FolderKanban },
    { id: 'settings' as const, label: 'Site Settings', icon: Settings },
  ];

  const breadcrumbLabel =
    cmsTab === 'overview'
      ? 'Overview'
      : cmsTab === 'settings'
        ? 'Site Settings'
        : editingProject
          ? `Projects / ${editingProject.isNew ? 'New Project' : editingProject.title || 'Edit Project'}`
          : 'Projects';

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex h-14 items-center gap-2.5 border-b border-zinc-200 px-4">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-900 text-xs font-semibold text-zinc-50">
            LM
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-zinc-950">Leonardo CMS</p>
            <p className="text-[11px] text-zinc-500">Portfolio Admin</p>
          </div>
        </div>

        <nav aria-label="CMS sections" className="space-y-1 p-3">
          <p className="px-2 pb-1.5 text-[11px] font-medium text-zinc-500">Workspace</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = cmsTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  setCmsTab(item.id);
                  setEditingProject(null);
                  setMobileMenuOpen(false);
                  if (item.id === 'settings') setSettingsDraft(siteSettings);
                }}
                className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-zinc-900 text-zinc-50'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </span>
                {item.id === 'projects' && (
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                      active ? 'bg-zinc-800 text-zinc-200' : 'bg-zinc-200/70 text-zinc-600'
                    }`}
                  >
                    {projects.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-zinc-200 p-3">
        <div className="mb-2 flex items-center gap-2.5 px-2 py-1.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-xs font-semibold text-zinc-900">
            LM
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-zinc-950">Leonardo Manggala</p>
            <p className="truncate text-[11px] text-zinc-500">{userEmail}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="w-full justify-start text-zinc-600 hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" /> Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-zinc-50/50 text-zinc-950">
      <aside className="hidden w-60 shrink-0 border-r border-zinc-200 bg-white md:flex md:flex-col">
        <SidebarContent />
      </aside>

      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile CMS navigation"
          className="fixed inset-0 z-50 flex bg-black/40 backdrop-blur-xs md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="h-full w-64 border-r border-zinc-200 bg-white shadow-xl"
          >
            <SidebarContent />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-zinc-200 bg-white/95 px-4 backdrop-blur-sm md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open navigation menu"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </Button>
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
              <span className="text-zinc-500">CMS</span>
              <span className="text-zinc-300">/</span>
              <span className="truncate font-medium text-zinc-950">{breadcrumbLabel}</span>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => onNavigate('/')}>
              <span className="hidden sm:inline">View Live Portfolio</span>
              <span className="sm:hidden">Live</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
            <Button size="sm" onClick={handleCreateNewProject}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">New Project</span>
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-8">
          {/* SEED BANNER WHEN FIRESTORE PROJECTS IS EMPTY */}
          {projects.length === 0 && (
            <Card className="mb-6 flex flex-col items-start justify-between gap-4 border-blue-200 bg-blue-50/70 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-sm font-semibold text-zinc-950">
                  Firestore &quot;projects&quot; collection is empty
                </h2>
                <p className="mt-1 text-xs text-zinc-600">
                  Seed the 8 initial portfolio case studies (MyLab, SIPLah, Absensia, Kraton,
                  DoveHero.ai, Orca Biotech, Anggun Deary, Decathlon) into Firestore.
                </p>
              </div>
              <Button onClick={handleSeedProjects} disabled={isSeeding}>
                {isSeeding ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Seeding...
                  </>
                ) : (
                  <>
                    <Database className="h-4 w-4" aria-hidden="true" /> Seed Initial Projects
                  </>
                )}
              </Button>
            </Card>
          )}

          {/* TAB 1: OVERVIEW */}
          {cmsTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">Overview</h1>
                <p className="mt-1 text-sm text-zinc-500">
                  Summary of your portfolio projects, published status, and Storage assets.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-500">Total Projects</span>
                    <FolderKanban className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                  </div>
                  <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">
                    {projects.length}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">UI/UX &amp; Brand case studies</p>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-500">Published</span>
                    <Eye className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  </div>
                  <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">
                    {publishedCount}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">Live on public portfolio</p>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-500">Drafts</span>
                    <FileText className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                  </div>
                  <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">
                    {draftCount}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">Hidden from public view</p>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-500">Gallery Assets</span>
                    <ImageIcon className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                  </div>
                  <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">
                    {totalGalleryVisuals}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">Slides &amp; Storage images</p>
                </Card>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <Card className="p-6 lg:col-span-8">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-semibold text-zinc-950">Recent Projects</h2>
                      <p className="text-xs text-zinc-500">
                        Select Edit to open the 2-column project editor.
                      </p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setCmsTab('projects')}>
                      View All
                    </Button>
                  </div>

                  {projects.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-zinc-200 p-8 text-center">
                      <p className="text-sm font-medium text-zinc-700">No projects yet</p>
                      <p className="mt-1 text-xs text-zinc-500">
                        Use &quot;Seed Initial Projects&quot; above or create a new project.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-zinc-100">
                      {projects.slice(0, 5).map((p) => {
                        const coverSlide = p.gallery?.[0];
                        return (
                          <div
                            key={p.id}
                            className="flex items-center justify-between gap-3 py-3 text-sm"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="h-9 w-14 shrink-0 overflow-hidden rounded border border-zinc-200">
                                <SlideVisual
                                  slide={coverSlide}
                                  accentColor={p.accentColor}
                                  compact
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-medium text-zinc-950">{p.title}</p>
                                <p className="truncate text-xs text-zinc-500 tabular-nums">
                                  #{p.index} • {p.categoryLabel} • {p.gallery?.length || 0} slides
                                </p>
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <Badge variant={p.published ? 'default' : 'secondary'}>
                                {p.published ? 'Published' : 'Draft'}
                              </Badge>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditProject(p)}
                              >
                                Edit
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </Card>

                <Card className="flex flex-col justify-between p-6 lg:col-span-4">
                  <div>
                    <h2 className="text-base font-semibold text-zinc-950">Quick Actions</h2>
                    <p className="mt-1 text-xs text-zinc-500">
                      Manage portfolio content synced in real time with Firestore.
                    </p>
                    <div className="mt-5 space-y-2.5">
                      <Button className="w-full justify-start" onClick={handleCreateNewProject}>
                        <Plus className="h-4 w-4" aria-hidden="true" /> Create New Project
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full justify-start"
                        onClick={() => {
                          setSettingsDraft(siteSettings);
                          setCmsTab('settings');
                        }}
                      >
                        <Settings className="h-4 w-4" aria-hidden="true" /> Update Hero &amp; Bio
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full justify-start"
                        onClick={() => onNavigate('/')}
                      >
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" /> Preview Live
                        Portfolio
                      </Button>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          )}

          {/* TAB 2: PROJECTS TABLE */}
          {cmsTab === 'projects' && !editingProject && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">Projects</h1>
                <p className="mt-1 text-sm text-zinc-500">
                  Manage case studies, visibility status, and multi-image galleries.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative max-w-sm flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
                    aria-hidden="true"
                  />
                  <Input
                    aria-label="Filter projects by title, category, or number"
                    value={cmsSearch}
                    onChange={(e) => setCmsSearch(e.target.value)}
                    placeholder="Filter projects..."
                    className="pl-9"
                  />
                </div>
                <div
                  role="group"
                  aria-label="Filter by category"
                  className="inline-flex rounded-lg bg-zinc-100 p-1"
                >
                  {[
                    { id: 'all' as const, label: 'All' },
                    { id: 'uiux' as const, label: 'UI/UX' },
                    { id: 'brand' as const, label: 'Brand' },
                  ].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCmsCategoryFilter(c.id)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                        cmsCategoryFilter === c.id
                          ? 'bg-white text-zinc-950 shadow-xs'
                          : 'text-zinc-600 hover:text-zinc-950'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <Card className="overflow-hidden">
                {filteredCmsProjects.length === 0 ? (
                  <div className="p-12 text-center">
                    <p className="text-sm font-medium text-zinc-900">
                      No matching projects found
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Try clearing your search or category filter.
                    </p>
                    {(cmsSearch || cmsCategoryFilter !== 'all') && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-4"
                        onClick={() => {
                          setCmsSearch('');
                          setCmsCategoryFilter('all');
                        }}
                      >
                        Clear Filters
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-zinc-200 bg-zinc-50/70 text-xs font-medium text-zinc-500">
                        <tr>
                          <th className="h-10 px-4">Project</th>
                          <th className="h-10 px-4">Category</th>
                          <th className="h-10 px-4">Grid Span</th>
                          <th className="h-10 px-4">Gallery</th>
                          <th className="h-10 px-4">Status</th>
                          <th className="h-10 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-200">
                        {filteredCmsProjects.map((project) => {
                          const coverSlide = project.gallery?.[0];
                          return (
                            <tr
                              key={project.id}
                              className="transition-colors hover:bg-zinc-50/70"
                            >
                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-3">
                                  <div className="h-9 w-14 shrink-0 overflow-hidden rounded border border-zinc-200">
                                    <SlideVisual
                                      slide={coverSlide}
                                      accentColor={project.accentColor}
                                      compact
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="font-medium text-zinc-950">{project.title}</p>
                                    <p className="text-xs text-zinc-500 tabular-nums">
                                      #{project.index} • {project.role}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3.5">
                                <Badge variant="outline">{project.categoryLabel}</Badge>
                              </td>
                              <td className="px-4 py-3.5">
                                <Badge variant="secondary" className="font-mono uppercase">
                                  {project.gridSpan}
                                </Badge>
                              </td>
                              <td className="px-4 py-3.5 text-xs text-zinc-600 tabular-nums">
                                {project.gallery?.length || 0} slides
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-2">
                                  <Switch
                                    checked={project.published}
                                    onCheckedChange={() => handleTogglePublish(project)}
                                    aria-label={`Toggle ${project.title} published status`}
                                  />
                                  <span className="text-xs text-zinc-600">
                                    {project.published ? 'Published' : 'Draft'}
                                  </span>
                                </div>
                              </td>
                              <td className="px-4 py-3.5 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleEditProject(project)}
                                  >
                                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Delete ${project.title}`}
                                    onClick={() => setDeleteConfirmId(project.id)}
                                    className="text-zinc-500 hover:bg-red-50 hover:text-red-600"
                                  >
                                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* TAB 2B: 2-COLUMN PROJECT EDITOR (8 : 4) */}
          {cmsTab === 'projects' && editingProject && (
            <form onSubmit={handleSaveProject} className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Back to projects list"
                    onClick={() => setEditingProject(null)}
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <div>
                    <div className="flex items-center gap-2">
                      <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
                        {editingProject.isNew ? 'Create Project' : editingProject.title}
                      </h1>
                      <Badge variant={editingProject.published ? 'default' : 'secondary'}>
                        {editingProject.published ? 'Published' : 'Draft'}
                      </Badge>
                    </div>
                    <p className="text-xs text-zinc-500">
                      Edit case study content, layout span, and Firebase Storage gallery.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditingProject(null)}
                  >
                    Discard
                  </Button>
                  <Button type="submit" disabled={isSavingProject}>
                    {isSavingProject ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Saving...
                      </>
                    ) : (
                      'Save Changes'
                    )}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* LEFT COLUMN (8 COLS) */}
                <div className="space-y-6 lg:col-span-8">
                  <Card className="p-6">
                    <h2 className="text-base font-semibold text-zinc-950">General Information</h2>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      Core details shown on the portfolio card and case study header.
                    </p>
                    <div className="mt-5 space-y-4">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                        <div className="space-y-1.5 sm:col-span-2">
                          <Label htmlFor="proj-index">No.</Label>
                          <Input
                            id="proj-index"
                            value={editingProject.index}
                            onChange={(e) =>
                              setEditingProject({ ...editingProject, index: e.target.value })
                            }
                          />
                        </div>
                        <div className="space-y-1.5 sm:col-span-10">
                          <Label htmlFor="proj-title">Project Title *</Label>
                          <Input
                            id="proj-title"
                            required
                            value={editingProject.title}
                            onChange={(e) =>
                              setEditingProject({ ...editingProject, title: e.target.value })
                            }
                            placeholder="e.g., MyLab Platform"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <Label htmlFor="proj-role">Role</Label>
                          <Input
                            id="proj-role"
                            value={editingProject.role}
                            onChange={(e) =>
                              setEditingProject({ ...editingProject, role: e.target.value })
                            }
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="proj-timeline">Timeline</Label>
                          <Input
                            id="proj-timeline"
                            value={editingProject.timeline}
                            onChange={(e) =>
                              setEditingProject({ ...editingProject, timeline: e.target.value })
                            }
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="proj-subtitle">Short Card Subtitle</Label>
                        <Input
                          id="proj-subtitle"
                          value={editingProject.subtitle}
                          onChange={(e) =>
                            setEditingProject({ ...editingProject, subtitle: e.target.value })
                          }
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="proj-overview">Case Study Summary</Label>
                        <Textarea
                          id="proj-overview"
                          rows={3}
                          value={editingProject.overview}
                          onChange={(e) =>
                            setEditingProject({ ...editingProject, overview: e.target.value })
                          }
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="proj-tags">Tags (comma-separated)</Label>
                        <Input
                          id="proj-tags"
                          value={editingProject.tagsText}
                          onChange={(e) =>
                            setEditingProject({ ...editingProject, tagsText: e.target.value })
                          }
                        />
                      </div>
                    </div>
                  </Card>

                  <Card className="p-6">
                    <h2 className="text-base font-semibold text-zinc-950">Case Study Content</h2>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      Key challenges and proposed workflow steps.
                    </p>
                    <div className="mt-5 space-y-5">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>Key Challenges</Label>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setEditingProject((prev) =>
                                prev
                                  ? { ...prev, challenges: [...prev.challenges, ''] }
                                  : null
                              )
                            }
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add
                          </Button>
                        </div>
                        {editingProject.challenges.map((ch, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <Input
                              aria-label={`Challenge ${idx + 1}`}
                              value={ch}
                              onChange={(e) => {
                                const val = e.target.value;
                                setEditingProject((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        challenges: prev.challenges.map((c, i) =>
                                          i === idx ? val : c
                                        ),
                                      }
                                    : null
                                );
                              }}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label={`Remove challenge ${idx + 1}`}
                              onClick={() =>
                                setEditingProject((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        challenges: prev.challenges.filter((_, i) => i !== idx),
                                      }
                                    : null
                                )
                              }
                            >
                              <X className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                            </Button>
                          </div>
                        ))}
                      </div>

                      <div className="h-px w-full bg-zinc-200" />

                      <div className="space-y-2">
                        <Label>Proposed Workflow Steps (4 Steps)</Label>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {editingProject.workflow.map((wf, idx) => (
                            <Input
                              key={idx}
                              aria-label={`Workflow step ${idx + 1}`}
                              value={wf}
                              onChange={(e) => {
                                const val = e.target.value;
                                setEditingProject((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        workflow: prev.workflow.map((w, i) =>
                                          i === idx ? val : w
                                        ),
                                      }
                                    : null
                                );
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </Card>

                  {/* MULTI-IMAGE GALLERY UPLOADER TO FIREBASE STORAGE */}
                  <Card className="p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="text-base font-semibold text-zinc-950">
                          Multi-Image Gallery ({editingProject.gallery.length})
                        </h2>
                        <p className="mt-0.5 text-xs text-zinc-500">
                          Upload images directly to Firebase Storage, edit captions, or reorder.
                        </p>
                      </div>
                    </div>

                    <label
                      className={`mt-4 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50/50 p-6 text-center transition-colors ${
                        isUploadingImages
                          ? 'cursor-not-allowed opacity-60'
                          : 'cursor-pointer hover:bg-zinc-100/60'
                      }`}
                    >
                      {isUploadingImages ? (
                        <Loader2
                          className="h-5 w-5 animate-spin text-zinc-600"
                          aria-hidden="true"
                        />
                      ) : (
                        <Upload className="h-5 w-5 text-zinc-500" aria-hidden="true" />
                      )}
                      <span className="mt-2 text-sm font-medium text-zinc-900">
                        {isUploadingImages
                          ? 'Uploading to Firebase Storage...'
                          : 'Click to upload multiple images'}
                      </span>
                      <span className="mt-0.5 text-xs text-zinc-500">
                        PNG, JPG, WebP supported • Stored in portfolio/{editingProject.id}/
                      </span>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        disabled={isUploadingImages}
                        onChange={handleMultiImageUpload}
                        className="hidden"
                      />
                    </label>

                    {editingProject.gallery.length === 0 ? (
                      <p className="mt-4 text-center text-xs text-zinc-500">
                        No gallery images yet. Upload images above to populate the case study
                        lightbox.
                      </p>
                    ) : (
                      <div className="mt-4 space-y-2.5">
                        {editingProject.gallery.map((slide, idx) => (
                          <div
                            key={slide.id}
                            className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-3 sm:flex-row sm:items-center"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="w-5 font-mono text-[11px] text-zinc-500 tabular-nums">
                                #{idx + 1}
                              </span>
                              <div className="h-14 w-24 shrink-0 overflow-hidden rounded-md border border-zinc-200">
                                <SlideVisual
                                  slide={slide}
                                  accentColor={editingProject.accentColor}
                                  compact
                                />
                              </div>
                            </div>

                            <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-12">
                              <div className="sm:col-span-4">
                                <select
                                  aria-label={`Slide ${idx + 1} type`}
                                  value={slide.type}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setEditingProject((prev) =>
                                      prev
                                        ? {
                                            ...prev,
                                            gallery: prev.gallery.map((g, i) =>
                                              i === idx ? { ...g, type: val } : g
                                            ),
                                          }
                                        : null
                                    );
                                  }}
                                  className="h-9 w-full rounded-md border border-zinc-200 bg-white px-2.5 text-xs text-zinc-900 shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950"
                                >
                                  {GALLERY_TYPES.map((t) => (
                                    <option key={t} value={t}>
                                      {t}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div className="sm:col-span-8">
                                <Input
                                  aria-label={`Slide ${idx + 1} caption`}
                                  value={slide.caption}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setEditingProject((prev) =>
                                      prev
                                        ? {
                                            ...prev,
                                            gallery: prev.gallery.map((g, i) =>
                                              i === idx ? { ...g, caption: val } : g
                                            ),
                                          }
                                        : null
                                    );
                                  }}
                                  placeholder="Image caption..."
                                />
                              </div>
                            </div>

                            <div className="flex items-center gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Move slide ${idx + 1} up`}
                                disabled={idx === 0}
                                onClick={() => handleMoveGallerySlide(idx, -1)}
                              >
                                <ChevronUp className="h-4 w-4" aria-hidden="true" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Move slide ${idx + 1} down`}
                                disabled={idx === editingProject.gallery.length - 1}
                                onClick={() => handleMoveGallerySlide(idx, 1)}
                              >
                                <ChevronDown className="h-4 w-4" aria-hidden="true" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Delete slide ${idx + 1}`}
                                onClick={() => handleRemoveGallerySlide(idx)}
                                className="text-zinc-500 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                </div>

                {/* RIGHT COLUMN (4 COLS) — STICKY ON DESKTOP */}
                <div className="space-y-6 lg:sticky lg:top-20 lg:col-span-4 lg:self-start">
                  <Card className="p-6">
                    <h2 className="text-base font-semibold text-zinc-950">
                      Visibility &amp; Layout
                    </h2>
                    <div className="mt-5 space-y-4">
                      <div className="flex items-center justify-between rounded-lg border border-zinc-200 p-3">
                        <div>
                          <p className="text-sm font-medium text-zinc-950">Published</p>
                          <p className="text-xs text-zinc-500">Visible on live portfolio</p>
                        </div>
                        <Switch
                          checked={editingProject.published}
                          onCheckedChange={(val) =>
                            setEditingProject({ ...editingProject, published: val })
                          }
                          aria-label="Toggle published"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="proj-category">Category</Label>
                        <select
                          id="proj-category"
                          value={editingProject.category}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              category: e.target.value as ProjectCategory,
                            })
                          }
                          className="h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-900 shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950"
                        >
                          <option value="uiux">UI/UX Systems</option>
                          <option value="brand">Brand &amp; Packaging</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="proj-category-label">Category Label</Label>
                        <Input
                          id="proj-category-label"
                          value={editingProject.categoryLabel}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              categoryLabel: e.target.value,
                            })
                          }
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="proj-grid-span">Grid Span</Label>
                        <select
                          id="proj-grid-span"
                          value={editingProject.gridSpan}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              gridSpan: e.target.value as GridSpan,
                            })
                          }
                          className="h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-900 shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950"
                        >
                          <option value="full">Full-Width (12 Cols)</option>
                          <option value="wide">Wide (7 Cols)</option>
                          <option value="narrow">Narrow (5 Cols)</option>
                          <option value="third">Portrait (4 Cols)</option>
                        </select>
                      </div>
                    </div>
                  </Card>

                  <Card className="p-6">
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-semibold text-zinc-950">Color System</h2>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setEditingProject((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  colors: [
                                    ...prev.colors,
                                    { name: 'New Swatch', hex: '#18181B' },
                                  ],
                                }
                              : null
                          )
                        }
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add
                      </Button>
                    </div>

                    <div className="mt-4 space-y-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="proj-accent-hex">Card Accent Color</Label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            aria-label="Pick card accent color"
                            value={editingProject.accentColor}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                accentColor: e.target.value,
                              })
                            }
                            className="h-9 w-11 cursor-pointer rounded-md border border-zinc-200 p-0.5"
                          />
                          <Input
                            id="proj-accent-hex"
                            value={editingProject.accentColor}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                accentColor: e.target.value,
                              })
                            }
                            className="font-mono"
                          />
                        </div>
                      </div>

                      <div className="h-px w-full bg-zinc-200" />

                      <div className="space-y-2">
                        <Label>Case Study Swatches</Label>
                        {editingProject.colors.map((color, idx) => (
                          <div key={idx} className="flex items-center gap-1.5">
                            <input
                              type="color"
                              aria-label={`Pick color for ${color.name || `swatch ${idx + 1}`}`}
                              value={color.hex}
                              onChange={(e) => {
                                const val = e.target.value;
                                setEditingProject((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        colors: prev.colors.map((c, i) =>
                                          i === idx ? { ...c, hex: val } : c
                                        ),
                                      }
                                    : null
                                );
                              }}
                              className="h-8 w-8 shrink-0 cursor-pointer rounded border border-zinc-200 p-0.5"
                            />
                            <Input
                              aria-label={`Swatch ${idx + 1} name`}
                              value={color.name}
                              onChange={(e) => {
                                const val = e.target.value;
                                setEditingProject((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        colors: prev.colors.map((c, i) =>
                                          i === idx ? { ...c, name: val } : c
                                        ),
                                      }
                                    : null
                                );
                              }}
                              className="h-8 text-xs"
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label={`Remove swatch ${color.name}`}
                              onClick={() =>
                                setEditingProject((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        colors: prev.colors.filter((_, i) => i !== idx),
                                      }
                                    : null
                                )
                              }
                            >
                              <X className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </Card>
                </div>
              </div>
            </form>
          )}

          {/* TAB 3: SITE SETTINGS */}
          {cmsTab === 'settings' && (
            <div className="max-w-2xl space-y-6">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                  Site Settings
                </h1>
                <p className="mt-1 text-sm text-zinc-500">
                  Update your public portfolio hero text, availability badge, and contact email.
                </p>
              </div>

              <Card className="p-6">
                <form onSubmit={handleSaveSettings} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="settings-badge">Availability Badge</Label>
                    <Input
                      id="settings-badge"
                      value={settingsDraft.availabilityBadge}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          availabilityBadge: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="settings-headline">Hero Headline</Label>
                    <Input
                      id="settings-headline"
                      value={settingsDraft.heroHeadline}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, heroHeadline: e.target.value })
                      }
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="settings-subtitle">Hero Subtitle</Label>
                    <Textarea
                      id="settings-subtitle"
                      rows={3}
                      value={settingsDraft.heroSubtitle}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, heroSubtitle: e.target.value })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="settings-email">Contact Email</Label>
                      <Input
                        id="settings-email"
                        type="email"
                        value={settingsDraft.contactEmail}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, contactEmail: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="settings-exp">Experience Years Stat</Label>
                      <Input
                        id="settings-exp"
                        value={settingsDraft.experienceYears}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            experienceYears: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSettingsDraft(siteSettings);
                        toast.info('Reverted unsaved settings');
                      }}
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset Changes
                    </Button>
                    <Button type="submit" disabled={isSavingSettings}>
                      {isSavingSettings ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Saving...
                        </>
                      ) : (
                        'Save Settings'
                      )}
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          )}
        </main>
      </div>

      {/* DELETE PROJECT ALERT DIALOG */}
      <AlertDialog
        open={Boolean(deleteConfirmId)}
        onOpenChange={(open) => {
          if (!open) setDeleteConfirmId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete project?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The project and its uploaded Storage images will be
              permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteConfirmId && handleDeleteProject(deleteConfirmId)}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Delete Project
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
