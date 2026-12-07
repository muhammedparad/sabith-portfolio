import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import type { PortfolioCategory, WorkPiece } from '../data/portfolio';
import { usePortfolio } from '../data/portfolioContext';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { FooterSection } from '../sections/FooterSection';

function WorkImage({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="mdl-work-img-wrap">
      {!loaded && (
        <div className="mdl-skel mdl-work-img-skel" aria-hidden="true" />
      )}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`mdl-work-card-img ${loaded ? 'is-loaded' : ''}`}
      />
    </div>
  );
}

interface CategoryPageProps {
  category: PortfolioCategory;
  onNavigate: (path: string) => void;
}

export function CategoryPage({ category, onNavigate }: CategoryPageProps) {
  const { config } = usePortfolio();
  const { brand, categories, contact, ui } = config;
  const { ref: gridRef, visible: gridVisible } =
    useScrollReveal<HTMLElement>(0.08);

  const [activeType, setActiveType] = useState<string>('All');
  const [selectedWorkIndex, setSelectedWorkIndex] = useState<number | null>(
    null
  );
  const [isFullscreenZoom, setIsFullscreenZoom] = useState(false);

  // Reset filter & popup when switching categories
  useEffect(() => {
    setActiveType('All');
    setSelectedWorkIndex(null);
    setIsFullscreenZoom(false);
  }, [category.id]);

  const workTypes = useMemo(() => {
    const types = new Set<string>();
    category.works.forEach((w) => {
      const t = w.type?.trim();
      if (t) types.add(t);
    });
    return ['All', ...Array.from(types)];
  }, [category.works]);

  const filteredWorks = useMemo(() => {
    if (activeType === 'All') return category.works;
    return category.works.filter(
      (w) => (w.type?.trim() || '').toLowerCase() === activeType.toLowerCase()
    );
  }, [category.works, activeType]);

  const selectedWork: WorkPiece | null =
    selectedWorkIndex !== null ? (filteredWorks[selectedWorkIndex] ?? null) : null;

  useEffect(() => {
    if (!selectedWork) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFullscreenZoom) {
          setIsFullscreenZoom(false);
        } else {
          setSelectedWorkIndex(null);
        }
      } else if (e.key === 'ArrowRight' && filteredWorks.length > 1) {
        setSelectedWorkIndex((prev) =>
          prev === null ? 0 : (prev + 1) % filteredWorks.length
        );
      } else if (e.key === 'ArrowLeft' && filteredWorks.length > 1) {
        setSelectedWorkIndex((prev) =>
          prev === null
            ? 0
            : (prev - 1 + filteredWorks.length) % filteredWorks.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedWork, filteredWorks.length, isFullscreenZoom]);

  const currentIdx = categories.findIndex((c) => c.id === category.id);
  const prevCategory =
    categories[(currentIdx - 1 + categories.length) % categories.length];
  const nextCategory = categories[(currentIdx + 1) % categories.length];

  return (
    <div className="mdl-cat-page">
      <header className="mdl-cat-topbar">
        <a
          href="/"
          className="mdl-brand"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
        >
          {brand.initials} ©{brand.copyrightYear}
        </a>

        <div className="mdl-cat-topbar-actions">
          <a
            href="/#work"
            className="mdl-nav-link"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/#work');
            }}
          >
            ← Back to {ui.navPortfolio}
          </a>
          <a href={`mailto:${contact.email}`} className="mdl-nav-cta">
            {ui.navCta}
          </a>
        </div>
      </header>

      <main className="mdl-cat-main">
        <section className="mdl-cat-hero">
          <span className="mdl-gallery-meta">
            {category.subtitle} · 0{category.works.length} WORKS
          </span>
          <h1 className="mdl-cat-title">{category.name}</h1>
          <p className="mdl-cat-desc">{category.description}</p>

          {workTypes.length > 1 && (
            <div
              className="mdl-filter-pills"
              role="tablist"
              aria-label={`Filter ${category.name} by type`}
            >
              {workTypes.map((typeLabel) => (
                <button
                  key={typeLabel}
                  type="button"
                  role="tab"
                  aria-selected={activeType === typeLabel}
                  className={`mdl-filter-pill ${
                    activeType === typeLabel ? 'is-active' : ''
                  }`}
                  onClick={() => {
                    setActiveType(typeLabel);
                    setSelectedWorkIndex(null);
                  }}
                >
                  {typeLabel}
                </button>
              ))}
            </div>
          )}
        </section>

        <section
          ref={gridRef}
          className={`mdl-cat-works mdl-reveal-group ${
            gridVisible ? 'is-revealed' : ''
          }`}
          aria-label={`${category.name} works`}
        >
          <div className="mdl-gallery-grid">
            {filteredWorks.map((work, idx) => (
              <article
                key={work.id}
                className="mdl-work-card mdl-reveal-item"
                style={{ '--reveal-delay': `${idx * 80}ms` } as CSSProperties}
              >
                <button
                  type="button"
                  className="mdl-work-card-trigger"
                  onClick={() => setSelectedWorkIndex(idx)}
                  aria-label={`Open ${work.title}`}
                >
                  <div
                    className="mdl-work-card-visual"
                    style={{
                      backgroundColor: work.surfaceColor,
                      color: work.textColor,
                    }}
                  >
                    {work.image ? (
                      <WorkImage src={work.image} alt={work.title} />
                    ) : (
                      <div className="mdl-work-card-artwork">
                        <div className="mdl-work-card-artwork-top">
                          <span>0{idx + 1}</span>
                          <span>{work.type ? `${work.type} · ${work.year}` : work.year}</span>
                        </div>
                        <div
                          className="mdl-work-card-artwork-block"
                          style={{
                            backgroundColor: work.accentColor,
                            color:
                              work.accentColor === '#D9F24D'
                                ? '#181311'
                                : '#F5F0E6',
                          }}
                        >
                          <span>{work.title}</span>
                        </div>
                        <div className="mdl-work-card-artwork-swatches">
                          <span style={{ backgroundColor: work.accentColor }} />
                          <span style={{ backgroundColor: work.textColor }} />
                          <span style={{ backgroundColor: '#00AEEF' }} />
                          <span style={{ backgroundColor: '#EC008C' }} />
                        </div>
                      </div>
                    )}
                    <span className="mdl-view-larger-pill" aria-hidden="true">
                      <span>View larger</span>
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="15 3 21 3 21 9" />
                        <polyline points="9 21 3 21 3 15" />
                        <line x1="21" y1="3" x2="14" y2="10" />
                        <line x1="3" y1="21" x2="10" y2="14" />
                      </svg>
                    </span>
                  </div>

                  <div className="mdl-work-card-body">
                    <div className="mdl-work-card-row">
                      <h2 className="mdl-work-card-title">{work.title}</h2>
                      <span className="mdl-work-card-client">
                        {work.client}
                      </span>
                    </div>
                    <p className="mdl-work-card-desc">{work.description}</p>
                    <div className="mdl-work-card-tags">
                      {work.type && (
                        <span className="mdl-work-card-tag is-type">
                          {work.type}
                        </span>
                      )}
                      {work.tags.map((tag) => (
                        <span key={tag} className="mdl-work-card-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </button>
              </article>
            ))}
          </div>
        </section>

        <nav className="mdl-cat-pager" aria-label="Category navigation">
          <a
            href={`/work/${prevCategory.id}`}
            className="mdl-cat-pager-link"
            onClick={(e) => {
              e.preventDefault();
              onNavigate(`/work/${prevCategory.id}`);
            }}
          >
            <span className="mdl-cat-pager-label">← Previous Category</span>
            <span className="mdl-cat-pager-name">{prevCategory.name}</span>
          </a>

          <a
            href={`/work/${nextCategory.id}`}
            className="mdl-cat-pager-link mdl-cat-pager-link-right"
            onClick={(e) => {
              e.preventDefault();
              onNavigate(`/work/${nextCategory.id}`);
            }}
          >
            <span className="mdl-cat-pager-label">Next Category →</span>
            <span className="mdl-cat-pager-name">{nextCategory.name}</span>
          </a>
        </nav>
      </main>

      {selectedWork && (
        <div
          className="mdl-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mdl-lightbox-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedWorkIndex(null);
          }}
        >
          <div className="mdl-lightbox-dialog">
            <div className="mdl-lightbox-topbar">
              <span className="mdl-gallery-meta">
                {category.name}
                {selectedWork.type ? ` · ${selectedWork.type}` : ''} ·{' '}
                {selectedWork.year}
              </span>
              <button
                type="button"
                className="mdl-wc-btn mdl-wc-btn-primary mdl-lightbox-close"
                onClick={() => setSelectedWorkIndex(null)}
                aria-label="Close work popup"
              >
                ✕
              </button>
            </div>

            <div
              className={`mdl-lightbox-visual ${
                isFullscreenZoom ? 'is-zoomed' : ''
              }`}
              style={{
                backgroundColor: selectedWork.surfaceColor,
                color: selectedWork.textColor,
              }}
            >
              {selectedWork.image ? (
                <img
                  src={selectedWork.image}
                  alt={selectedWork.title}
                  className="mdl-lightbox-img"
                />
              ) : (
                <div className="mdl-lightbox-artwork">
                  <div className="mdl-work-card-artwork-top">
                    <span>{selectedWork.client}</span>
                    <span>{selectedWork.year}</span>
                  </div>
                  <div
                    className="mdl-lightbox-artwork-block"
                    style={{
                      backgroundColor: selectedWork.accentColor,
                      color:
                        selectedWork.accentColor === '#D9F24D'
                          ? '#181311'
                          : '#F5F0E6',
                    }}
                  >
                    <span>{selectedWork.title}</span>
                  </div>
                  <div className="mdl-work-card-artwork-swatches">
                    <span style={{ backgroundColor: selectedWork.accentColor }} />
                    <span style={{ backgroundColor: selectedWork.textColor }} />
                    <span style={{ backgroundColor: '#00AEEF' }} />
                    <span style={{ backgroundColor: '#EC008C' }} />
                  </div>
                </div>
              )}

              <button
                type="button"
                className="mdl-view-larger-pill mdl-view-larger-btn"
                onClick={() => setIsFullscreenZoom((prev) => !prev)}
                aria-label={isFullscreenZoom ? 'Exit larger view' : 'View larger'}
              >
                <span>{isFullscreenZoom ? 'Close full view' : 'View larger'}</span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="15 3 21 3 21 9" />
                  <polyline points="9 21 3 21 3 15" />
                  <line x1="21" y1="3" x2="14" y2="10" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </svg>
              </button>
            </div>

            <div className="mdl-lightbox-info">
              <div className="mdl-work-card-row">
                <h2 id="mdl-lightbox-title" className="mdl-lightbox-title">
                  {selectedWork.title}
                </h2>
                <span className="mdl-work-card-client">
                  {selectedWork.client}
                </span>
              </div>
              <p className="mdl-lightbox-desc">{selectedWork.description}</p>
              <div className="mdl-lightbox-footer">
                <div className="mdl-work-card-tags">
                  {selectedWork.type && (
                    <span className="mdl-work-card-tag is-type">
                      {selectedWork.type}
                    </span>
                  )}
                  {selectedWork.tags.map((tag) => (
                    <span key={tag} className="mdl-work-card-tag">
                      {tag}
                    </span>
                  ))}
                </div>

                {filteredWorks.length > 1 && (
                  <div className="mdl-lightbox-nav">
                    <button
                      type="button"
                      className="mdl-admin-btn-ghost"
                      onClick={() =>
                        setSelectedWorkIndex((prev) =>
                          prev === null
                            ? 0
                            : (prev - 1 + filteredWorks.length) %
                              filteredWorks.length
                        )
                      }
                    >
                      ← Prev
                    </button>
                    <button
                      type="button"
                      className="mdl-admin-btn-ghost"
                      onClick={() =>
                        setSelectedWorkIndex((prev) =>
                          prev === null ? 0 : (prev + 1) % filteredWorks.length
                        )
                      }
                    >
                      Next →
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <FooterSection />
    </div>
  );
}
