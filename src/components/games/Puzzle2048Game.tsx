import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  RotateCcw,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { sound } from '../../lib/audio';

type Grid = number[][];
type Direction = 'up' | 'down' | 'left' | 'right';

interface Snapshot {
  grid: Grid;
  score: number;
  moves: number;
}

interface Puzzle2048GameProps {
  bestScore: number;
  bestTile: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onProgress: (score: number, maxTile: number, gameEnded: boolean) => void;
}

const SIZE = 4;

const TILE_STYLES: Record<number, string> = {
  2: 'bg-[#F5EFE6] text-[#1E293B]',
  4: 'bg-[#EAE0CE] text-[#1E293B]',
  8: 'bg-[#F5A863] text-[#111827]',
  16: 'bg-[#EA7B52] text-white',
  32: 'bg-[#DF5B4E] text-white',
  64: 'bg-[#C93E43] text-white',
  128: 'bg-[#3D8B8E] text-white',
  256: 'bg-[#2C7278] text-white',
  512: 'bg-[#1D5D66] text-white',
  1024: 'bg-[#D97706] text-white',
  2048: 'bg-[#F59E0B] text-[#0F172A] shadow-[0_0_24px_rgba(245,158,11,0.45)]',
};

function createEmptyGrid(): Grid {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

function cloneGrid(grid: Grid): Grid {
  return grid.map((row) => [...row]);
}

function maxTileOf(grid: Grid): number {
  let max = 0;
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      if (grid[r][c] > max) max = grid[r][c];
    }
  }
  return max;
}

function addRandomTile(grid: Grid): { grid: Grid; spawned: { r: number; c: number } | null } {
  const next = cloneGrid(grid);
  const empty: { r: number; c: number }[] = [];
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      if (next[r][c] === 0) empty.push({ r, c });
    }
  }
  if (empty.length === 0) return { grid: next, spawned: null };
  const pick = empty[Math.floor(Math.random() * empty.length)];
  next[pick.r][pick.c] = Math.random() < 0.9 ? 2 : 4;
  return { grid: next, spawned: pick };
}

function initGame(): { grid: Grid; spawned: { r: number; c: number } | null } {
  const first = addRandomTile(createEmptyGrid());
  return addRandomTile(first.grid);
}

function slideLine(line: number[]): {
  line: number[];
  gain: number;
  mergedIndices: number[];
  maxMerged: number;
} {
  const nonZero = line.filter((v) => v !== 0);
  const result: number[] = [];
  const mergedIndices: number[] = [];
  let gain = 0;
  let maxMerged = 0;

  let i = 0;
  while (i < nonZero.length) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const val = nonZero[i] * 2;
      result.push(val);
      mergedIndices.push(result.length - 1);
      gain += val;
      if (val > maxMerged) maxMerged = val;
      i += 2;
    } else {
      result.push(nonZero[i]);
      i += 1;
    }
  }
  while (result.length < SIZE) result.push(0);
  return { line: result, gain, mergedIndices, maxMerged };
}

function performMove(grid: Grid, dir: Direction): {
  grid: Grid;
  moved: boolean;
  gain: number;
  mergedCells: string[];
  maxMerged: number;
} {
  const next = createEmptyGrid();
  let moved = false;
  let gain = 0;
  let maxMerged = 0;
  const mergedCells: string[] = [];

  for (let i = 0; i < SIZE; i += 1) {
    let line: number[] = [];
    if (dir === 'left') {
      line = [...grid[i]];
    } else if (dir === 'right') {
      line = [...grid[i]].reverse();
    } else if (dir === 'up') {
      line = grid.map((row) => row[i]);
    } else {
      line = grid.map((row) => row[i]).reverse();
    }

    const res = slideLine(line);
    gain += res.gain;
    if (res.maxMerged > maxMerged) maxMerged = res.maxMerged;

    const finalLine = dir === 'right' || dir === 'down' ? [...res.line].reverse() : res.line;

    for (let j = 0; j < SIZE; j += 1) {
      if (dir === 'left' || dir === 'right') {
        if (grid[i][j] !== finalLine[j]) moved = true;
        next[i][j] = finalLine[j];
      } else {
        if (grid[j][i] !== finalLine[j]) moved = true;
        next[j][i] = finalLine[j];
      }
    }

    for (const idx of res.mergedIndices) {
      const pos = dir === 'right' || dir === 'down' ? SIZE - 1 - idx : idx;
      if (dir === 'left' || dir === 'right') {
        mergedCells.push(`${i},${pos}`);
      } else {
        mergedCells.push(`${pos},${i}`);
      }
    }
  }

  return { grid: next, moved, gain, mergedCells, maxMerged };
}

function canMove(grid: Grid): boolean {
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      if (grid[r][c] === 0) return true;
      if (c + 1 < SIZE && grid[r][c] === grid[r][c + 1]) return true;
      if (r + 1 < SIZE && grid[r][c] === grid[r + 1][c]) return true;
    }
  }
  return false;
}

export default function Puzzle2048Game({
  bestScore,
  bestTile,
  soundEnabled,
  onToggleSound,
  onProgress,
}: Puzzle2048GameProps) {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [initial] = useState(() => initGame());
  const [grid, setGrid] = useState<Grid>(initial.grid);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [history, setHistory] = useState<Snapshot[]>([]);
  const [spawnKey, setSpawnKey] = useState<string | null>(
    initial.spawned ? `${initial.spawned.r},${initial.spawned.c}` : null,
  );
  const [mergedKeys, setMergedKeys] = useState<Set<string>>(new Set());
  const [gameOver, setGameOver] = useState(false);
  const [won2048, setWon2048] = useState(false);
  const [continued, setContinued] = useState(false);
  const [animNonce, setAnimNonce] = useState(0);

  const handleMove = useCallback(
    (dir: Direction) => {
      if (gameOver || (won2048 && !continued)) return;
      const result = performMove(grid, dir);
      if (!result.moved) return;

      const added = addRandomTile(result.grid);
      const nextScore = score + result.gain;
      const nextMoves = moves + 1;
      const nextMax = maxTileOf(added.grid);

      setHistory((prev) => [...prev.slice(-4), { grid: cloneGrid(grid), score, moves }]);
      setGrid(added.grid);
      setScore(nextScore);
      setMoves(nextMoves);
      setSpawnKey(added.spawned ? `${added.spawned.r},${added.spawned.c}` : null);
      setMergedKeys(new Set(result.mergedCells));
      setAnimNonce((n) => n + 1);

      if (result.maxMerged > 0) {
        sound.merge(result.maxMerged);
      } else {
        sound.slide();
      }

      const isOver = !canMove(added.grid);
      if (isOver) {
        setGameOver(true);
        sound.gameOver();
      } else if (nextMax >= 2048 && !won2048) {
        setWon2048(true);
        sound.win();
      }

      onProgress(nextScore, nextMax, isOver);
    },
    [continued, gameOver, grid, moves, onProgress, score, won2048],
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setGrid(prev.grid);
    setScore(prev.score);
    setMoves(prev.moves);
    setGameOver(false);
    setSpawnKey(null);
    setMergedKeys(new Set());
    sound.click();
  }, [history]);

  const handleRestart = useCallback(() => {
    const fresh = initGame();
    setGrid(fresh.grid);
    setScore(0);
    setMoves(0);
    setHistory([]);
    setGameOver(false);
    setWon2048(false);
    setContinued(false);
    setSpawnKey(fresh.spawned ? `${fresh.spawned.r},${fresh.spawned.c}` : null);
    setMergedKeys(new Set());
    setAnimNonce((n) => n + 1);
    sound.click();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        e.preventDefault();
      }
      if (k === 'arrowup' || k === 'w') handleMove('up');
      if (k === 'arrowdown' || k === 's') handleMove('down');
      if (k === 'arrowleft' || k === 'a') handleMove('left');
      if (k === 'arrowright' || k === 'd') handleMove('right');
      if (k === 'z' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleMove, handleUndo]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const t = e.changedTouches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 28 && Math.abs(dy) < 28) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      handleMove(dx > 0 ? 'right' : 'left');
    } else {
      handleMove(dy > 0 ? 'down' : 'up');
    }
    touchStartRef.current = null;
  };

  const currentBest = Math.max(bestScore, score);
  const currentMaxTile = maxTileOf(grid);
  const recordTile = Math.max(bestTile, currentMaxTile);

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-10 animate-soft-enter">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <p className="text-sm text-slate-400">Giải đố trượt ô · Một người chơi</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            Ghép số 2048
          </h1>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-xs text-slate-400">Điểm</p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-amber-400">{score}</p>
          </div>
          <div className="h-9 w-px bg-slate-800" aria-hidden="true" />
          <div className="text-right">
            <p className="text-xs text-slate-400">Kỷ lục</p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-slate-100">{currentBest}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,500px)_1fr] lg:items-start">
        {/* 2048 Board */}
        <div className="relative mx-auto w-full max-w-[500px]">
          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="grid aspect-square w-full touch-none select-none grid-cols-4 gap-3 rounded-2xl border border-slate-700/80 bg-[#1B2536] p-3 shadow-2xl sm:gap-3.5 sm:p-3.5"
            role="grid"
            aria-label="Bảng ghép số 2048"
          >
            {grid.map((row, r) =>
              row.map((val, c) => {
                const key = `${r},${c}`;
                const isSpawn = spawnKey === key;
                const isMerged = mergedKeys.has(key);
                const tileClass =
                  val === 0
                    ? 'bg-[#263349]'
                    : TILE_STYLES[val] ?? 'bg-[#1E293B] text-amber-300 ring-1 ring-amber-400/50';
                const fontSize =
                  val >= 1024
                    ? 'text-2xl sm:text-3xl'
                    : val >= 128
                      ? 'text-3xl sm:text-4xl'
                      : 'text-3xl sm:text-[2.5rem]';

                return (
                  <div
                    key={val === 0 ? key : `${key}-${animNonce}-${val}`}
                    className={`flex aspect-square items-center justify-center rounded-xl font-mono font-bold tabular-nums transition-colors ${tileClass} ${fontSize} ${
                      isSpawn ? 'animate-tile-pop' : isMerged ? 'animate-tile-merge' : ''
                    }`}
                  >
                    {val > 0 ? val : ''}
                  </div>
                );
              }),
            )}
          </div>

          {won2048 && !continued && (
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-[#0E1521]/85 p-6 text-center backdrop-blur-[3px]">
              <p className="text-sm font-medium text-amber-400">Chúc mừng bạn</p>
              <h2 className="mt-1 font-mono text-4xl font-bold tabular-nums text-slate-50">Đạt 2048</h2>
              <p className="mt-2 text-sm text-slate-300">
                Bạn hoàn thành sau {moves} lượt với {score} điểm.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setContinued(true);
                    sound.click();
                  }}
                  className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
                >
                  Chơi tiếp
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="rounded-lg border border-slate-600 px-5 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:bg-slate-800 whitespace-nowrap"
                >
                  Chơi lại
                </button>
              </div>
            </div>
          )}

          {gameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-[#0E1521]/88 p-6 text-center backdrop-blur-[3px]">
              <p className="text-sm font-medium text-rose-400">Hết nước đi</p>
              <h2 className="mt-1 font-mono text-4xl font-bold tabular-nums text-slate-50">{score} điểm</h2>
              <p className="mt-2 text-sm text-slate-300">
                Ô cao nhất: {currentMaxTile} · {moves} lượt trượt
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={handleUndo}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-5 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:bg-slate-800 whitespace-nowrap"
                  >
                    <Undo2 className="h-4 w-4" />
                    Đi lại
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
                >
                  <RotateCcw className="h-4 w-4" />
                  Chơi lại
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Control Rail */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-5">
            <p className="text-sm leading-relaxed text-slate-300">
              Gộp các ô cùng số bằng phím mũi tên hoặc vuốt trên bảng để tạo ô <strong className="font-mono text-amber-400">2048</strong>.
            </p>
            <button
              type="button"
              onClick={onToggleSound}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-3.5 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4 text-emerald-400" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
              {soundEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-slate-800 px-5 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
            >
              <Undo2 className="h-4 w-4" />
              Hoàn tác ({history.length})
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              Ván mới
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-slate-800 pt-5">
            <div>
              <p className="text-xs text-slate-400">Số lượt</p>
              <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-slate-100">{moves}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Ô lớn nhất</p>
              <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-slate-100">{currentMaxTile}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Kỷ lục ô</p>
              <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-amber-400">{recordTile}</p>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-5">
            <p className="mb-3 text-xs text-slate-400">Điều khiển nhanh</p>
            <div className="mx-auto grid w-44 grid-cols-3 gap-2">
              <div />
              <button
                type="button"
                aria-label="Trượt lên"
                onClick={() => handleMove('up')}
                className="flex h-12 w-full items-center justify-center rounded-xl border border-slate-700 bg-slate-900/90 text-slate-200 transition-colors hover:bg-slate-800 active:scale-95"
              >
                <ArrowUp className="h-5 w-5" />
              </button>
              <div />
              <button
                type="button"
                aria-label="Trượt trái"
                onClick={() => handleMove('left')}
                className="flex h-12 w-full items-center justify-center rounded-xl border border-slate-700 bg-slate-900/90 text-slate-200 transition-colors hover:bg-slate-800 active:scale-95"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Trượt xuống"
                onClick={() => handleMove('down')}
                className="flex h-12 w-full items-center justify-center rounded-xl border border-slate-700 bg-slate-900/90 text-slate-200 transition-colors hover:bg-slate-800 active:scale-95"
              >
                <ArrowDown className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Trượt phải"
                onClick={() => handleMove('right')}
                className="flex h-12 w-full items-center justify-center rounded-xl border border-slate-700 bg-slate-900/90 text-slate-200 transition-colors hover:bg-slate-800 active:scale-95"
              >
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
