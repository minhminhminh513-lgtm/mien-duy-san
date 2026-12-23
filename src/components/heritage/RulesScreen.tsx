import { ArrowLeft, ArrowRight, Clock, Compass, Dices, Sparkles } from 'lucide-react';
import {
  PENALTY_OPTIONS,
  QUIZ_TIME_OPTIONS,
  SPARKLE_BG_IMAGE,
  type QuizTimeOption,
} from '../../data/heritageData';
import type { WrongPenaltyMode } from '../../types/heritage';
import GameArtwork from '../GameArtwork';
import SparkleOverlay from './SparkleOverlay';

interface RulesScreenProps {
  wrongPenalty: WrongPenaltyMode;
  quizTimeSeconds: QuizTimeOption;
  onChangePenalty: (mode: WrongPenaltyMode) => void;
  onChangeQuizTime: (seconds: QuizTimeOption) => void;
  onBack: () => void;
  onNext: () => void;
}

export default function RulesScreen({
  wrongPenalty,
  quizTimeSeconds,
  onChangePenalty,
  onChangeQuizTime,
  onBack,
  onNext,
}: RulesScreenProps) {
  return (
    <main className="relative flex h-screen w-screen flex-col overflow-hidden bg-[#190B30]">
      {/* Glamorous sparkling golden lantern festival stage */}
      <GameArtwork
        src={SPARKLE_BG_IMAGE}
        alt="Sân khấu lễ hội ánh đèn vàng rực rỡ"
        fallbackTitle="Luật chơi"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(230,191,94,0.12),rgba(8,24,19,0.68)_65%,rgba(5,14,11,0.92)_100%)]"
        aria-hidden="true"
      />
      <SparkleOverlay density="medium" />

      {/* Zero-scroll balanced container */}
      <div className="relative z-10 mx-auto flex h-full w-full max-w-6xl flex-col justify-between gap-2.5 px-4 py-3 sm:px-6 lg:py-4">
        {/* Refined Header */}
        <header className="flex shrink-0 items-center justify-between gap-3 rounded-2xl border border-[#E6BF5E]/35 bg-[#081612]/92 px-4 py-2.5 shadow-lg">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6BF5E]/40 bg-[#122620] px-3.5 py-2 text-xs font-bold text-[#F3DFAB] transition-colors hover:border-[#E6BF5E] whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4 text-[#E6BF5E]" aria-hidden="true" />
            Trang chủ
          </button>

          <div className="min-w-0 flex-1 text-center">
            <h1 className="font-display text-xl font-extrabold tracking-tight text-[#F6E4B5] sm:text-2xl lg:text-3xl">
              Luật Chơi Khám Phá Làng Nghề
            </h1>
            <p className="truncate text-[11px] font-medium text-[#C8D4CE]">
              Hoàn thành trước <strong className="text-[#F4D986]">3 Thẻ Nhiệm Vụ</strong> để về đích · So Ấn Hoa Sen & Bộ Sưu Tập
            </p>
          </div>

          <span className="hidden rounded-xl border border-[#E6BF5E]/40 bg-[#122620] px-3 py-1.5 text-xs font-bold text-[#F4D986] sm:inline-block whitespace-nowrap">
            Bước 1 / 2
          </span>
        </header>

        {/* 3 Refined Obsidian-Emerald Step Cards */}
        <div className="grid min-h-0 flex-1 items-stretch gap-3 overflow-y-auto md:grid-cols-3 md:overflow-visible lg:gap-4">
          {/* Step 1 — Rose / Vermilion */}
          <section className="flex flex-col justify-between rounded-2xl border border-[#E6BF5E]/35 bg-[#091814]/92 p-4 shadow-[0_14px_36px_rgba(0,0,0,0.45)] sm:p-5">
            <div>
              <div className="flex items-center gap-2.5 border-b border-[#E6BF5E]/20 pb-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-red-800 text-white">
                  <Dices className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-bold tracking-wider text-rose-300 uppercase">Bước 1</p>
                  <h2 className="font-display text-lg font-bold text-[#FBF7EE]">Tung & Di chuyển</h2>
                </div>
              </div>
              <ul className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-[#D7E2DC] lg:text-[13px]">
                <li>
                  • Tung <strong className="text-[#F4D986]">2 xúc xắc</strong> (2–12 bước). Xúc xắc tự hiện khi tới lượt (đếm ngược 10 giây tự tung).
                </li>
                <li>
                  • Đi tiến trên đường chỉ vàng mảnh, <strong className="text-[#F4D986]">tự chọn nhánh</strong> ở ngã rẽ, không đi giật lùi trong cùng 1 lượt.
                </li>
                <li>
                  • Nhiều nhân vật được đứng chung 1 làng bình thường, không đá nhau.
                </li>
                <li>
                  • <strong className="text-rose-300">Tung đôi (1-1 → 6-6):</strong> Xong Bước 2 & 3 được tung thêm tối đa <strong className="text-[#F4D986]">1 lần</strong>.
                </li>
              </ul>
            </div>
            <p className="mt-3 border-t border-white/15 pt-2.5 text-[11px] font-semibold text-rose-200">
              Bấm “Dạo làng” bất cứ lúc nào để tham quan 19 làng
            </p>
          </section>

          {/* Step 2 — Gold */}
          <section className="flex flex-col justify-between rounded-2xl border border-[#E6BF5E]/45 bg-[#091814]/92 p-4 shadow-[0_14px_36px_rgba(0,0,0,0.45)] sm:p-5">
            <div>
              <div className="flex items-center gap-2.5 border-b border-[#E6BF5E]/20 pb-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#F4D986] to-[#B78420] text-[#091512]">
                  <Compass className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-bold tracking-wider text-[#F4D986] uppercase">Bước 2</p>
                  <h2 className="font-display text-lg font-bold text-[#FBF7EE]">Giải quyết ô làng</h2>
                </div>
              </div>
              <ul className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-[#D7E2DC] lg:text-[13px]">
                <li>
                  • <strong className="text-rose-300">Làng Nghề:</strong> Trả lời câu hỏi ({quizTimeSeconds}s). Đúng: <strong className="text-[#F4D986]">+2 Ấn & 1 thẻ Chợ Di Sản</strong> (hoặc túi mù). Hô <strong className="text-[#F4D986]">“Xin cứu trợ!”</strong> trước khi chốt để xem Sổ tay (đúng +1 Ấn).
                </li>
                <li>
                  • <strong className="text-sky-300">Sự Kiện “?”:</strong> Lễ hội (+1 Ấn cả bàn), Đoàn khách (+3 ô, chuỗi tối đa 1), Mưa rừng đèo cao (trả 1 Ấn thuê xe hoặc nghỉ lượt), Nghệ nhân tặng thẻ.
                </li>
                <li>
                  • <strong className="text-[#F4D986]">Trạm Giao Thoa:</strong> Chọn 1: trả 3 Ấn mua thẻ mở, hoặc đổi Nhiệm vụ bí mật.
                </li>
              </ul>
            </div>
            <p className="mt-3 border-t border-white/10 pt-2.5 text-[11px] font-semibold text-[#E6BF5E]">
              Đủ 19 ngôi làng nghề chân thực trên bản đồ
            </p>
          </section>

          {/* Step 3 — Emerald */}
          <section className="flex flex-col justify-between rounded-2xl border border-[#E6BF5E]/35 bg-[#091814]/92 p-4 shadow-[0_14px_36px_rgba(0,0,0,0.45)] sm:p-5">
            <div>
              <div className="flex items-center gap-2.5 border-b border-[#E6BF5E]/20 pb-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-700 text-[#071511]">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-bold tracking-wider text-emerald-300 uppercase">Bước 3</p>
                  <h2 className="font-display text-lg font-bold text-[#FBF7EE]">Nhiệm vụ & Đổi thẻ</h2>
                </div>
              </div>
              <ul className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-[#D7E2DC] lg:text-[13px]">
                <li>
                  • <strong className="text-emerald-300">Hoàn thành nhiệm vụ:</strong> Đủ bộ thẻ trên lá nhiệm vụ nhận ngay <strong className="text-[#F4D986]">+3 Ấn Hoa Sen</strong> và rút lá mới.
                </li>
                <li>
                  • <strong className="text-emerald-300">Đề nghị đổi thẻ:</strong> Đổi 1-đổi-1 với đối thủ trong lượt (kèm bù 1–2 Ấn Hoa Sen).
                </li>
                <li>
                  • Hoàn tất mọi bước thì nhấn <strong className="text-[#F4D986]">“Hết lượt”</strong> để chuyển lượt.
                </li>
              </ul>
            </div>
            <p className="mt-3 border-t border-white/10 pt-2.5 text-[11px] font-semibold text-emerald-200">
              Ai đạt 3 nhiệm vụ trước về đích Đông Nam · So tổng điểm & Ấn
            </p>
          </section>
        </div>

        {/* Refined Bottom Config Bar */}
        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6BF5E]/35 bg-[#081612]/94 px-4 py-2.5 shadow-xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E6BF5E] whitespace-nowrap">
              <Clock className="h-3.5 w-3.5 text-[#F4D986]" aria-hidden="true" />
              Thời gian hỏi:
            </span>
            <div className="flex items-center gap-1 rounded-xl border border-[#E6BF5E]/25 bg-[#050C0A] p-1">
              {QUIZ_TIME_OPTIONS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => onChangeQuizTime(sec)}
                  className={`rounded-lg px-2.5 py-1 font-mono text-xs font-extrabold tabular-nums transition-all whitespace-nowrap ${
                    quizTimeSeconds === sec
                      ? 'bg-[#E6BF5E] text-[#091512]'
                      : 'text-[#C8D4CE] hover:bg-white/10'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#E6BF5E] whitespace-nowrap">
              Phạt khi sai:
            </span>
            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#E6BF5E]/25 bg-[#050C0A] p-1">
              {PENALTY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangePenalty(opt.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all whitespace-nowrap ${
                    wrongPenalty === opt.id
                      ? 'bg-rose-700 text-white'
                      : 'text-[#C8D4CE] hover:bg-white/10'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onNext}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-b from-[#F4D986] to-[#C9962B] px-7 py-2 text-sm font-extrabold tracking-wide text-[#0A1713] shadow-[0_8px_24px_rgba(230,191,94,0.3)] transition-transform hover:scale-[1.03] whitespace-nowrap"
          >
            TIẾP TỤC
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </footer>
      </div>
    </main>
  );
}
