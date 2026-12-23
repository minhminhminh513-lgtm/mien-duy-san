import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  Check,
  Clock,
  Eye,
  EyeOff,
  HelpCircle,
  Package,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { CRAFT_META, HANDBOOK_ENTRIES } from '../../data/heritageData';
import type {
  ActiveQuizState,
  CollectionCard,
  EventCard,
  MissionCard,
  PendingCollectionPick,
  PlayerState,
  TradeProposal,
} from '../../types/heritage';

/* 1. Red Quiz Card Modal */
interface QuizModalProps {
  player: PlayerState;
  leftNeighborName: string;
  quiz: ActiveQuizState;
  handbookOpen: boolean;
  onRequestHandbook: () => void;
  onToggleHandbookView: () => void;
  onSelectAnswer: (optionIndex: number) => void;
  onCloseAfterResult: () => void;
}

export function QuizModal({
  player,
  leftNeighborName,
  quiz,
  handbookOpen,
  onRequestHandbook,
  onToggleHandbookView,
  onSelectAnswer,
  onCloseAfterResult,
}: QuizModalProps) {
  const [search, setSearch] = useState('');
  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return HANDBOOK_ENTRIES;
    return HANDBOOK_ENTRIES.filter(
      (e) =>
        e.village.toLowerCase().includes(q) ||
        (e.region ?? '').toLowerCase().includes(q) ||
        (e.signatureProduct ?? '').toLowerCase().includes(q) ||
        e.summary.toLowerCase().includes(q) ||
        e.facts.some((f) => f.toLowerCase().includes(q)),
    );
  }, [search]);

  const catMeta = CRAFT_META[quiz.card.category];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[3px]">
      <div
        className={`grid w-full gap-4 ${
          handbookOpen ? 'max-w-5xl lg:grid-cols-[1.2fr_1fr]' : 'max-w-xl'
        }`}
      >
        {/* Red Heritage Quiz Card */}
        <div className="overflow-hidden rounded-2xl border-2 border-rose-500/70 bg-[#231417] shadow-2xl">
          <div className="flex items-center justify-between gap-3 border-b border-rose-900/70 bg-rose-950/60 px-5 py-3.5">
            <div>
              <p className="text-xs font-medium text-rose-300">
                Thẻ Câu Hỏi Làng Nghề · {quiz.card.village}
              </p>
              <p className="text-xs text-slate-300">
                {leftNeighborName} đọc to câu hỏi cho {player.name} (đáp án đã che)
              </p>
            </div>
            <div
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-sm font-bold tabular-nums ${
                quiz.result !== 'answering'
                  ? 'bg-slate-800 text-slate-200'
                  : quiz.timeLeft <= 6
                    ? 'bg-rose-600 text-white'
                    : 'bg-black/40 text-amber-300'
              }`}
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              {quiz.timeLeft}s
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-xs font-semibold" style={{ color: catMeta.color }}>
              Nhóm nghề: {catMeta.label}
              {quiz.usedHandbook ? ' · Đã dùng cứu trợ Sổ tay (tối đa +1 Ấn)' : ''}
            </p>

            <h3 className="mt-2 font-display text-xl font-bold leading-snug text-slate-50 sm:text-2xl">
              {quiz.card.question}
            </h3>

            <div className="mt-5 grid gap-2.5">
              {quiz.card.options.map((opt, idx) => {
                const isCorrect = idx === quiz.card.answerIndex;
                const isSelected = quiz.selectedOption === idx;
                let btnClass =
                  'border-slate-700 bg-slate-900/75 text-slate-100 hover:border-amber-400 hover:bg-slate-800';
                if (quiz.result !== 'answering') {
                  if (isCorrect) {
                    btnClass = 'border-emerald-400 bg-emerald-950/80 text-emerald-100';
                  } else if (isSelected && !isCorrect) {
                    btnClass = 'border-rose-500 bg-rose-950/80 text-rose-100';
                  } else {
                    btnClass = 'border-slate-800 bg-slate-900/40 text-slate-400';
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={quiz.result !== 'answering'}
                    onClick={() => onSelectAnswer(idx)}
                    className={`flex min-h-[46px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors ${btnClass}`}
                  >
                    <span>
                      <strong className="mr-2 font-mono text-xs text-slate-400">
                        {String.fromCharCode(65 + idx)}.
                      </strong>
                      {opt}
                    </span>
                    {quiz.result !== 'answering' && isCorrect && (
                      <Check className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                    )}
                    {quiz.result !== 'answering' && isSelected && !isCorrect && (
                      <X className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            {quiz.result === 'answering' ? (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-rose-900/50 pt-4">
                {!quiz.usedHandbook ? (
                  <button
                    type="button"
                    onClick={onRequestHandbook}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-amber-500/70 bg-amber-500/15 px-4 py-2 text-sm font-semibold text-amber-300 transition-colors hover:bg-amber-500/25 whitespace-nowrap"
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    Xin cứu trợ! (Mở Sổ tay)
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onToggleHandbookView}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    {handbookOpen ? 'Ẩn Sổ tay' : 'Hiện Sổ tay'}
                  </button>
                )}
                <span className="text-xs text-slate-400">
                  {quiz.usedHandbook ? 'Đúng: +1 Ấn (không nhận thẻ)' : 'Đúng: +2 Ấn & 1 Thẻ Bộ Sưu Tập'}
                </span>
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-slate-700 bg-slate-950/75 p-4">
                <p
                  className={`text-sm font-bold ${
                    quiz.result === 'correct' ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {quiz.result === 'correct'
                    ? `Chính xác! ${quiz.rewardText}`
                    : quiz.result === 'timeout'
                      ? `Hết giờ! ${quiz.penaltyText}`
                      : `Chưa đúng! ${quiz.penaltyText}`}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  {quiz.card.explanation}
                </p>
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={onCloseAfterResult}
                    className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
                  >
                    Tiếp tục
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sổ tay Làng nghề Miền Bắc side drawer */}
        {handbookOpen && (
          <div className="flex max-h-[82vh] flex-col overflow-hidden rounded-2xl border border-amber-700/60 bg-[#1B1F27] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <h4 className="font-display text-base font-bold text-slate-50">
                  Sổ tay 19 Làng nghề Việt Nam
                </h4>
              </div>
              <button
                type="button"
                onClick={onToggleHandbookView}
                aria-label="Đóng sổ tay"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b border-slate-800 p-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm trong 19 làng nghề (Bát Tràng, Đọi Tam, Xuân La...)"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950/70 py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {filteredEntries.map((entry) => (
                <article
                  key={entry.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5"
                >
                  <h5 className="text-sm font-bold text-amber-300">{entry.village}</h5>
                  {entry.region && (
                    <p className="mt-0.5 text-[11px] font-medium text-sky-300">
                      {entry.region} · {entry.signatureProduct}
                    </p>
                  )}
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">{entry.summary}</p>
                  <ul className="mt-2 space-y-1 text-xs leading-relaxed text-slate-400">
                    {entry.facts.map((fact) => (
                      <li key={fact}>· {fact}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* 2. Market / Collection Card Picker Modal (Moss green cards) */
interface MarketPickModalProps {
  pending: PendingCollectionPick;
  marketCards: CollectionCard[];
  deckCount: number;
  onPickCard: (cardUid: string) => void;
  onBlindDraw: () => void;
}

export function MarketPickModal({
  pending,
  marketCards,
  deckCount,
  onPickCard,
  onBlindDraw,
}: MarketPickModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[3px]">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border-2 border-emerald-600/70 bg-[#10241D] shadow-2xl">
        <div className="border-b border-emerald-900/80 bg-emerald-950/60 px-6 py-4">
          <p className="text-xs font-semibold text-emerald-300">Chợ Di Sản · Thẻ Bộ Sưu Tập</p>
          <h3 className="mt-0.5 font-display text-2xl font-bold text-slate-50">
            {pending.reason}
          </h3>
        </div>

        <div className="p-6">
          <div className="grid gap-3.5 sm:grid-cols-3">
            {marketCards.map((card) => {
              const meta = CRAFT_META[card.category];
              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => onPickCard(card.uid)}
                  className={`flex flex-col justify-between rounded-xl border ${meta.border} bg-[#0B1B15] p-4 text-left transition-all hover:-translate-y-0.5 hover:border-amber-400 hover:bg-[#132C22]`}
                >
                  <div>
                    <p className="text-xs font-semibold" style={{ color: meta.color }}>
                      {meta.label}
                    </p>
                    <p className="mt-2 font-display text-base font-bold text-slate-50">
                      {card.name}
                    </p>
                  </div>
                  <p className="mt-4 text-xs text-slate-400">{card.village}</p>
                </button>
              );
            })}
          </div>

          {pending.allowBlindDraw && deckCount > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-900/70 pt-4">
              <p className="text-xs text-slate-300">
                Không ưng 3 lá đang mở? Bạn có quyền rút ngẫu nhiên lá trên cùng chồng úp ({deckCount} lá).
              </p>
              <button
                type="button"
                onClick={onBlindDraw}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-amber-500/70 bg-amber-500/15 px-4 py-2 text-sm font-semibold text-amber-300 transition-colors hover:bg-amber-500/25 whitespace-nowrap"
              >
                <Package className="h-4 w-4" aria-hidden="true" />
                Mở túi mù
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* 3. Blue Event Card Modal */
interface EventModalProps {
  card: EventCard;
  player: PlayerState;
  chainDepth: number;
  onResolve: (payToAvoidSkip?: boolean) => void;
}

export function EventModal({ card, player, chainDepth, onResolve }: EventModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[3px]">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border-2 border-sky-500/70 bg-[#102032] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-sky-900/80 bg-sky-950/60 px-6 py-4">
          <HelpCircle className="h-6 w-6 shrink-0 text-sky-300" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold text-sky-300">
              Thẻ Sự Kiện{chainDepth > 0 ? ' (Chuỗi sự kiện phụ)' : ''}
            </p>
            <h3 className="font-display text-2xl font-bold text-slate-50">{card.title}</h3>
          </div>
        </div>

        <div className="p-6">
          <p className="text-sm leading-relaxed text-slate-300">{card.description}</p>

          <div className="mt-4 rounded-xl border border-sky-800/70 bg-slate-950/60 p-4">
            <p className="text-xs font-medium text-sky-300">Hiệu ứng</p>
            <p className="mt-1 text-sm font-semibold leading-relaxed text-slate-100">
              {card.effectText}
            </p>
          </div>

          {card.kind === 'mountain_rain' ? (
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => onResolve(false)}
                className="min-h-[44px] rounded-lg border border-slate-600 px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
              >
                Chấp nhận nghỉ lượt sau
              </button>
              {player.lotus >= 1 && (
                <button
                  type="button"
                  onClick={() => onResolve(true)}
                  className="min-h-[44px] rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
                >
                  Trả 1 Ấn thuê xe vượt đèo
                </button>
              )}
            </div>
          ) : (
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => onResolve(false)}
                className="min-h-[44px] rounded-lg bg-amber-500 px-6 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
              >
                Thực hiện ngay
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* 4. Junction Hub Choice Modal */
interface HubModalProps {
  hubName: string;
  player: PlayerState;
  marketCount: number;
  missionDeckCount: number;
  onBuyCard: () => void;
  onSwapMission: () => void;
  onSkip: () => void;
}

export function HubModal({
  hubName,
  player,
  marketCount,
  missionDeckCount,
  onBuyCard,
  onSwapMission,
  onSkip,
}: HubModalProps) {
  const canBuy = player.lotus >= 3 && marketCount > 0;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[3px]">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border-2 border-amber-500/70 bg-[#1F1A11] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-amber-900/70 bg-amber-950/40 px-6 py-4">
          <ArrowLeftRight className="h-5 w-5 text-amber-400" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold text-amber-300">Trạm Giao Thoa</p>
            <h3 className="font-display text-2xl font-bold text-slate-50">{hubName}</h3>
          </div>
        </div>

        <div className="p-6">
          <p className="text-sm text-slate-300">
            Bạn được chọn <strong className="text-slate-100">1 trong 2</strong> hành động bên dưới (hoặc bỏ qua nếu chưa cần).
          </p>

          <div className="mt-5 space-y-3">
            <button
              type="button"
              disabled={!canBuy}
              onClick={onBuyCard}
              className="w-full rounded-xl border border-emerald-700/70 bg-emerald-950/50 p-4 text-left transition-colors hover:border-amber-400 hover:bg-emerald-900/50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <p className="text-sm font-bold text-slate-50">
                Dùng tiền mua 1 Thẻ Bộ Sưu Tập (−3 Ấn Hoa Sen)
              </p>
              <p className="mt-1 text-xs text-slate-300">
                {canBuy
                  ? `Bạn đang có ${player.lotus} Ấn Hoa Sen. Chọn 1 trong ${marketCount} lá mở ở Chợ Di Sản.`
                  : player.lotus < 3
                    ? `Cần 3 Ấn Hoa Sen (bạn đang có ${player.lotus}).`
                    : 'Chợ Di Sản tạm hết thẻ.'}
              </p>
            </button>

            <button
              type="button"
              disabled={missionDeckCount === 0}
              onClick={onSwapMission}
              className="w-full rounded-xl border border-amber-700/70 bg-amber-950/40 p-4 text-left transition-colors hover:border-amber-400 hover:bg-amber-900/40 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <p className="text-sm font-bold text-slate-50">Đổi Thẻ Nhiệm Vụ bí mật</p>
              <p className="mt-1 text-xs text-slate-300">
                Trả nhiệm vụ hiện tại xuống đáy chồng bài vàng rồi rút 1 nhiệm vụ mới.
              </p>
            </button>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={onSkip}
              className="min-h-[42px] rounded-lg border border-slate-700 px-5 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap"
            >
              Bỏ qua
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 5. Secret Mission Peek Modal (with pass-and-play privacy shield) */
interface MissionModalProps {
  player: PlayerState;
  isSatisfied: boolean;
  onClaim: () => void;
  onClose: () => void;
}

export function MissionModal({ player, isSatisfied, onClaim, onClose }: MissionModalProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[3px]">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border-2 border-amber-400/70 bg-[#1B1914] shadow-2xl">
        <div className="flex items-center justify-between border-b border-amber-900/60 bg-amber-950/40 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-slate-50">
              Nhiệm vụ của {player.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 text-center">
          {!revealed ? (
            <>
              <EyeOff className="mx-auto h-10 w-10 text-amber-400/80" aria-hidden="true" />
              <p className="mt-3 text-sm text-slate-300">
                Đảm bảo chỉ riêng <strong className="text-slate-100">{player.name}</strong> nhìn màn hình rồi bấm mở thẻ bí mật.
              </p>
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 whitespace-nowrap"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                Lật xem nhiệm vụ
              </button>
            </>
          ) : player.secretMission ? (
            <>
              <p className="text-xs font-semibold text-amber-300">Thẻ Nhiệm Vụ (màu vàng)</p>
              <h4 className="mt-2 font-display text-2xl font-bold text-slate-50">
                {player.secretMission.title}
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {player.secretMission.description}
              </p>
              <p className="mt-3 text-xs text-slate-400">
                Phần thưởng: <strong className="text-amber-300">+3 Ấn Hoa Sen</strong> và giữ thẻ ngửa làm thành tích (đủ 3 thẻ kích hoạt kết thúc ván).
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {isSatisfied && (
                  <button
                    type="button"
                    onClick={onClaim}
                    className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 whitespace-nowrap"
                  >
                    Trả Nhiệm Vụ (+3 Ấn)
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                >
                  Úp lại & Đóng
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-300">Hiện đã hết Thẻ Nhiệm Vụ mới.</p>
          )}
        </div>
      </div>
    </div>
  );
}

/* 6. 1-for-1 Trade Modal */
interface TradeModalProps {
  activePlayer: PlayerState;
  otherPlayers: PlayerState[];
  onExecuteTrade: (proposal: TradeProposal) => void;
  onClose: () => void;
}

export function TradeModal({
  activePlayer,
  otherPlayers,
  onExecuteTrade,
  onClose,
}: TradeModalProps) {
  const eligibleOthers = otherPlayers.filter((p) => p.collection.length > 0);
  const [targetId, setTargetId] = useState<string>(eligibleOthers[0]?.id ?? '');
  const target = eligibleOthers.find((p) => p.id === targetId) ?? null;

  const [offerUid, setOfferUid] = useState<string>(activePlayer.collection[0]?.uid ?? '');
  const [requestUid, setRequestUid] = useState<string>(target?.collection[0]?.uid ?? '');
  const [sweetener, setSweetener] = useState(0); // + means active pays target; - means target pays active
  const [confirmStage, setConfirmStage] = useState(false);

  const offerCard = activePlayer.collection.find((c) => c.uid === offerUid) ?? null;
  const requestCard = target?.collection.find((c) => c.uid === requestUid) ?? null;

  const canAfford =
    sweetener > 0
      ? activePlayer.lotus >= sweetener
      : sweetener < 0
        ? (target?.lotus ?? 0) >= Math.abs(sweetener)
        : true;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[3px]">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-700 bg-[#141D2D] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="h-5 w-5 text-amber-400" aria-hidden="true" />
            <h3 className="font-display text-xl font-bold text-slate-50">
              Giao lưu đổi thẻ (1-đổi-1)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {activePlayer.collection.length === 0 || eligibleOthers.length === 0 ? (
            <div className="py-4 text-center">
              <p className="text-sm text-slate-300">
                Cần cả bạn và ít nhất một người chơi khác đều đang cầm Thẻ Bộ Sưu Tập để trao đổi.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 rounded-lg bg-slate-800 px-5 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-700"
              >
                Đóng
              </button>
            </div>
          ) : !confirmStage ? (
            <div className="space-y-4">
              <div>
                <p className="mb-1.5 text-xs font-medium text-slate-400">Chọn bạn giao lưu</p>
                <div className="flex flex-wrap gap-2">
                  {eligibleOthers.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setTargetId(p.id);
                        setRequestUid(p.collection[0]?.uid ?? '');
                      }}
                      className={`rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                        targetId === p.id
                          ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {p.name} ({p.collection.length} thẻ)
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-xs font-medium text-slate-400">
                    Thẻ bạn đưa ra ({activePlayer.name})
                  </p>
                  <div className="max-h-40 space-y-1.5 overflow-y-auto">
                    {activePlayer.collection.map((card) => {
                      const meta = CRAFT_META[card.category];
                      return (
                        <button
                          key={card.uid}
                          type="button"
                          onClick={() => setOfferUid(card.uid)}
                          className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                            offerUid === card.uid
                              ? 'border-amber-400 bg-amber-500/15 text-slate-50'
                              : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <span className="font-semibold" style={{ color: meta.color }}>
                            {meta.short}:
                          </span>{' '}
                          {card.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 text-xs font-medium text-slate-400">
                    Thẻ muốn đổi lấy ({target?.name})
                  </p>
                  <div className="max-h-40 space-y-1.5 overflow-y-auto">
                    {target?.collection.map((card) => {
                      const meta = CRAFT_META[card.category];
                      return (
                        <button
                          key={card.uid}
                          type="button"
                          onClick={() => setRequestUid(card.uid)}
                          className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                            requestUid === card.uid
                              ? 'border-amber-400 bg-amber-500/15 text-slate-50'
                              : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <span className="font-semibold" style={{ color: meta.color }}>
                            {meta.short}:
                          </span>{' '}
                          {card.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-medium text-slate-400">
                  Bù thêm Ấn Hoa Sen (tùy thỏa thuận)
                </p>
                <div className="grid grid-cols-5 gap-1.5">
                  {[-2, -1, 0, 1, 2].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setSweetener(val)}
                      className={`rounded-lg border py-1.5 text-xs font-semibold transition-colors ${
                        sweetener === val
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-slate-700 bg-slate-900 text-slate-300'
                      }`}
                    >
                      {val === 0 ? 'Ngang' : val > 0 ? `Bạn +${val}` : `Họ +${Math.abs(val)}`}
                    </button>
                  ))}
                </div>
                {!canAfford && (
                  <p className="mt-1.5 text-xs text-rose-400">
                    Một trong hai bên không đủ Ấn Hoa Sen cho mức bù này.
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  disabled={!target || !offerCard || !requestCard || !canAfford}
                  onClick={() => setConfirmStage(true)}
                  className="rounded-lg bg-amber-500 px-5 py-2 text-sm font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-45"
                >
                  Đề nghị đổi
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-center">
              <p className="text-sm text-slate-300">
                Mời <strong className="text-amber-300">{target?.name}</strong> xác nhận giao lưu:
              </p>
              <div className="rounded-xl border border-slate-700 bg-slate-950/60 p-4 text-sm text-slate-100">
                <p>
                  <strong>{activePlayer.name}</strong> đưa <span className="text-emerald-300">{offerCard?.name}</span>
                </p>
                <p className="my-1 text-slate-500">↕</p>
                <p>
                  <strong>{target?.name}</strong> đưa <span className="text-emerald-300">{requestCard?.name}</span>
                </p>
                {sweetener !== 0 && (
                  <p className="mt-2 text-xs text-amber-300">
                    Kèm bù thêm {Math.abs(sweetener)} Ấn Hoa Sen từ{' '}
                    {sweetener > 0 ? activePlayer.name : target?.name}
                  </p>
                )}
              </div>

              <div className="flex justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmStage(false)}
                  className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800"
                >
                  Từ chối
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (target && offerCard && requestCard) {
                      onExecuteTrade({
                        fromPlayerId: activePlayer.id,
                        toPlayerId: target.id,
                        offerCardUid: offerCard.uid,
                        requestCardUid: requestCard.uid,
                        lotusSweetener: sweetener,
                      });
                    }
                  }}
                  className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
                >
                  Đồng ý đổi
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
