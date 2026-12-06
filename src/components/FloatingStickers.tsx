import type { RefObject } from 'react';
import { useEffect, useRef, useState } from 'react';
import type { StickerItem } from '../data/portfolio';

interface FloatingStickersProps {
  stickers: StickerItem[];
  containerRef: RefObject<HTMLElement | null>;
}

interface TrailSticker {
  uid: number;
  sticker: StickerItem;
  x: number;
  y: number;
  rotate: number;
}

const MIN_SPAWN_DISTANCE = 52;
const STICKER_LIFETIME_MS = 1050;
const MAX_TRAIL_ITEMS = 18;

export function FloatingStickers({
  stickers,
  containerRef,
}: FloatingStickersProps) {
  const [trail, setTrail] = useState<TrailSticker[]>([]);
  const nextUidRef = useRef(1);
  const stickerIdxRef = useRef(0);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || stickers.length === 0) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reducedMotion) return;

    const spawnAt = (clientX: number, clientY: number, force = false) => {
      const rect = container.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

      const last = lastPosRef.current;
      if (!force && last) {
        const dist = Math.hypot(x - last.x, y - last.y);
        if (dist < MIN_SPAWN_DISTANCE) return;
      }

      lastPosRef.current = { x, y };

      const sticker = stickers[stickerIdxRef.current % stickers.length];
      stickerIdxRef.current += 1;

      const uid = nextUidRef.current++;
      const rotate = Math.round((Math.random() - 0.5) * 30);

      setTrail((prev) => {
        const next = [...prev, { uid, sticker, x, y, rotate }];
        return next.length > MAX_TRAIL_ITEMS
          ? next.slice(next.length - MAX_TRAIL_ITEMS)
          : next;
      });

      window.setTimeout(() => {
        setTrail((prev) => prev.filter((item) => item.uid !== uid));
      }, STICKER_LIFETIME_MS);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      spawnAt(e.clientX, e.clientY, false);
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('a, button')) return;
      spawnAt(e.clientX, e.clientY, true);
    };

    const handlePointerLeave = () => {
      lastPosRef.current = null;
    };

    container.addEventListener('pointermove', handlePointerMove, {
      passive: true,
    });
    container.addEventListener('pointerdown', handlePointerDown, {
      passive: true,
    });
    container.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerdown', handlePointerDown);
      container.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [containerRef, stickers]);

  return (
    <div className="mdl-stickers-layer" aria-hidden="true">
      {trail.map((item) => (
        <div
          key={item.uid}
          className="mdl-sticker-item"
          style={
            {
              left: `${item.x}px`,
              top: `${item.y}px`,
              '--rot': `${item.rotate}deg`,
            } as React.CSSProperties
          }
        >
          <img
            src={item.sticker.src}
            alt={item.sticker.alt}
            draggable={false}
          />
        </div>
      ))}
    </div>
  );
}
