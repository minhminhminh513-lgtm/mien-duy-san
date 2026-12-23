import { useMemo } from 'react';

interface SparkleOverlayProps {
  density?: 'medium' | 'high';
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export default function SparkleOverlay({ density = 'medium' }: SparkleOverlayProps) {
  const stars = useMemo(() => {
    const count = density === 'high' ? 30 : 20;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${Math.round(seededRand(i + 1) * 96 + 2)}%`,
      top: `${Math.round(seededRand(i + 37) * 92 + 4)}%`,
      size: 6 + Math.round(seededRand(i + 71) * 12),
      dur: `${(2.0 + seededRand(i + 113) * 2.6).toFixed(2)}s`,
      delay: `${(seededRand(i + 157) * 3.2).toFixed(2)}s`,
      color: i % 3 === 0 ? '#FEF08A' : i % 3 === 1 ? '#FBBF24' : '#FFFFFF',
    }));
  }, [density]);

  const motes = useMemo(() => {
    const count = density === 'high' ? 18 : 12;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${Math.round(seededRand(i + 211) * 94 + 3)}%`,
      bottom: `${Math.round(seededRand(i + 251) * 35)}%`,
      size: 3 + Math.round(seededRand(i + 293) * 5),
      dur: `${(3.6 + seededRand(i + 317) * 3.0).toFixed(2)}s`,
      delay: `${(seededRand(i + 353) * 4.0).toFixed(2)}s`,
    }));
  }, [density]);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {stars.map((s) => (
        <svg
          key={s.id}
          viewBox="0 0 24 24"
          className="animate-sparkle-twinkle absolute"
          style={
            {
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              '--dur': s.dur,
              '--delay': s.delay,
              filter: `drop-shadow(0 0 6px ${s.color})`,
            } as React.CSSProperties
          }
        >
          <path
            d="M12 0 L14.8 9.2 L24 12 L14.8 14.8 L12 24 L9.2 14.8 L0 12 L9.2 9.2 Z"
            fill={s.color}
          />
        </svg>
      ))}

      {motes.map((m) => (
        <span
          key={m.id}
          className="animate-sparkle-rise absolute rounded-full bg-amber-200/80"
          style={
            {
              left: m.left,
              bottom: m.bottom,
              width: m.size,
              height: m.size,
              '--dur': m.dur,
              '--delay': m.delay,
              boxShadow: '0 0 8px 2px rgba(251, 191, 36, 0.55)',
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
