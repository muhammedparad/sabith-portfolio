import { useEffect, useState } from 'react';
import type { PortfolioCategory } from '../data/portfolio';
import { usePortfolio } from '../data/portfolioContext';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { WebGLCarouselCanvas } from '../components/WebGLCarouselCanvas';

interface PortfolioSectionProps {
  onOpenCategory: (category: PortfolioCategory) => void;
}

function formatCounter(num: number): string {
  return num < 10 ? `0${num}` : `${num}`;
}

export function PortfolioSection({ onOpenCategory }: PortfolioSectionProps) {
  const { config } = usePortfolio();
  const { categories, ui } = config;
  const { ref: sectionRef, visible } = useScrollReveal<HTMLElement>(0.15);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isVertical, setIsVertical] = useState(
    typeof window !== 'undefined' ? window.innerWidth >= 1440 : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1440px)');
    const update = () => setIsVertical(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (activeIndex >= categories.length && categories.length > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, categories.length]);

  const total = categories.length;
  if (total === 0) return null;

  const safeIndex = activeIndex % total;
  const activeCategory = categories[safeIndex];

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleOpenActive = () => {
    onOpenCategory(activeCategory);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (
      (isVertical && e.key === 'ArrowDown') ||
      (!isVertical && e.key === 'ArrowRight')
    ) {
      e.preventDefault();
      handleNext();
    } else if (
      (isVertical && e.key === 'ArrowUp') ||
      (!isVertical && e.key === 'ArrowLeft')
    ) {
      e.preventDefault();
      handlePrev();
    }
  };

  const counterEl = (
    <div className="mdl-wc-counter" aria-live="polite">
      <span className="mdl-wc-counter-active">
        {formatCounter(safeIndex + 1)}
      </span>
      <span className="mdl-wc-counter-total"> / {formatCounter(total)}</span>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      id="work"
      className={`mdl-work-section mdl-reveal-group ${visible ? 'is-revealed' : ''}`}
      aria-label={ui.navPortfolio}
      onKeyDown={handleKeyDown}
    >
      <div className="mdl-work-left mdl-reveal-item" style={{ '--reveal-delay': '0ms' } as React.CSSProperties}>
        <h2
          className={`mdl-wc-heading ${
            activeCategory.name.length >= 8 ? 'is-long' : ''
          }`}
        >
          <a
            href={`/work/${activeCategory.id}`}
            className="mdl-wc-title"
            onClick={(e) => {
              e.preventDefault();
              handleOpenActive();
            }}
            aria-label={`${ui.viewCategoryAriaPrefix} ${activeCategory.name}`}
          >
            <span
              key={`${activeCategory.id}-${safeIndex}`}
              className="mdl-wc-title-anim"
            >
              {activeCategory.name}
            </span>
          </a>
        </h2>

        <div className="mdl-wc-controls">
          {isVertical ? (
            <>
              <button
                type="button"
                className="mdl-wc-btn mdl-wc-btn-primary"
                onClick={handleNext}
                aria-label={ui.nextCategoryAria}
              >
                ↓
              </button>
              <button
                type="button"
                className="mdl-wc-btn mdl-wc-btn-outline"
                onClick={handlePrev}
                aria-label={ui.prevCategoryAria}
              >
                ↑
              </button>
              {counterEl}
            </>
          ) : (
            <>
              <button
                type="button"
                className="mdl-wc-btn mdl-wc-btn-outline"
                onClick={handlePrev}
                aria-label={ui.prevCategoryAria}
              >
                ←
              </button>
              {counterEl}
              <button
                type="button"
                className="mdl-wc-btn mdl-wc-btn-primary"
                onClick={handleNext}
                aria-label={ui.nextCategoryAria}
              >
                →
              </button>
            </>
          )}
        </div>
      </div>

      <div className="mdl-work-right mdl-reveal-scale" style={{ '--reveal-delay': '120ms' } as React.CSSProperties}>
        <WebGLCarouselCanvas
          categories={categories}
          activeIndex={safeIndex}
          isVertical={isVertical}
          onChangeIndex={setActiveIndex}
          onSelectActive={handleOpenActive}
        />
      </div>
    </section>
  );
}
