import { useEffect, useState } from 'react';
import type { StickerItem } from '../data/portfolio';

interface PreloaderProps {
  label: string;
  stickers: StickerItem[];
  minTime?: number;
  swapMs?: number;
  oncePerVisit?: boolean;
}

const SESSION_KEY = 'sabith-loaded';

export function Preloader({
  label,
  stickers,
  minTime = 1400,
  swapMs = 180,
  oncePerVisit = true,
}: PreloaderProps) {
  const [mounted, setMounted] = useState(() => {
    if (!oncePerVisit) return true;
    try {
      return sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const [pct, setPct] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [angle, setAngle] = useState(-6);
  const [exiting, setExiting] = useState(false);

  // Preload sticker images & lock scroll while mounted
  useEffect(() => {
    if (!mounted) return;

    stickers.forEach((s) => {
      const img = new Image();
      img.src = s.src;
    });

    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    return () => {
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [mounted, stickers]);

  // Sticker swap loop (180ms interval, random angle in [-12deg, +12deg])
  useEffect(() => {
    if (!mounted || exiting || stickers.length === 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const interval = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % stickers.length);
      setAngle((Math.random() * 2 - 1) * 12);
    }, Math.max(90, swapMs));

    return () => window.clearInterval(interval);
  }, [mounted, exiting, stickers.length, swapMs]);

  // Progress counter & curtain exit sequence
  useEffect(() => {
    if (!mounted) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let ready = document.readyState === 'complete';
    const onLoad = () => {
      ready = true;
    };
    if (!ready) {
      window.addEventListener('load', onLoad, { once: true });
    }

    const fallbackTimer = window.setTimeout(() => {
      ready = true;
    }, 6000);

    const start = performance.now();
    let current = 0;
    let rafId = 0;
    let holdTimer = 0;
    let unmountTimer = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const doneWaiting = ready && elapsed >= minTime;
      const target = doneWaiting
        ? 100
        : Math.min(90, (elapsed / Math.max(400, minTime)) * 90);

      current = current + (target - current) * (doneWaiting ? 0.18 : 0.08);

      if (doneWaiting && 100 - current < 0.6) {
        setPct(100);
        try {
          if (oncePerVisit) sessionStorage.setItem(SESSION_KEY, '1');
        } catch {
          // ignore storage errors
        }

        holdTimer = window.setTimeout(
          () => {
            setExiting(true);
          },
          reducedMotion ? 0 : 180
        );

        unmountTimer = window.setTimeout(
          () => {
            setMounted(false);
          },
          reducedMotion ? 250 : 1100
        );
        return;
      }

      setPct(Math.floor(current));
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('load', onLoad);
      window.clearTimeout(fallbackTimer);
      window.clearTimeout(holdTimer);
      window.clearTimeout(unmountTimer);
      cancelAnimationFrame(rafId);
    };
  }, [mounted, minTime, oncePerVisit]);

  if (!mounted) return null;

  const formattedPct = String(pct).padStart(3, '0');

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`${label} ${pct}%`}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        overflow: 'hidden',
        padding: 0,
        background: 'var(--color-crimson)',
        color: 'var(--color-orange)',
        pointerEvents: exiting ? 'none' : 'auto',
        transform: exiting ? 'translate3d(0, -100%, 0)' : 'none',
        transition: 'transform 0.9s cubic-bezier(0.77, 0, 0.18, 1)',
        willChange: 'transform',
      }}
    >
      {/* Center Cycling Sticker */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 'clamp(130px, 22vw, 220px)',
            aspectRatio: '1',
            transform: exiting
              ? `rotate(${angle}deg) scale(0.85)`
              : `rotate(${angle}deg) scale(1)`,
            transition: exiting
              ? 'transform 0.6s cubic-bezier(0.77, 0, 0.18, 1)'
              : 'none',
          }}
        >
          {stickers.map((sticker, idx) => (
            <img
              key={sticker.id}
              src={sticker.src}
              alt=""
              draggable={false}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                userSelect: 'none',
                visibility: idx === activeIndex ? 'visible' : 'hidden',
                filter: 'drop-shadow(5px 6px 0 rgba(12, 20, 48, 0.45))',
              }}
            />
          ))}
        </div>
      </div>

      {/* Bottom-Left 000% -> 100% Counter */}
      <div
        style={{
          position: 'absolute',
          left: 'clamp(20px, 3.4vw, 48px)',
          bottom: 'clamp(16px, 3vw, 40px)',
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize: 'clamp(96px, 16vw, 240px)',
          lineHeight: 0.8,
          letterSpacing: '-0.01em',
          fontVariantNumeric: 'tabular-nums',
          color: 'var(--color-orange)',
          userSelect: 'none',
        }}
      >
        {formattedPct}
        <span
          style={{
            fontSize: '0.42em',
            marginLeft: '6px',
          }}
        >
          %
        </span>
      </div>

      {/* Bottom-Right Brand Mark */}
      <div
        style={{
          position: 'absolute',
          right: 'clamp(20px, 3.4vw, 48px)',
          bottom: 'clamp(20px, 3.4vw, 48px)',
          fontFamily: 'var(--font-ui)',
          fontWeight: 600,
          fontSize: '14px',
          letterSpacing: '0.02em',
          textTransform: 'uppercase',
          textAlign: 'right',
          color: 'var(--color-orange)',
          userSelect: 'none',
        }}
      >
        {label}
      </div>
    </div>
  );
}
