import { useState } from 'react';
import { ArrowRight, QrCode, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { HERITAGE_BANNER_IMAGE } from '../../data/heritageData';
import GameArtwork from '../GameArtwork';
import QrShareModal from './QrShareModal';
import SparkleOverlay from './SparkleOverlay';

interface TitleScreenProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onStart: () => void;
}

export default function TitleScreen({
  soundEnabled,
  onToggleSound,
  onStart,
}: TitleScreenProps) {
  const [qrOpen, setQrOpen] = useState(false);

  return (
    <main className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-[#190B30]">
      {/* Dazzling 3D fireworks & rainbow lanterns Vietnamese village gate */}
      <GameArtwork
        src={HERITAGE_BANNER_IMAGE}
        alt="Cổng làng lễ hội rực rỡ pháo hoa và đèn lồng đủ sắc màu"
        fallbackTitle="Khám Phá Làng Nghề"
        className="animate-ken-burns absolute inset-0 h-full w-full object-cover"
      />
      {/* Refined dark emerald & brushed-gold vignette */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(230,191,94,0.12),rgba(8,24,19,0.56)_62%,rgba(5,14,11,0.86)_100%)]"
        aria-hidden="true"
      />
      <SparkleOverlay density="medium" />

      {/* Top-right controls: QR code + Sound toggle */}
      <div className="absolute right-5 top-5 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setQrOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6BF5E]/55 bg-[#081512]/90 px-3.5 py-2 text-xs font-semibold text-[#F4D986] transition-colors hover:border-[#F4D986] hover:bg-[#10261F] whitespace-nowrap"
        >
          <QrCode className="h-4 w-4 text-[#E6BF5E]" aria-hidden="true" />
          Mã QR
        </button>
        <button
          type="button"
          onClick={onToggleSound}
          className="inline-flex items-center gap-2 rounded-lg border border-[#E6BF5E]/40 bg-[#081512]/90 px-4 py-2 text-xs font-semibold text-[#F3DFAB] transition-colors hover:border-[#E6BF5E] whitespace-nowrap"
        >
          {soundEnabled ? (
            <Volume2 className="h-4 w-4 text-[#E6BF5E]" aria-hidden="true" />
          ) : (
            <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
          )}
          {soundEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}
        </button>
      </div>

      <QrShareModal open={qrOpen} onClose={() => setQrOpen(false)} />

      {/* Luxury center title plaque */}
      <div className="relative z-10 mx-4 max-w-2xl rounded-3xl border border-[#E6BF5E]/55 bg-[#081612]/92 px-8 py-9 text-center shadow-[0_28px_72px_rgba(0,0,0,0.65)] animate-soft-enter sm:px-12 sm:py-11">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.2em] text-[#E6BF5E] uppercase">
          <Sparkles className="h-3.5 w-3.5 text-[#F4D986]" aria-hidden="true" />
          19 Làng Nghề Truyền Thống Việt Nam
          <Sparkles className="h-3.5 w-3.5 text-[#F4D986]" aria-hidden="true" />
        </p>

        <h1
          className="mt-3 font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-[#F6E4B5] sm:text-6xl"
          style={{ textWrap: 'balance' }}
        >
          Khám Phá Làng Nghề
        </h1>

        <div
          className="mx-auto mt-4 h-0.5 w-24 rounded-full bg-gradient-to-r from-transparent via-[#E6BF5E] to-transparent"
          aria-hidden="true"
        />

        <p className="mx-auto mt-4 max-w-lg text-sm font-medium leading-relaxed text-[#D8E2DC] sm:text-base">
          Chọn nhân vật 3D xoay 360°, tung 2 xúc xắc qua <strong>19 làng nghề chân thực</strong>, thu thập Ấn Hoa Sen và chinh phục 3 thẻ nhiệm vụ!
        </p>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={onStart}
            className="inline-flex min-h-[54px] items-center gap-3 rounded-xl bg-gradient-to-b from-[#F4D986] to-[#C9962B] px-11 py-3 text-sm font-extrabold tracking-wider text-[#0A1713] shadow-[0_12px_32px_rgba(230,191,94,0.34)] transition-transform duration-150 hover:scale-[1.04] whitespace-nowrap"
          >
            BẮT ĐẦU NGAY
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </main>
  );
}
