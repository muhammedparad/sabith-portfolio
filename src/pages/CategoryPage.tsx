import { useState, type CSSProperties } from 'react';
import type { PortfolioCategory } from '../data/portfolio';
import { usePortfolio } from '../data/portfolioContext';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { FooterSection } from '../sections/FooterSection';

function WorkImage({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="mdl-work-img-wrap">
      {!loaded && <div className="mdl-skel mdl-work-img-skel" aria-hidden="true" />}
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
  const { ref: gridRef, visible: gridVisible } = useScrollReveal<HTMLElement>(0.08);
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
        </section>

        <section
          ref={gridRef}
          className={`mdl-cat-works mdl-reveal-group ${gridVisible ? 'is-revealed' : ''}`}
          aria-label={`${category.name} works`}
        >
          <div className="mdl-gallery-grid">
            {category.works.map((work, idx) => (
              <article
                key={work.id}
                className="mdl-work-card mdl-reveal-item"
                style={{ '--reveal-delay': `${idx * 80}ms` } as CSSProperties}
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
                        <span>{work.year}</span>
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
                </div>

                <div className="mdl-work-card-body">
                  <div className="mdl-work-card-row">
                    <h2 className="mdl-work-card-title">{work.title}</h2>
                    <span className="mdl-work-card-client">{work.client}</span>
                  </div>
                  <p className="mdl-work-card-desc">{work.description}</p>
                  <div className="mdl-work-card-tags">
                    {work.tags.map((tag) => (
                      <span key={tag} className="mdl-work-card-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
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

      <FooterSection />
    </div>
  );
}
