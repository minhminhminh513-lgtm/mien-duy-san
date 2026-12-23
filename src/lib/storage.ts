import type { GameStats } from '../types/game';

const STORAGE_KEY = 'san-choi-stats-v1';

export const DEFAULT_STATS: GameStats = {
  snakeBest: 0,
  snakePlayed: 0,
  puzzleBest: 0,
  puzzleBestTile: 0,
  puzzlePlayed: 0,
  caroWins: 0,
  caroLosses: 0,
  caroDraws: 0,
  caroPlayed: 0,
  soundEnabled: true,
};

export function loadStats(): GameStats {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    const parsed = JSON.parse(raw) as Partial<GameStats>;
    return {
      snakeBest: typeof parsed.snakeBest === 'number' ? parsed.snakeBest : 0,
      snakePlayed: typeof parsed.snakePlayed === 'number' ? parsed.snakePlayed : 0,
      puzzleBest: typeof parsed.puzzleBest === 'number' ? parsed.puzzleBest : 0,
      puzzleBestTile: typeof parsed.puzzleBestTile === 'number' ? parsed.puzzleBestTile : 0,
      puzzlePlayed: typeof parsed.puzzlePlayed === 'number' ? parsed.puzzlePlayed : 0,
      caroWins: typeof parsed.caroWins === 'number' ? parsed.caroWins : 0,
      caroLosses: typeof parsed.caroLosses === 'number' ? parsed.caroLosses : 0,
      caroDraws: typeof parsed.caroDraws === 'number' ? parsed.caroDraws : 0,
      caroPlayed: typeof parsed.caroPlayed === 'number' ? parsed.caroPlayed : 0,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

export function saveStats(stats: GameStats): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}
