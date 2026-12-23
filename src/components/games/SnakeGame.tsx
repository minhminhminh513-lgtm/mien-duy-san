import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { SnakeDifficulty } from '../../types/game';
import { sound } from '../../lib/audio';

interface Point {
  x: number;
  y: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

type Phase = 'TITLE' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

interface SnakeGameProps {
  bestScore: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onGameEnd: (score: number) => void;
}

const GRID_SIZE = 20;
const CANVAS_PX = 560;
const CELL = CANVAS_PX / GRID_SIZE;

const DIFFICULTY_CONFIG: Record<
  SnakeDifficulty,
  { label: string; baseMs: number; minMs: number; wrapWalls: boolean; obstacles: Point[]; desc: string }
> = {
  easy: {
    label: 'Dễ',
    baseMs: 165,
    minMs: 105,
    wrapWalls: true,
    obstacles: [],
    desc: 'Chậm hơn · xuyên qua tường',
  },
  normal: {
    label: 'Vừa',
    baseMs: 128,
    minMs: 74,
    wrapWalls: false,
    obstacles: [],
    desc: 'Tốc độ chuẩn · tường cứng',
  },
  hard: {
    label: 'Khó',
    baseMs: 96,
    minMs: 58,
    wrapWalls: false,
    obstacles: [
      { x: 5, y: 5 },
      { x: 6, y: 5 },
      { x: 5, y: 6 },
      { x: 14, y: 5 },
      { x: 13, y: 5 },
      { x: 14, y: 6 },
      { x: 5, y: 14 },
      { x: 6, y: 14 },
      { x: 5, y: 13 },
      { x: 14, y: 14 },
      { x: 13, y: 14 },
      { x: 14, y: 13 },
    ],
    desc: 'Nhanh · có khối đá cản đường',
  },
};

const INITIAL_SNAKE: Point[] = [
  { x: 9, y: 10 },
  { x: 8, y: 10 },
  { x: 7, y: 10 },
];

function samePoint(a: Point, b: Point): boolean {
  return a.x === b.x && a.y === b.y;
}

function randomEmptyCell(occupied: Point[]): Point {
  const blocked = new Set(occupied.map((p) => `${p.x},${p.y}`));
  const candidates: Point[] = [];
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (!blocked.has(`${x},${y}`)) {
        candidates.push({ x, y });
      }
    }
  }
  if (candidates.length === 0) return { x: 0, y: 0 };
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export default function SnakeGame({
  bestScore,
  soundEnabled,
  onToggleSound,
  onGameEnd,
}: SnakeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [difficulty, setDifficulty] = useState<SnakeDifficulty>('normal');
  const [phase, setPhase] = useState<Phase>('TITLE');
  const [score, setScore] = useState(0);
  const [apples, setApples] = useState(0);
  const [bonusActive, setBonusActive] = useState(false);

  const stateRef = useRef<{
    snake: Point[];
    dir: Point;
    queue: Point[];
    apple: Point;
    bonus: Point | null;
    bonusTicks: number;
    score: number;
    apples: number;
    particles: Particle[];
    obstacles: Point[];
    wrapWalls: boolean;
    baseMs: number;
    minMs: number;
    phase: Phase;
    lastTick: number;
    accMs: number;
  }>({
    snake: [...INITIAL_SNAKE],
    dir: { x: 1, y: 0 },
    queue: [],
    apple: { x: 14, y: 10 },
    bonus: null,
    bonusTicks: 0,
    score: 0,
    apples: 0,
    particles: [],
    obstacles: DIFFICULTY_CONFIG.normal.obstacles,
    wrapWalls: DIFFICULTY_CONFIG.normal.wrapWalls,
    baseMs: DIFFICULTY_CONFIG.normal.baseMs,
    minMs: DIFFICULTY_CONFIG.normal.minMs,
    phase: 'TITLE',
    lastTick: 0,
    accMs: 0,
  });

  const spawnBurst = useCallback((cell: Point, color: string, count = 14) => {
    const cx = cell.x * CELL + CELL / 2;
    const cy = cell.y * CELL + CELL / 2;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 1.4 + Math.random() * 2.8;
      stateRef.current.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 24 + Math.random() * 14,
        color,
        size: 2.5 + Math.random() * 3,
      });
    }
  }, []);

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const s = stateRef.current;

    // Rich felt checkerboard surface
    for (let y = 0; y < GRID_SIZE; y += 1) {
      for (let x = 0; x < GRID_SIZE; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#0E3B2B' : '#114432';
        ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
      }
    }

    // Subtle border frame when walls are solid
    if (!s.wrapWalls) {
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, CANVAS_PX - 4, CANVAS_PX - 4);
    }

    // Obstacles (Hard mode stone blocks)
    for (const obs of s.obstacles) {
      const px = obs.x * CELL + 2;
      const py = obs.y * CELL + 2;
      const sz = CELL - 4;
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(px, py, sz, sz, 6);
      ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.roundRect(px + 2, py + 2, sz - 4, sz * 0.42, 4);
      ctx.fill();
    }

    // Regular red apple
    const drawApple = (pt: Point, isGolden: boolean) => {
      const cx = pt.x * CELL + CELL / 2;
      const cy = pt.y * CELL + CELL / 2 + 1;
      const r = CELL * 0.36;

      // Soft shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + r * 0.78, r * 0.75, r * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();

      // Body
      ctx.fillStyle = isGolden ? '#F59E0B' : '#E11D48';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Highlight
      ctx.fillStyle = isGolden ? '#FEF3C7' : '#FDA4AF';
      ctx.beginPath();
      ctx.arc(cx - r * 0.3, cy - r * 0.28, r * 0.24, 0, Math.PI * 2);
      ctx.fill();

      // Leaf
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.ellipse(cx + 3, cy - r - 1, 5, 2.5, -0.5, 0, Math.PI * 2);
      ctx.fill();
    };

    drawApple(s.apple, false);

    if (s.bonus) {
      const pulse = 1 + Math.sin(performance.now() * 0.01) * 0.08;
      ctx.save();
      const bx = s.bonus.x * CELL + CELL / 2;
      const by = s.bonus.y * CELL + CELL / 2;
      ctx.translate(bx, by);
      ctx.scale(pulse, pulse);
      ctx.translate(-bx, -by);
      drawApple(s.bonus, true);
      ctx.restore();

      // Tiny countdown arc around bonus apple
      const ratio = Math.max(0, s.bonusTicks / 48);
      ctx.strokeStyle = 'rgba(254, 243, 199, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(bx, by + 1, CELL * 0.45, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();
    }

    // Snake segments
    for (let i = s.snake.length - 1; i >= 0; i -= 1) {
      const seg = s.snake[i];
      const isHead = i === 0;
      const pad = isHead ? 1.5 : 2.5;
      const rx = seg.x * CELL + pad;
      const ry = seg.y * CELL + pad;
      const size = CELL - pad * 2;

      const t = i / Math.max(1, s.snake.length - 1);
      if (isHead) {
        ctx.fillStyle = '#34D399';
      } else {
        ctx.fillStyle = i % 2 === 0 ? '#10B981' : '#059669';
        if (t > 0.72) {
          ctx.fillStyle = '#047857';
        }
      }

      ctx.beginPath();
      ctx.roundRect(rx, ry, size, size, isHead ? 8 : 6);
      ctx.fill();

      // Subtle dorsal sheen
      ctx.fillStyle = isHead ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.09)';
      ctx.beginPath();
      ctx.roundRect(rx + 2, ry + 2, size - 4, size * 0.35, 4);
      ctx.fill();

      // Eyes on head
      if (isHead) {
        const cx = seg.x * CELL + CELL / 2;
        const cy = seg.y * CELL + CELL / 2;
        const dx = s.dir.x;
        const dy = s.dir.y;
        const perpX = -dy;
        const perpY = dx;
        const eyeOffsetFwd = 5;
        const eyeOffsetSide = 5;

        const eyes = [
          { x: cx + dx * eyeOffsetFwd + perpX * eyeOffsetSide, y: cy + dy * eyeOffsetFwd + perpY * eyeOffsetSide },
          { x: cx + dx * eyeOffsetFwd - perpX * eyeOffsetSide, y: cy + dy * eyeOffsetFwd - perpY * eyeOffsetSide },
        ];
        for (const e of eyes) {
          ctx.fillStyle = '#F8FAFC';
          ctx.beginPath();
          ctx.arc(e.x, e.y, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0F172A';
          ctx.beginPath();
          ctx.arc(e.x + dx * 1, e.y + dy * 1, 1.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Particles
    const alive: Particle[] = [];
    for (const p of s.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life += 1;
      if (p.life < p.maxLife) {
        const alpha = 1 - p.life / p.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        alive.push(p);
      }
    }
    s.particles = alive;
  }, []);

  const resetAndStart = useCallback(
    (selectedDifficulty: SnakeDifficulty = difficulty) => {
      const cfg = DIFFICULTY_CONFIG[selectedDifficulty];
      const freshSnake = [...INITIAL_SNAKE];
      const apple = randomEmptyCell([...freshSnake, ...cfg.obstacles]);
      stateRef.current = {
        snake: freshSnake,
        dir: { x: 1, y: 0 },
        queue: [],
        apple,
        bonus: null,
        bonusTicks: 0,
        score: 0,
        apples: 0,
        particles: [],
        obstacles: cfg.obstacles,
        wrapWalls: cfg.wrapWalls,
        baseMs: cfg.baseMs,
        minMs: cfg.minMs,
        phase: 'PLAYING',
        lastTick: performance.now(),
        accMs: 0,
      };
      setScore(0);
      setApples(0);
      setBonusActive(false);
      setPhase('PLAYING');
      sound.click();
      drawFrame();
    },
    [difficulty, drawFrame],
  );

  const togglePause = useCallback(() => {
    const s = stateRef.current;
    if (s.phase === 'PLAYING') {
      s.phase = 'PAUSED';
      setPhase('PAUSED');
      sound.click();
    } else if (s.phase === 'PAUSED') {
      s.phase = 'PLAYING';
      s.lastTick = performance.now();
      setPhase('PLAYING');
      sound.click();
    }
  }, []);

  const queueDirection = useCallback((nextDir: Point) => {
    const s = stateRef.current;
    if (s.phase !== 'PLAYING') return;
    const lastDir = s.queue.length > 0 ? s.queue[s.queue.length - 1] : s.dir;
    if (lastDir.x + nextDir.x === 0 && lastDir.y + nextDir.y === 0) return;
    if (lastDir.x === nextDir.x && lastDir.y === nextDir.y) return;
    if (s.queue.length < 2) {
      s.queue.push(nextDir);
    }
  }, []);

  const stepSimulation = useCallback(() => {
    const s = stateRef.current;
    if (s.queue.length > 0) {
      const candidate = s.queue.shift()!;
      if (!(candidate.x + s.dir.x === 0 && candidate.y + s.dir.y === 0)) {
        s.dir = candidate;
      }
    }

    const head = s.snake[0];
    let nx = head.x + s.dir.x;
    let ny = head.y + s.dir.y;

    if (s.wrapWalls) {
      nx = (nx + GRID_SIZE) % GRID_SIZE;
      ny = (ny + GRID_SIZE) % GRID_SIZE;
    } else if (nx < 0 || nx >= GRID_SIZE || ny < 0 || ny >= GRID_SIZE) {
      s.phase = 'GAME_OVER';
      setPhase('GAME_OVER');
      sound.gameOver();
      onGameEnd(s.score);
      return;
    }

    const nextHead: Point = { x: nx, y: ny };

    const hitObstacle = s.obstacles.some((o) => samePoint(o, nextHead));
    const ateApple = samePoint(nextHead, s.apple);
    const bodyToCheck = ateApple ? s.snake : s.snake.slice(0, s.snake.length - 1);
    const hitSelf = bodyToCheck.some((seg) => samePoint(seg, nextHead));

    if (hitObstacle || hitSelf) {
      s.phase = 'GAME_OVER';
      setPhase('GAME_OVER');
      sound.gameOver();
      onGameEnd(s.score);
      return;
    }

    s.snake.unshift(nextHead);

    let grew = false;
    if (ateApple) {
      grew = true;
      s.score += 10;
      s.apples += 1;
      setScore(s.score);
      setApples(s.apples);
      sound.eat();
      spawnBurst(s.apple, '#FB7185', 14);
      const occupied = [...s.snake, ...s.obstacles, ...(s.bonus ? [s.bonus] : [])];
      s.apple = randomEmptyCell(occupied);

      if (s.apples % 5 === 0 && !s.bonus) {
        s.bonus = randomEmptyCell([...s.snake, ...s.obstacles, s.apple]);
        s.bonusTicks = 48;
        setBonusActive(true);
      }
    }

    if (s.bonus && samePoint(nextHead, s.bonus)) {
      grew = true;
      s.score += 30;
      setScore(s.score);
      sound.bonus();
      spawnBurst(s.bonus, '#FBBF24', 20);
      s.bonus = null;
      s.bonusTicks = 0;
      setBonusActive(false);
    } else if (s.bonus) {
      s.bonusTicks -= 1;
      if (s.bonusTicks <= 0) {
        s.bonus = null;
        setBonusActive(false);
      }
    }

    if (!grew) {
      s.snake.pop();
    }
  }, [onGameEnd, spawnBurst]);

  // Main animation loop
  useEffect(() => {
    let rafId = 0;
    const loop = (now: number) => {
      const s = stateRef.current;
      if (s.phase === 'PLAYING') {
        const dt = Math.min(80, now - (s.lastTick || now));
        s.lastTick = now;
        s.accMs += dt;
        const speedStep = Math.min(10, Math.floor(s.apples / 4));
        const tickMs = Math.max(s.minMs, s.baseMs - speedStep * 6);
        while (s.accMs >= tickMs && s.phase === 'PLAYING') {
          s.accMs -= tickMs;
          stepSimulation();
        }
      }
      drawFrame();
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [drawFrame, stepSimulation]);

  // Keyboard handlers
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
      }
      if (key === ' ') {
        if (stateRef.current.phase === 'TITLE' || stateRef.current.phase === 'GAME_OVER') {
          resetAndStart();
        } else {
          togglePause();
        }
        return;
      }
      if (key === 'enter' && (stateRef.current.phase === 'TITLE' || stateRef.current.phase === 'GAME_OVER')) {
        resetAndStart();
        return;
      }
      if (key === 'arrowup' || key === 'w') queueDirection({ x: 0, y: -1 });
      if (key === 'arrowdown' || key === 's') queueDirection({ x: 0, y: 1 });
      if (key === 'arrowleft' || key === 'a') queueDirection({ x: -1, y: 0 });
      if (key === 'arrowright' || key === 'd') queueDirection({ x: 1, y: 0 });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [queueDirection, resetAndStart, togglePause]);

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const start = touchStartRef.current;
    const t = e.changedTouches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      queueDirection(dx > 0 ? { x: 1, y: 0 } : { x: -1, y: 0 });
    } else {
      queueDirection(dy > 0 ? { x: 0, y: 1 } : { x: 0, y: -1 });
    }
    touchStartRef.current = null;
  };

  const phaseText =
    phase === 'PLAYING'
      ? 'Đang chơi'
      : phase === 'PAUSED'
        ? 'Tạm dừng'
        : phase === 'GAME_OVER'
          ? 'Kết thúc'
          : 'Sẵn sàng';

  const displayBest = Math.max(bestScore, score);

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-10 animate-soft-enter">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <p className="text-sm text-slate-400">Trò chơi tốc độ · Một người chơi</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            Rắn săn mồi
          </h1>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-xs text-slate-400">Điểm hiện tại</p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-amber-400">{score}</p>
          </div>
          <div className="h-9 w-px bg-slate-800" aria-hidden="true" />
          <div className="text-right">
            <p className="text-xs text-slate-400">Kỷ lục</p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-slate-100">{displayBest}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,560px)_1fr] lg:items-start">
        {/* Game Board */}
        <div className="relative mx-auto w-full max-w-[560px]">
          <div className="overflow-hidden rounded-2xl border border-emerald-900/70 bg-[#0A2C20] shadow-2xl">
            <canvas
              ref={canvasRef}
              width={CANVAS_PX}
              height={CANVAS_PX}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="block aspect-square w-full touch-none select-none"
              aria-label="Bàn chơi rắn săn mồi"
            />
          </div>

          {/* Overlays for non-playing states */}
          {phase === 'TITLE' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-[#0A1612]/78 p-6 text-center backdrop-blur-[2px]">
              <h2 className="text-2xl font-bold text-slate-50 sm:text-3xl">Sẵn sàng bắt đầu?</h2>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-300">
                Ăn táo đỏ để ghi 10 điểm và săn táo vàng để nhận thêm 30 điểm trước khi hết giờ.
              </p>
              <button
                type="button"
                onClick={() => resetAndStart()}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                Bắt đầu chơi
              </button>
            </div>
          )}

          {phase === 'PAUSED' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-[#0A1612]/80 p-6 text-center backdrop-blur-[2px]">
              <h2 className="text-2xl font-bold text-slate-50">Đang tạm dừng</h2>
              <p className="mt-2 text-sm text-slate-300">Nhấn phím Space hoặc nút bên dưới để tiếp tục.</p>
              <button
                type="button"
                onClick={togglePause}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                Tiếp tục
              </button>
            </div>
          )}

          {phase === 'GAME_OVER' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-[#0A1612]/85 p-6 text-center backdrop-blur-[3px]">
              <p className="text-sm font-medium text-rose-400">Trò chơi kết thúc</p>
              <h2 className="mt-1 font-mono text-4xl font-bold tabular-nums text-slate-50">{score} điểm</h2>
              <p className="mt-2 text-sm text-slate-300">
                Đã ăn {apples} quả táo · Kỷ lục {displayBest} điểm
              </p>
              <button
                type="button"
                onClick={() => resetAndStart()}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Chơi lại
              </button>
            </div>
          )}
        </div>

        {/* Control Rail */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-5">
            <div className="text-sm text-slate-300">
              <span>Trạng thái: </span>
              <strong className="font-semibold text-slate-50">{phaseText}</strong>
              {bonusActive && (
                <>
                  <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
                  <span className="text-amber-400">Táo vàng đang xuất hiện (+30)</span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={onToggleSound}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-3.5 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4 text-emerald-400" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
              {soundEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}
            </button>
          </div>

          <div>
            <p className="mb-2.5 text-sm font-medium text-slate-200">Độ khó</p>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-900/90 p-1">
              {(['easy', 'normal', 'hard'] as SnakeDifficulty[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setDifficulty(lvl);
                    if (phase !== 'TITLE') {
                      resetAndStart(lvl);
                    } else {
                      stateRef.current.obstacles = DIFFICULTY_CONFIG[lvl].obstacles;
                      stateRef.current.wrapWalls = DIFFICULTY_CONFIG[lvl].wrapWalls;
                      stateRef.current.baseMs = DIFFICULTY_CONFIG[lvl].baseMs;
                      stateRef.current.minMs = DIFFICULTY_CONFIG[lvl].minMs;
                      drawFrame();
                    }
                  }}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    difficulty === lvl
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-slate-50'
                  }`}
                >
                  {DIFFICULTY_CONFIG[lvl].label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-400">{DIFFICULTY_CONFIG[difficulty].desc}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            {phase === 'PLAYING' || phase === 'PAUSED' ? (
              <button
                type="button"
                onClick={togglePause}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-slate-800 px-5 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-700 whitespace-nowrap"
              >
                {phase === 'PAUSED' ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                {phase === 'PAUSED' ? 'Tiếp tục' : 'Tạm dừng'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => resetAndStart()}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
              >
                <Play className="h-4 w-4" />
                Bắt đầu
              </button>
            )}
            <button
              type="button"
              onClick={() => resetAndStart()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              Chơi lại
            </button>
          </div>

          {/* Stats summary */}
          <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-5">
            <div>
              <p className="text-xs text-slate-400">Số táo đã ăn</p>
              <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-slate-100">{apples}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Độ dài rắn</p>
              <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-slate-100">{3 + apples}</p>
            </div>
          </div>

          {/* On-screen D-pad for touch / quick click */}
          <div className="border-t border-slate-800 pt-5">
            <p className="mb-3 text-xs text-slate-400">Điều khiển (Phím mũi tên, WASD hoặc vuốt trên bàn)</p>
            <div className="mx-auto grid w-44 grid-cols-3 gap-2">
              <div />
              <button
                type="button"
                aria-label="Đi lên"
                onClick={() => queueDirection({ x: 0, y: -1 })}
                className="flex h-12 w-full items-center justify-center rounded-xl border border-slate-700 bg-slate-900/90 text-slate-200 transition-colors hover:bg-slate-800 active:scale-95"
              >
                <ArrowUp className="h-5 w-5" />
              </button>
              <div />
              <button
                type="button"
                aria-label="Đi trái"
                onClick={() => queueDirection({ x: -1, y: 0 })}
                className="flex h-12 w-full items-center justify-center rounded-xl border border-slate-700 bg-slate-900/90 text-slate-200 transition-colors hover:bg-slate-800 active:scale-95"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Đi xuống"
                onClick={() => queueDirection({ x: 0, y: 1 })}
                className="flex h-12 w-full items-center justify-center rounded-xl border border-slate-700 bg-slate-900/90 text-slate-200 transition-colors hover:bg-slate-800 active:scale-95"
              >
                <ArrowDown className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Đi phải"
                onClick={() => queueDirection({ x: 1, y: 0 })}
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
