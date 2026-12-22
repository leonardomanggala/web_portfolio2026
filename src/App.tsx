import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Toaster } from 'sonner';
import { auth, isFirebaseConfigured } from '@/lib/firebase';
import { subscribeProjects, subscribeSiteSettings } from '@/lib/projectsService';
import { DEFAULT_SITE_SETTINGS, SEED_PROJECTS } from '@/data/seedProjects';
import type { Project, SiteSettings } from '@/types/portfolio';
import { PublicPortfolio } from '@/components/PublicPortfolio';
import { AdminLogin } from '@/components/AdminLogin';
import { CmsDashboard } from '@/components/CmsDashboard';

type AppRoute = '/' | '/login' | '/admin';

function normalizePath(pathname: string): AppRoute {
  if (pathname === '/login') return '/login';
  if (pathname === '/admin') return '/admin';
  return '/';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => normalizePath(window.location.pathname));
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);

  const [projects, setProjects] = useState<Project[]>(
    isFirebaseConfigured ? [] : SEED_PROJECTS
  );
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
    if (!isFirebaseConfigured || !auth) return;
    const unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    const unsubProjects = subscribeProjects((items) => {
      setProjects(items);
    });
    const unsubSettings = subscribeSiteSettings((settings) => {
      setSiteSettings(settings);
    });
    return () => {
      unsubProjects();
      unsubSettings();
    };
  }, []);

  // Route guard: redirect /admin -> /login if not authenticated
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
        <AdminLogin onNavigate={navigate} />
      ) : route === '/admin' && user ? (
        <CmsDashboard
          projects={projects}
          siteSettings={siteSettings}
          userEmail={user.email || 'admin'}
          onNavigate={navigate}
        />
      ) : (
        <PublicPortfolio
          projects={projects}
          siteSettings={siteSettings}
          isAuthenticated={Boolean(user)}
          onNavigate={navigate}
        />
      )}
      <Toaster position="bottom-right" richColors />
    </>
  );
}
