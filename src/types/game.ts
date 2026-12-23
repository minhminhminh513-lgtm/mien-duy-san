export type GameView = 'home' | 'snake' | '2048' | 'caro';

export type SnakeDifficulty = 'easy' | 'normal' | 'hard';
export type CaroMode = 'bot' | 'pvp';
export type CaroDifficulty = 'easy' | 'medium' | 'hard';

export interface GameStats {
  snakeBest: number;
  snakePlayed: number;
  puzzleBest: number;
  puzzleBestTile: number;
  puzzlePlayed: number;
  caroWins: number;
  caroLosses: number;
  caroDraws: number;
  caroPlayed: number;
  soundEnabled: boolean;
}

export interface GameCatalogItem {
  id: Exclude<GameView, 'home'>;
  title: string;
  genre: string;
  players: string;
  description: string;
  image: string;
  imageAlt: string;
  controls: string;
  accentClass: string;
}
