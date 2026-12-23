import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Undo2, Volume2, VolumeX } from 'lucide-react';
import type { CaroDifficulty, CaroMode } from '../../types/game';
import { sound } from '../../lib/audio';

type Cell = 0 | 1 | 2; // 0 = empty, 1 = Black (Player 1), 2 = White (Player 2 / Bot)

interface Move {
  r: number;
  c: number;
  player: 1 | 2;
}

interface CaroGameProps {
  wins: number;
  losses: number;
  draws: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onResult: (result: 'win' | 'loss' | 'draw') => void;
}

const BOARD_SIZE = 15;
const DIRS: [number, number][] = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

const DIFF_LABELS: Record<CaroDifficulty, string> = {
  easy: 'Dễ',
  medium: 'Vừa',
  hard: 'Khó',
};

function createBoard(): Cell[][] {
  return Array.from({ length: BOARD_SIZE }, () => Array<Cell>(BOARD_SIZE).fill(0));
}

function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE;
}

function findWinningLine(board: Cell[][], r: number, c: number, player: 1 | 2): [number, number][] | null {
  for (const [dr, dc] of DIRS) {
    const line: [number, number][] = [[r, c]];
    let nr = r + dr;
    let nc = c + dc;
    while (inBounds(nr, nc) && board[nr][nc] === player) {
      line.push([nr, nc]);
      nr += dr;
      nc += dc;
    }
    nr = r - dr;
    nc = c - dc;
    while (inBounds(nr, nc) && board[nr][nc] === player) {
      line.unshift([nr, nc]);
      nr -= dr;
      nc -= dc;
    }
    if (line.length >= 5) {
      return line;
    }
  }
  return null;
}

function scorePattern(count: number, openEnds: number): number {
  if (count >= 5) return 1_000_000;
  if (count === 4 && openEnds === 2) return 100_000;
  if (count === 4 && openEnds === 1) return 14_000;
  if (count === 3 && openEnds === 2) return 6_500;
  if (count === 3 && openEnds === 1) return 650;
  if (count === 2 && openEnds === 2) return 260;
  if (count === 2 && openEnds === 1) return 45;
  if (count === 1 && openEnds === 2) return 12;
  return 0;
}

function evaluateCell(board: Cell[][], r: number, c: number, player: 1 | 2): number {
  let total = 0;
  for (const [dr, dc] of DIRS) {
    let count = 1;
    let openEnds = 0;

    let nr = r + dr;
    let nc = c + dc;
    while (inBounds(nr, nc) && board[nr][nc] === player) {
      count += 1;
      nr += dr;
      nc += dc;
    }
    if (inBounds(nr, nc) && board[nr][nc] === 0) openEnds += 1;

    nr = r - dr;
    nc = c - dc;
    while (inBounds(nr, nc) && board[nr][nc] === player) {
      count += 1;
      nr -= dr;
      nc -= dc;
    }
    if (inBounds(nr, nc) && board[nr][nc] === 0) openEnds += 1;

    total += scorePattern(count, openEnds);
  }
  return total;
}

function chooseBotMove(board: Cell[][], difficulty: CaroDifficulty): [number, number] {
  const candidates: { r: number; c: number; score: number }[] = [];
  let hasAnyStone = false;

  for (let r = 0; r < BOARD_SIZE; r += 1) {
    for (let c = 0; c < BOARD_SIZE; c += 1) {
      if (board[r][c] !== 0) {
        hasAnyStone = true;
        continue;
      }
      // Only consider cells within distance 2 of an existing stone
      let near = false;
      for (let dr = -2; dr <= 2 && !near; dr += 1) {
        for (let dc = -2; dc <= 2 && !near; dc += 1) {
          const nr = r + dr;
          const nc = c + dc;
          if (inBounds(nr, nc) && board[nr][nc] !== 0) {
            near = true;
          }
        }
      }
      if (!near) continue;

      const attack = evaluateCell(board, r, c, 2);
      const defend = evaluateCell(board, r, c, 1);
      const centerBonus = (14 - (Math.abs(r - 7) + Math.abs(c - 7))) * 2;

      let combined = 0;
      if (difficulty === 'easy') {
        combined = attack * 0.8 + defend * 0.65 + centerBonus + Math.random() * 900;
      } else if (difficulty === 'medium') {
        combined = attack * 1.08 + defend * 1.0 + centerBonus + Math.random() * 140;
      } else {
        // Hard: strongly prioritize immediate win/block and dual threats
        combined =
          (attack >= 1_000_000 ? attack * 4 : attack * 1.15) +
          (defend >= 1_000_000 ? defend * 3.5 : defend * 1.06) +
          centerBonus +
          Math.random() * 12;
      }

      candidates.push({ r, c, score: combined });
    }
  }

  if (!hasAnyStone || candidates.length === 0) {
    return [7, 7];
  }

  candidates.sort((a, b) => b.score - a.score);
  return [candidates[0].r, candidates[0].c];
}

export default function CaroGame({
  wins,
  losses,
  draws,
  soundEnabled,
  onToggleSound,
  onResult,
}: CaroGameProps) {
  const botTimerRef = useRef<number | null>(null);

  const [mode, setMode] = useState<CaroMode>('bot');
  const [difficulty, setDifficulty] = useState<CaroDifficulty>('medium');
  const [board, setBoard] = useState<Cell[][]>(() => createBoard());
  const [history, setHistory] = useState<Move[]>([]);
  const [turn, setTurn] = useState<1 | 2>(1);
  const [winner, setWinner] = useState<1 | 2 | 'draw' | null>(null);
  const [winningLine, setWinningLine] = useState<[number, number][]>([]);
  const [botThinking, setBotThinking] = useState(false);

  const winningSet = useMemo(
    () => new Set(winningLine.map(([r, c]) => `${r},${c}`)),
    [winningLine],
  );
  const lastMove = history.length > 0 ? history[history.length - 1] : null;

  const clearBotTimer = useCallback(() => {
    if (botTimerRef.current !== null) {
      window.clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearBotTimer(), [clearBotTimer]);

  const applyMove = useCallback(
    (r: number, c: number, player: 1 | 2, currentBoard: Cell[][], currentHistory: Move[]) => {
      const nextBoard = currentBoard.map((row) => [...row]);
      nextBoard[r][c] = player;
      const nextHistory = [...currentHistory, { r, c, player }];
      setBoard(nextBoard);
      setHistory(nextHistory);
      sound.stone(player === 1);

      const line = findWinningLine(nextBoard, r, c, player);
      if (line) {
        setWinner(player);
        setWinningLine(line);
        setBotThinking(false);
        if (player === 1) {
          sound.win();
          onResult('win');
        } else {
          if (mode === 'bot') {
            sound.gameOver();
            onResult('loss');
          } else {
            sound.win();
          }
        }
        return { ended: true, board: nextBoard, history: nextHistory };
      }

      if (nextHistory.length === BOARD_SIZE * BOARD_SIZE) {
        setWinner('draw');
        setBotThinking(false);
        onResult('draw');
        return { ended: true, board: nextBoard, history: nextHistory };
      }

      const nextPlayer: 1 | 2 = player === 1 ? 2 : 1;
      setTurn(nextPlayer);
      return { ended: false, board: nextBoard, history: nextHistory };
    },
    [mode, onResult],
  );

  const handleCellClick = (r: number, c: number) => {
    if (winner || botThinking || board[r][c] !== 0) return;
    if (mode === 'bot' && turn !== 1) return;

    const outcome = applyMove(r, c, turn, board, history);
    if (!outcome.ended && mode === 'bot') {
      setBotThinking(true);
      clearBotTimer();
      botTimerRef.current = window.setTimeout(() => {
        const [br, bc] = chooseBotMove(outcome.board, difficulty);
        applyMove(br, bc, 2, outcome.board, outcome.history);
        setBotThinking(false);
        botTimerRef.current = null;
      }, 480);
    }
  };

  const resetBoard = useCallback(
    (nextMode?: CaroMode, nextDifficulty?: CaroDifficulty) => {
      clearBotTimer();
      if (nextMode) setMode(nextMode);
      if (nextDifficulty) setDifficulty(nextDifficulty);
      setBoard(createBoard());
      setHistory([]);
      setTurn(1);
      setWinner(null);
      setWinningLine([]);
      setBotThinking(false);
      sound.click();
    },
    [clearBotTimer],
  );

  const handleUndo = () => {
    if (history.length === 0 || botThinking) return;
    clearBotTimer();
    const steps = mode === 'bot' && history.length >= 2 && winner !== 1 ? 2 : 1;
    const nextHistory = history.slice(0, history.length - steps);
    const nextBoard = createBoard();
    for (const m of nextHistory) {
      nextBoard[m.r][m.c] = m.player;
    }
    setBoard(nextBoard);
    setHistory(nextHistory);
    setWinner(null);
    setWinningLine([]);
    setBotThinking(false);
    setTurn(nextHistory.length % 2 === 0 ? 1 : 2);
    sound.click();
  };

  const statusText = winner
    ? winner === 'draw'
      ? 'Ván đấu hòa'
      : mode === 'bot'
        ? winner === 1
          ? 'Bạn đã thắng'
          : 'Máy đã thắng'
        : winner === 1
          ? 'Quân Đen thắng'
          : 'Quân Trắng thắng'
    : botThinking
      ? 'Máy đang suy nghĩ...'
      : mode === 'bot'
        ? 'Lượt của bạn · Quân Đen'
        : turn === 1
          ? 'Lượt Quân Đen'
          : 'Lượt Quân Trắng';

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-10 animate-soft-enter">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <p className="text-sm text-slate-400">Cờ chiến thuật 15×15 · 5 quân liên tiếp</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            Cờ Caro
          </h1>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-xs text-slate-400">Thắng</p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-emerald-400">{wins}</p>
          </div>
          <div className="h-9 w-px bg-slate-800" aria-hidden="true" />
          <div className="text-right">
            <p className="text-xs text-slate-400">Hòa</p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-slate-200">{draws}</p>
          </div>
          <div className="h-9 w-px bg-slate-800" aria-hidden="true" />
          <div className="text-right">
            <p className="text-xs text-slate-400">Thua</p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-rose-400">{losses}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,600px)_1fr] lg:items-start">
        {/* Wooden Gomoku Board */}
        <div className="mx-auto w-full max-w-[600px] rounded-2xl border border-[#8D6438]/60 bg-gradient-to-br from-[#C89B63] via-[#BE8D53] to-[#AE7B42] p-2.5 shadow-2xl sm:p-4">
          <div
            className="grid aspect-square w-full select-none rounded-lg border border-[#5B3D1D]/60"
            style={{
              gridTemplateColumns: `repeat(${BOARD_SIZE}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${BOARD_SIZE}, minmax(0, 1fr))`,
            }}
            role="grid"
            aria-label="Bàn cờ Caro 15×15"
          >
            {board.map((row, r) =>
              row.map((cell, c) => {
                const key = `${r},${c}`;
                const isLast = lastMove && lastMove.r === r && lastMove.c === c;
                const isWin = winningSet.has(key);
                const isStar =
                  (r === 3 || r === 7 || r === 11) && (c === 3 || c === 7 || c === 11);

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleCellClick(r, c)}
                    disabled={cell !== 0 || !!winner || botThinking}
                    aria-label={`Ô hàng ${r + 1} cột ${c + 1}${cell === 1 ? ' quân đen' : cell === 2 ? ' quân trắng' : ''}`}
                    className="group relative flex aspect-square items-center justify-center focus-visible:z-20 disabled:cursor-default"
                  >
                    {/* Crisp intersecting grid lines */}
                    <span
                      className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[#5B3D1D]/55"
                      aria-hidden="true"
                    />
                    <span
                      className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[#5B3D1D]/55"
                      aria-hidden="true"
                    />

                    {/* Traditional star points */}
                    {isStar && cell === 0 && (
                      <span
                        className="pointer-events-none relative h-1.5 w-1.5 rounded-full bg-[#4A3014]/80"
                        aria-hidden="true"
                      />
                    )}

                    {/* Subtle hover ghost stone */}
                    {cell === 0 && !winner && !botThinking && (
                      <span
                        className={`pointer-events-none absolute h-[74%] w-[74%] rounded-full opacity-0 transition-opacity duration-100 group-hover:opacity-35 ${
                          turn === 1 ? 'bg-slate-950' : 'bg-white'
                        }`}
                        aria-hidden="true"
                      />
                    )}

                    {/* Placed stone */}
                    {cell !== 0 && (
                      <span
                        className={`animate-stone-place relative z-10 flex h-[82%] w-[82%] items-center justify-center rounded-full shadow-[0_2px_4px_rgba(0,0,0,0.45)] ${
                          cell === 1
                            ? 'bg-radial-[at_32%_28%] from-slate-600 via-slate-900 to-black'
                            : 'bg-radial-[at_32%_28%] from-white via-[#F1F5F9] to-[#CBD5E1]'
                        } ${isWin ? 'ring-2 ring-amber-300 ring-offset-1 ring-offset-[#B8864E]' : ''}`}
                      >
                        {isLast && (
                          <span
                            className={`h-2 w-2 rounded-full ${
                              cell === 1 ? 'bg-amber-400' : 'bg-rose-500'
                            }`}
                            aria-hidden="true"
                          />
                        )}
                      </span>
                    )}
                  </button>
                );
              }),
            )}
          </div>
        </div>

        {/* Control Rail */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-5">
            <div className="flex items-center gap-3">
              <span
                className={`h-5 w-5 shrink-0 rounded-full shadow-md ${
                  winner === 2
                    ? 'bg-radial-[at_32%_28%] from-white to-slate-300'
                    : winner === 1
                      ? 'bg-radial-[at_32%_28%] from-slate-500 to-slate-950 ring-1 ring-slate-600'
                      : turn === 1
                        ? 'bg-radial-[at_32%_28%] from-slate-500 to-slate-950 ring-1 ring-slate-600'
                        : 'bg-radial-[at_32%_28%] from-white to-slate-300'
                }`}
                aria-hidden="true"
              />
              <span className="text-base font-semibold text-slate-50">{statusText}</span>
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
            <p className="mb-2.5 text-sm font-medium text-slate-200">Chế độ chơi</p>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-900/90 p-1">
              <button
                type="button"
                onClick={() => resetBoard('bot', difficulty)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  mode === 'bot' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800 hover:text-slate-50'
                }`}
              >
                Đấu với máy
              </button>
              <button
                type="button"
                onClick={() => resetBoard('pvp', difficulty)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  mode === 'pvp' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800 hover:text-slate-50'
                }`}
              >
                2 người chơi
              </button>
            </div>
          </div>

          {mode === 'bot' && (
            <div>
              <p className="mb-2.5 text-sm font-medium text-slate-200">Cấp độ máy</p>
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-900/90 p-1">
                {(['easy', 'medium', 'hard'] as CaroDifficulty[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => resetBoard('bot', lvl)}
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                      difficulty === lvl
                        ? 'bg-slate-700 text-slate-50'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-slate-50'
                    }`}
                  >
                    {DIFF_LABELS[lvl]}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0 || botThinking}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-slate-800 px-5 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
            >
              <Undo2 className="h-4 w-4" />
              Đi lại
            </button>
            <button
              type="button"
              onClick={() => resetBoard()}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              Ván mới
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-5">
            <div>
              <p className="text-xs text-slate-400">Số nước đã đi</p>
              <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-slate-100">{history.length}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Nước gần nhất</p>
              <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-slate-100">
                {lastMove ? `${String.fromCharCode(65 + lastMove.c)}${lastMove.r + 1}` : '—'}
              </p>
            </div>
          </div>

          <p className="border-t border-slate-800 pt-5 text-sm leading-relaxed text-slate-400">
            Luật chơi: Người chơi quân Đen đi trước. Bên nào tạo được hàng 5 quân liên tiếp theo chiều ngang, dọc hoặc chéo sẽ giành chiến thắng.
          </p>
        </div>
      </div>
    </section>
  );
}
