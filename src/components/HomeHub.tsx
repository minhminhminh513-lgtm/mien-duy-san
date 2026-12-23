import { ArrowRight, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { GameCatalogItem, GameStats, GameView } from '../types/game';
import GameArtwork from './GameArtwork';

interface HomeHubProps {
  stats: GameStats;
  onSelectGame: (view: Exclude<GameView, 'home'>) => void;
  onToggleSound: () => void;
  onResetStats: () => void;
}

const GAMES: GameCatalogItem[] = [
  {
    id: 'snake',
    title: 'Rắn săn mồi',
    genre: 'Tốc độ',
    players: '1 người',
    description:
      'Điều khiển chú rắn trên thảm nỉ xanh, ăn táo đỏ và săn táo vàng trước khi biến mất. Ba độ khó từ dễ đến có chướng ngại vật.',
    image: '/src/assets/images/card_snake_arcade_1798011946049.jpg',
    imageAlt: 'Minh họa rắn ngọc lục bảo và táo vàng trên bàn chơi ô vuông',
    controls: 'Phím mũi tên / WASD / Vuốt',
    accentClass: 'group-hover:text-emerald-400',
  },
  {
    id: '2048',
    title: 'Ghép số 2048',
    genre: 'Giải đố',
    players: '1 người',
    description:
      'Trượt các ô gốm cùng số để ghép đôi thành giá trị lớn hơn. Có nút hoàn tác tối đa 5 lượt giúp bạn thoải mái tính toán.',
    image: '/src/assets/images/card_puzzle_2048_1798011943692.jpg',
    imageAlt: 'Minh họa bàn cờ ghép các ô gốm vuông nhiều màu sắc',
    controls: 'Phím mũi tên / Vuốt',
    accentClass: 'group-hover:text-amber-400',
  },
  {
    id: 'caro',
    title: 'Cờ Caro',
    genre: 'Chiến thuật',
    players: '1–2 người',
    description:
      'Bàn cờ gỗ 15×15 kinh điển. Đấu với máy theo 3 cấp độ thông minh hoặc rủ bạn bè chơi trực tiếp trên cùng một màn hình.',
    image: '/src/assets/images/card_caro_board_1798011946594.jpg',
    imageAlt: 'Minh họa bàn cờ Caro bằng gỗ sồi với quân cờ đen trắng',
    controls: 'Nhấp chuột / Chạm ô',
    accentClass: 'group-hover:text-amber-300',
  },
];

export default function HomeHub({
  stats,
  onSelectGame,
  onToggleSound,
  onResetStats,
}: HomeHubProps) {
  const totalPlayed = stats.snakePlayed + stats.puzzlePlayed + stats.caroPlayed;

  const getRecordText = (id: GameCatalogItem['id']): string => {
    if (id === 'snake') {
      return stats.snakeBest > 0 ? `Kỷ lục ${stats.snakeBest} điểm` : 'Chưa có kỷ lục';
    }
    if (id === '2048') {
      return stats.puzzleBest > 0
        ? `Kỷ lục ${stats.puzzleBest} điểm · Ô ${stats.puzzleBestTile}`
        : 'Chưa có kỷ lục';
    }
    return stats.caroPlayed > 0
      ? `${stats.caroWins} thắng · ${stats.caroDraws} hòa · ${stats.caroLosses} thua`
      : 'Chưa đấu ván nào';
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-14 animate-soft-enter">
      {/* Hero Split */}
      <section className="grid gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
        <div className="flex flex-col justify-center lg:col-span-5">
          <p className="text-sm text-slate-400">3 trò chơi kinh điển · Chơi ngay trên trình duyệt</p>
          <h1
            className="mt-3 text-4xl font-bold leading-[1.1] tracking-tight text-slate-50 sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            Chọn một bàn chơi và thư giãn ngay.
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-slate-300">
            Không cần cài đặt hay đăng nhập. Mọi điểm cao và lịch sử ván đấu đều được tự động lưu ngay trên thiết bị của bạn.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectGame('caro')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-amber-500 px-6 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
            >
              Vào bàn Cờ Caro
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/60 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
            >
              {stats.soundEnabled ? (
                <Volume2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
              )}
              {stats.soundEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 lg:col-span-7">
          <GameArtwork
            src="/src/assets/images/hero_game_lounge_1798011945194.jpg"
            alt="Không gian bàn chơi cổ điển với bàn cờ gỗ và thảm xanh"
            fallbackTitle="Sân Chơi"
            className="aspect-[16/10] w-full object-cover lg:aspect-auto lg:h-full"
          />
        </div>
      </section>

      {/* Personal Record Row */}
      <section className="mt-10 grid grid-cols-2 gap-6 border-y border-slate-800/80 py-6 sm:grid-cols-4">
        <div>
          <p className="text-xs text-slate-400">Tổng số ván</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-50">
            {totalPlayed}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Rắn săn mồi cao nhất</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-400">
            {stats.snakeBest}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">2048 cao nhất</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-amber-400">
            {stats.puzzleBest}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Chiến thắng Cờ Caro</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-50">
            {stats.caroWins}
          </p>
        </div>
      </section>

      {/* Game Catalog */}
      <section className="mt-14" aria-labelledby="catalog-heading">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="catalog-heading" className="text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
              Danh sách trò chơi
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Chạm vào bất kỳ trò chơi nào để mở bàn chơi toàn màn hình.
            </p>
          </div>
          {totalPlayed > 0 && (
            <button
              type="button"
              onClick={onResetStats}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-rose-400 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Đặt lại thành tích
            </button>
          )}
        </div>

        <div className="grid gap-7 md:grid-cols-3">
          {GAMES.map((game) => (
            <article
              key={game.id}
              onClick={() => onSelectGame(game.id)}
              className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#141D2D] transition-transform duration-200 hover:-translate-y-1 hover:border-slate-700"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-900">
                <GameArtwork
                  src={game.image}
                  alt={game.imageAlt}
                  fallbackTitle={game.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span>{game.genre}</span>
                  <span aria-hidden="true">·</span>
                  <span>{game.players}</span>
                </div>

                <h3 className={`mt-1.5 text-xl font-bold text-slate-50 transition-colors ${game.accentClass}`}>
                  {game.title}
                </h3>

                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-300">
                  {game.description}
                </p>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
                  <span className="truncate text-xs font-medium tabular-nums text-slate-400">
                    {getRecordText(game.id)}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectGame(game.id);
                    }}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-amber-400 transition-colors hover:text-amber-300 whitespace-nowrap shrink-0"
                  >
                    Chơi ngay
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
