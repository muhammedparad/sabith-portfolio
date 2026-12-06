import { useEffect, useRef } from 'react';

interface HeroMarqueeCanvasProps {
  text: string;
}

export function HeroMarqueeCanvas({ text }: HeroMarqueeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let offset = 0;
    let lastTime = performance.now();
    let isVisible = true;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const phrase = `${text.toUpperCase()}  `;

    const draw = (now: number) => {
      rafId = 0;
      if (!isVisible || document.hidden) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) {
        rafId = requestAnimationFrame(draw);
        return;
      }

      ctx.clearRect(0, 0, w, h);

      const isMobile = window.innerWidth <= 809.98;
      // Match reference proportions: giant condensed uppercase letters
      // Desktop/Tablet: lower half of hero; Mobile: fills the upper 45% band
      const fontSize = isMobile
        ? Math.max(210, Math.min(h * 0.92, w * 0.85))
        : Math.max(320, Math.min(h * 0.68, w * 0.44));

      ctx.font = `700 ${fontSize}px "League Gothic", "Arial Narrow", sans-serif`;
      const accent =
        getComputedStyle(document.documentElement)
          .getPropertyValue('--color-orange')
          .trim() || '#D9F24D';
      ctx.fillStyle = accent;
      ctx.textBaseline = isMobile ? 'middle' : 'alphabetic';

      const metrics = ctx.measureText(phrase);
      const unitWidth = Math.max(1, metrics.width);

      if (!reducedMotion) {
        offset = (offset + dt * (isMobile ? 72 : 95)) % unitWidth;
      }

      const y = isMobile ? h * 0.56 : h * 0.965;
      let x = -offset;
      while (x < w + unitWidth) {
        ctx.fillText(phrase, x, y);
        x += unitWidth;
      }

      if (!reducedMotion && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const schedule = () => {
      if (!rafId && isVisible && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(draw);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) schedule();
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    const onVisibility = () => {
      if (!document.hidden && isVisible) schedule();
    };
    document.addEventListener('visibilitychange', onVisibility);

    // Wait for League Gothic font before first draw if possible
    document.fonts?.ready.then(() => {
      resize();
      schedule();
    });
    schedule();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      ro.disconnect();
    };
  }, [text]);

  return (
    <div className="hero-marquee-layer" aria-hidden="true">
      <canvas ref={canvasRef} className="hero-marquee-canvas" />
    </div>
  );
}
