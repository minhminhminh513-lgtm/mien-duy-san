import type { GameView } from '../types/game';

interface TopNavProps {
  activeView: GameView;
  onNavigate: (view: GameView) => void;
  onPlayRandom: () => void;
}

const NAV_ITEMS: { id: GameView; label: string }[] = [
  { id: 'home', label: 'Trang chủ' },
  { id: 'snake', label: 'Rắn săn mồi' },
  { id: '2048', label: 'Ghép số' },
  { id: 'caro', label: 'Cờ Caro' },
];

export default function TopNav({ activeView, onNavigate, onPlayRandom }: TopNavProps) {
  return (
    <header className="border-b border-slate-800/80 bg-[#0E1521]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-xl font-bold tracking-tight text-slate-50 transition-colors hover:text-amber-400 whitespace-nowrap shrink-0"
        >
          Sân Chơi
        </button>

        {/* Zone 2: Single-line navigation links */}
        <nav aria-label="Điều hướng chính" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-amber-400 after:absolute after:inset-x-0 after:-bottom-[19px] after:h-0.5 after:bg-amber-400'
                    : 'text-slate-300 hover:text-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <button
          type="button"
          onClick={onPlayRandom}
          className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap shrink-0"
        >
          Chơi ngẫu nhiên
        </button>
      </div>

      {/* Mobile compact nav row */}
      <nav
        aria-label="Điều hướng di động"
        className="flex items-center gap-5 overflow-x-auto border-t border-slate-800/60 px-4 py-2.5 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                active ? 'text-amber-400' : 'text-slate-300'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
