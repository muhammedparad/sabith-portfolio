import { usePortfolio } from '../data/portfolioContext';
import { FooterSection } from '../sections/FooterSection';

interface NotFoundPageProps {
  onNavigate: (path: string) => void;
}

export function NotFoundPage({ onNavigate }: NotFoundPageProps) {
  const { config } = usePortfolio();

  return (
    <div className="mdl-error-shell">
      <header className="mdl-cat-topbar">
        <a
          href="/"
          className="mdl-brand"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
        >
          {config.brand.initials} ©{config.brand.copyrightYear}
        </a>
        <a
          href="/"
          className="mdl-nav-cta"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
        >
          Back to Home →
        </a>
      </header>

      <main className="mdl-error-page">
        <span className="mdl-admin-badge">ERROR 404 · NOT FOUND</span>
        <h1 className="mdl-error-code">404</h1>
        <p className="mdl-error-desc">
          This page wandered off the grid. Let’s take you back to Sabith’s
          portfolio or explore the latest graphic design works.
        </p>
        <div className="mdl-error-actions">
          <a
            href="/"
            className="mdl-admin-btn-primary"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
          >
            ← Back to Home
          </a>
          <a
            href="/#work"
            className="mdl-admin-btn-ghost"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/#work');
            }}
          >
            Explore Works
          </a>
        </div>
      </main>

      <FooterSection onNavigate={onNavigate} />
    </div>
  );
}
