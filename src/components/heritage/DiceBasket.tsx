import { useEffect } from 'react';
import { Clock } from 'lucide-react';

interface DiceBasketProps {
  playerName: string;
  playerAvatar: string;
  playerColor: string;
  isBot: boolean;
  dice: [number, number];
  rolling: boolean;
  showResult: boolean;
  countdown: number;
  onRoll: () => void;
}

function Glossy3DDie({ value, rolling }: { value: number; rolling: boolean }) {
  const pips: Record<number, number[]> = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
  };
  const active = new Set(pips[value] ?? [4]);

  return (
    <div
      className={`relative grid h-[88px] w-[88px] grid-cols-3 grid-rows-3 gap-1.5 rounded-[20px] p-3.5 transition-transform ${
        rolling ? 'animate-dice-tumble' : ''
      }`}
      style={{
        background: 'linear-gradient(145deg, #FFFFFF 0%, #FAF3E3 52%, #E6CFA0 100%)',
        boxShadow:
          '0 18px 34px rgba(8, 12, 10, 0.55), 0 6px 0 #9D712B, inset 0 2px 5px rgba(255,255,255,0.95), inset 0 -5px 10px rgba(133, 94, 28, 0.28)',
        border: '2px solid rgba(255, 251, 240, 0.96)',
      }}
      aria-label={`Xúc xắc ${value}`}
    >
      <span
        className="pointer-events-none absolute left-2 top-2 h-5 w-10 rounded-full bg-white/80 blur-[2px]"
        aria-hidden="true"
      />
      {Array.from({ length: 9 }).map((_, idx) => (
        <span key={idx} className="relative z-10 flex items-center justify-center">
          {active.has(idx) && (
            <span
              className="block rounded-full"
              style={{
                width: value === 1 ? 18 : 13.5,
                height: value === 1 ? 18 : 13.5,
                background:
                  value === 1
                    ? 'radial-gradient(circle at 35% 30%, #EF4444 0%, #991B1B 90%)'
                    : 'radial-gradient(circle at 35% 30%, #1E293B 0%, #090D16 92%)',
                boxShadow:
                  'inset 0 2px 3px rgba(0,0,0,0.45), 0 1px 0 rgba(255,255,255,0.8)',
              }}
            />
          )}
        </span>
      ))}
    </div>
  );
}

export default function DiceBasket({
  playerName,
  playerColor,
  isBot,
  dice,
  rolling,
  showResult,
  countdown,
  onRoll,
}: DiceBasketProps) {
  useEffect(() => {
    if (isBot || rolling || showResult) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        onRoll();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isBot, onRoll, rolling, showResult]);

  const total = dice[0] + dice[1];
  const isDouble = dice[0] === dice[1];
  const urgent = !rolling && !showResult && countdown <= 3;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center p-4">
      <div className="pointer-events-auto flex flex-col items-center gap-4">
        {/* Clean, refined turn announcement — NO circular tray or heavy ring */}
        <div
          className="flex items-center gap-3 rounded-xl border border-[#E6BF5E]/55 bg-[#081512]/90 px-5 py-2 shadow-[0_14px_34px_rgba(0,0,0,0.52)]"
        >
          <span
            className="h-3 w-3 shrink-0 rounded-full ring-2 ring-[#F4D986]"
            style={{ backgroundColor: playerColor }}
            aria-hidden="true"
          />
          <p className="font-display text-base font-bold text-[#FBF7EE]">
            Đến lượt của <span className="text-[#F4D986]">{playerName}</span>
            {isBot && <span className="ml-1.5 text-xs font-medium text-sky-300">(Máy)</span>}
          </p>

          {!isBot && !rolling && !showResult && (
            <span
              className={`ml-1 inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-sm font-extrabold tabular-nums ${
                urgent
                  ? 'animate-pulse bg-rose-600 text-white'
                  : 'bg-[#E6BF5E]/20 text-[#F4D986]'
              }`}
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {countdown}s
            </span>
          )}
        </div>

        {/* ONLY the 2 glossy 3D dice floating directly over the village map */}
        <button
          type="button"
          disabled={isBot || rolling || showResult}
          onClick={onRoll}
          aria-label="Ấn để tung 2 xúc xắc"
          className={`flex items-center gap-7 rounded-2xl p-2 focus-visible:outline-none disabled:cursor-default ${
            rolling ? '' : 'transition-transform duration-150 hover:scale-[1.06] active:scale-[0.96]'
          }`}
        >
          <Glossy3DDie value={dice[0]} rolling={rolling} />
          <Glossy3DDie value={dice[1]} rolling={rolling} />
        </button>

        {/* Minimal result / action button */}
        {showResult ? (
          <div className="rounded-xl border border-[#E6BF5E]/55 bg-[#081512]/92 px-6 py-2 text-center shadow-[0_12px_28px_rgba(0,0,0,0.45)]">
            <p className="font-mono text-2xl font-extrabold tabular-nums text-[#F4D986]">
              {dice[0]} + {dice[1]} = {total} bước
            </p>
            {isDouble && (
              <p className="text-xs font-semibold text-emerald-300">
                Tung đôi · Được thêm 1 lượt tung sau Bước 3
              </p>
            )}
          </div>
        ) : !isBot && !rolling ? (
          <button
            type="button"
            onClick={onRoll}
            className="rounded-xl bg-gradient-to-b from-[#F4D986] to-[#C9962B] px-7 py-2.5 text-sm font-extrabold tracking-wide text-[#0A1713] shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-transform hover:scale-[1.04] whitespace-nowrap"
          >
            Tung xúc xắc
          </button>
        ) : (
          <p className="rounded-lg border border-[#E6BF5E]/30 bg-[#081512]/88 px-4 py-1.5 text-xs font-semibold text-[#F4D986]">
            {rolling ? 'Đang tung...' : `Máy ${playerName} đang tung...`}
          </p>
        )}
      </div>
    </div>
  );
}
