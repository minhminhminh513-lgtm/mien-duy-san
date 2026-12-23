import { useState } from 'react';
import { Gamepad2 } from 'lucide-react';

interface GameArtworkProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export default function GameArtwork({
  src,
  alt,
  className = '',
  fallbackTitle = 'Sân Chơi',
}: GameArtworkProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#162336] via-[#0F1B2B] to-[#0D2E25] text-slate-300 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Gamepad2 className="h-10 w-10 text-amber-400/80" aria-hidden="true" />
        <span className="text-sm font-medium text-slate-200">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
