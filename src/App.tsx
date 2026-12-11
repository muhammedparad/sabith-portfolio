import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AboutFloatingButton } from './components/AboutFloatingButton';
import { BackToTopButton } from './components/BackToTopButton';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Preloader } from './components/Preloader';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { AdminPageSkeleton, CategoryPageSkeleton } from './components/Skeletons';
import { usePortfolio } from './data/portfolioContext';
import { NotFoundPage } from './pages/NotFoundPage';
import { ExperienceSection } from './sections/ExperienceSection';
import { FooterSection } from './sections/FooterSection';
import { HeroSection } from './sections/HeroSection';
import { PortfolioSection } from './sections/PortfolioSection';

const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const CategoryPage = lazy(() =>
  import('./pages/CategoryPage').then((m) => ({ default: m.CategoryPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);

function getCategorySlugFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/work\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function App() {
  const { config } = usePortfolio();
  const [pathname, setPathname] = useState(() => window.location.pathname);

  const navigate = useCallback((to: string) => {
    const [rawPath, hash] = to.split('#');
    const nextPath = rawPath || '/';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', to);
      setPathname(nextPath);
    }

    if (hash) {
      window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const isHome = cleanPath === '/';
  const isAdmin = cleanPath === '/admin';
  const isAbout = cleanPath === '/about';
  const workSlug = getCategorySlugFromPath(pathname);
  const activeCategory = workSlug
    ? (config.categories.find((c) => c.id === workSlug) ?? null)
    : null;
  const isNotFound = !isHome && !isAdmin && !isAbout && !activeCategory;

  useEffect(() => {
    document.documentElement.lang = 'en';
    if (isAdmin) {
      document.title = `Admin — ${config.brand.name}`;
    } else if (isAbout) {
      document.title = `About — ${config.brand.name}`;
    } else if (activeCategory) {
      document.title = `${activeCategory.name} — ${config.brand.name}`;
    } else if (isNotFound) {
      document.title = `404 Not Found — ${config.brand.name}`;
    } else {
      document.title = `${config.brand.name} — Portfolio`;
    }
  }, [activeCategory, isAdmin, isAbout, isNotFound, config.brand.name]);

  if (isAdmin) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<AdminPageSkeleton />}>
          <AdminPage onNavigate={navigate} />
        </Suspense>
      </ErrorBoundary>
    );
  }

  const brandLabel = `${config.brand.initials} ©${config.brand.copyrightYear}`;

  if (isAbout) {
    return (
      <ErrorBoundary>
        <ScrollProgressBar />
        <Preloader label={brandLabel} stickers={config.stickers} />
        <Suspense fallback={<CategoryPageSkeleton />}>
          <AboutPage onNavigate={navigate} />
        </Suspense>
        <BackToTopButton />
      </ErrorBoundary>
    );
  }

  if (isNotFound) {
    return (
      <ErrorBoundary>
        <NotFoundPage onNavigate={navigate} />
      </ErrorBoundary>
    );
  }

  if (activeCategory) {
    return (
      <ErrorBoundary>
        <ScrollProgressBar />
        <Preloader label={brandLabel} stickers={config.stickers} />
        <Suspense fallback={<CategoryPageSkeleton />}>
          <CategoryPage category={activeCategory} onNavigate={navigate} />
        </Suspense>
        <AboutFloatingButton onNavigate={navigate} />
        <BackToTopButton />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <a href="#work" className="mdl-skip-link">
        Skip to portfolio
      </a>
      <ScrollProgressBar />
      <Preloader label={brandLabel} stickers={config.stickers} />
      <HeroSection />
      <PortfolioSection
        onOpenCategory={(category) => navigate(`/work/${category.id}`)}
      />
      <ExperienceSection />
      <FooterSection onNavigate={navigate} />
      <AboutFloatingButton onNavigate={navigate} />
      <BackToTopButton />
    </ErrorBoundary>
  );
}

export default App;
