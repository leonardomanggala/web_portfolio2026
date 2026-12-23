import { lazy, Suspense, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { Toaster, toast } from 'sonner';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { subscribeProjects, subscribeSiteSettings } from '@/lib/projectsService';
import { DEFAULT_SITE_SETTINGS, SEED_PROJECTS } from '@/data/seedProjects';
import type { Project, SiteSettings } from '@/types/portfolio';
import { PublicPortfolio } from '@/components/PublicPortfolio';

const AdminLogin = lazy(() =>
  import('@/components/AdminLogin').then((m) => ({ default: m.AdminLogin }))
);
const CmsDashboard = lazy(() =>
  import('@/components/CmsDashboard').then((m) => ({ default: m.CmsDashboard }))
);

type AppRoute = '/' | '/login' | '/admin';

function normalizePath(pathname: string): AppRoute {
  if (pathname === '/login') return '/login';
  if (pathname === '/admin') return '/admin';
  return '/';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => normalizePath(window.location.pathname));
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);

  const [projects, setProjects] = useState<Project[]>(
    isSupabaseConfigured ? [] : SEED_PROJECTS
  );
  const [isLoadingProjects, setIsLoadingProjects] = useState(isSupabaseConfigured);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  const navigate = (path: AppRoute) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(path);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  useEffect(() => {
    const handlePopState = () => {
      setRoute(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setAuthReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthReady(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const unsubProjects = subscribeProjects(
      (items) => {
        setProjects(items);
        setIsLoadingProjects(false);
      },
      (error) => {
        setIsLoadingProjects(false);
        toast.error(`Supabase projects error: ${error.message}`);
      }
    );
    const unsubSettings = subscribeSiteSettings(
      (settings) => {
        setSiteSettings(settings);
      },
      (error) => {
        toast.error(`Supabase settings error: ${error.message}`);
      }
    );
    return () => {
      unsubProjects();
      unsubSettings();
    };
  }, []);

  useEffect(() => {
    if (authReady && route === '/admin' && !user) {
      navigate('/login');
    }
  }, [authReady, route, user]);

  if (!authReady && (route === '/admin' || route === '/login')) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] text-sm text-zinc-500">
        Checking authentication...
      </div>
    );
  }

  return (
    <>
      {route === '/login' ? (
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500">
              Loading sign in...
            </div>
          }
        >
          <AdminLogin onNavigate={navigate} />
        </Suspense>
      ) : route === '/admin' && user ? (
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500">
              Loading CMS...
            </div>
          }
        >
          <CmsDashboard
            projects={projects}
            siteSettings={siteSettings}
            userEmail={user.email || 'admin'}
            onNavigate={navigate}
          />
        </Suspense>
      ) : (
        <PublicPortfolio
          projects={projects}
          isLoadingProjects={isLoadingProjects}
          siteSettings={siteSettings}
          isAuthenticated={Boolean(user)}
          onNavigate={navigate}
        />
      )}
      <Toaster position="bottom-right" richColors />
    </>
  );
}
