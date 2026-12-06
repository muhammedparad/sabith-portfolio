import { useEffect, useRef } from 'react';
import { portfolioConfig as defaultConfig } from '../data/portfolio';
import { usePortfolio } from '../data/portfolioContext';
import { FloatingStickers } from '../components/FloatingStickers';
import { HeroMarqueeCanvas } from '../components/HeroMarqueeCanvas';
import { Navbar } from '../components/Navbar';

export function HeroSection() {
  const { config } = usePortfolio();
  const { brand, profile, stickers } = config;
  const heroRef = useRef<HTMLElement | null>(null);
  const portraitWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const portraitWrap = portraitWrapRef.current;
    if (!hero || !portraitWrap) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let scrollY = window.scrollY;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = hero.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      targetX = nx * 18;
      targetY = ny * 12;
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    const onScroll = () => {
      scrollY = window.scrollY;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      const scrollParallax = Math.min(80, Math.max(0, scrollY * 0.14));
      portraitWrap.style.transform = `translate3d(${currentX.toFixed(2)}px, ${(currentY + scrollParallax).toFixed(2)}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    hero.addEventListener('pointermove', onPointerMove, { passive: true });
    hero.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      hero.removeEventListener('pointermove', onPointerMove);
      hero.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={heroRef}
      id="hero"
      className="hero-section"
      aria-label={brand.name}
    >
      <h1 className="sr-only">
        {brand.name} — {brand.professionalTitle}
      </h1>

      <HeroMarqueeCanvas text={brand.marqueeText} />

      <div ref={portraitWrapRef} className="hero-portrait-stage">
        <img
          src={profile.portraitUrl}
          alt={profile.portraitAlt}
          className="mdl-portrait"
          width={1122}
          height={1402}
          decoding="async"
          onError={(e) => {
            const img = e.currentTarget;
            if (img.src !== defaultConfig.profile.portraitUrl) {
              img.src = defaultConfig.profile.portraitUrl;
            }
          }}
          draggable={false}
        />
      </div>

      <FloatingStickers stickers={stickers} containerRef={heroRef} />

      <Navbar />
    </section>
  );
}
