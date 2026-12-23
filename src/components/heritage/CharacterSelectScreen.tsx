import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Check,
  Map as MapIcon,
  Play,
  Rotate3D,
  Shuffle,
  User,
} from 'lucide-react';
import {
  CHARACTERS,
  MAP_REGIONS,
  shuffle,
  type QuizTimeOption,
} from '../../data/heritageData';
import { CHARACTER_3D_STYLES } from '../../lib/character3dModels';
import { renderAllCharacter3DSnapshots } from '../../lib/character3dSnapshots';
import type { MapRegionId, PlayerSetupSlot, WrongPenaltyMode } from '../../types/heritage';
import Character3DViewer from './Character3DViewer';

interface CharacterSelectScreenProps {
  slots: PlayerSetupSlot[];
  wrongPenalty: WrongPenaltyMode;
  quizTimeSeconds: QuizTimeOption;
  selectedMapId: MapRegionId;
  onChangeMap: (mapId: MapRegionId) => void;
  onChangeCount: (count: 2 | 3 | 4) => void;
  onUpdateSlot: (index: number, patch: Partial<PlayerSetupSlot>) => void;
  onShuffleAssign: (shuffledOrder: string[]) => void;
  onBack: () => void;
  onConfirmStart: () => void;
}

export default function CharacterSelectScreen({
  slots,
  quizTimeSeconds,
  selectedMapId,
  onChangeMap,
  onChangeCount,
  onUpdateSlot,
  onShuffleAssign,
  onBack,
  onConfirmStart,
}: CharacterSelectScreenProps) {
  const [focusedIdx, setFocusedIdx] = useState(0);
  const [catalog, setCatalog] = useState(() => CHARACTERS);
  const [snapshots, setSnapshots] = useState<Record<string, string>>({});
  // Track which player slots have explicitly clicked a character so pedestal stays EMPTY until chosen!
  const [chosenSlots, setChosenSlots] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const rendered = renderAllCharacter3DSnapshots(CHARACTERS.map((c) => c.id));
    setSnapshots(rendered);
  }, []);

  const safeIdx = Math.min(focusedIdx, slots.length - 1);
  const focusedSlot = slots[safeIdx];
  const hasChosen = !!chosenSlots[safeIdx];
  const focusedChar = hasChosen
    ? (CHARACTERS.find((c) => c.id === focusedSlot.characterId) ?? CHARACTERS[0])
    : null;
  const activeRegion = MAP_REGIONS.find((m) => m.id === selectedMapId) ?? MAP_REGIONS[0];

  const isSoloBotMode = slots.length === 2 && slots[0].isBot === false && slots[1].isBot === true;

  const handleSelectPresetMode = (mode: 'solo_bot' | 'duo_human' | 'trio' | 'quad') => {
    if (mode === 'solo_bot') {
      onChangeCount(2);
      onUpdateSlot(0, { isBot: false });
      onUpdateSlot(1, { isBot: true });
      setFocusedIdx(0);
    } else if (mode === 'duo_human') {
      onChangeCount(2);
      onUpdateSlot(0, { isBot: false });
      onUpdateSlot(1, { isBot: false });
      setFocusedIdx(0);
    } else if (mode === 'trio') {
      onChangeCount(3);
      setFocusedIdx(0);
    } else {
      onChangeCount(4);
      setFocusedIdx(0);
    }
  };

  const handlePickCharacter = (charId: string) => {
    const ownerIdx = slots.findIndex((s, i) => s.characterId === charId && chosenSlots[i]);
    if (ownerIdx !== -1 && ownerIdx !== safeIdx) return;
    onUpdateSlot(safeIdx, { characterId: charId });
    setChosenSlots((prev) => ({ ...prev, [safeIdx]: true }));
  };

  const handleReshuffle = () => {
    const nextOrder = shuffle(CHARACTERS);
    setCatalog(nextOrder);
    onShuffleAssign(nextOrder.map((c) => c.id));
    const allChosen: Record<number, boolean> = {};
    slots.forEach((_, i) => {
      allChosen[i] = true;
    });
    setChosenSlots(allChosen);
  };

  return (
    <main className="relative flex h-screen w-screen flex-col overflow-hidden bg-[#07110E] text-[#FBF7EE]">
      {/* Luxury dark obsidian-emerald & brushed-gold gallery backdrop */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 68% 42%, rgba(212, 164, 66, 0.16) 0%, rgba(16, 46, 38, 0.42) 38%, rgba(6, 15, 13, 0.96) 78%), linear-gradient(135deg, #071310 0%, #0D1F1B 48%, #101417 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E6BF5E]/60 to-transparent"
        aria-hidden="true"
      />

      {/* Top Boutique Header Bar */}
      <header className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-b border-[#E6BF5E]/20 bg-[#081512]/92 px-4 py-2 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E6BF5E]/35 bg-[#122620] px-3 py-1.5 text-xs font-semibold text-[#F3DFAB] transition-colors hover:border-[#E6BF5E]/70 whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#E6BF5E]" aria-hidden="true" />
            Luật chơi
          </button>
          <div className="hidden sm:block">
            <h1 className="font-display text-lg font-bold tracking-tight text-[#F6E4B5]">
              Chọn 19 Nghề Nghiệp 3D &amp; 4 Bản Đồ Miền
            </h1>
            <p className="text-[11px] text-[#B7C7BF]">
              Bấm chọn nhân vật bên trái để hiện lên bục 3D · ({quizTimeSeconds}s/câu)
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-[#E6BF5E]/25 bg-[#050C0A] p-1">
            {(
              [
                ['solo_bot', '1 vs Máy'],
                ['duo_human', '2 Người'],
                ['trio', '3'],
                ['quad', '4'],
              ] as const
            ).map(([key, label]) => {
              const active =
                (key === 'solo_bot' && isSoloBotMode) ||
                (key === 'duo_human' && slots.length === 2 && !isSoloBotMode) ||
                (key === 'trio' && slots.length === 3) ||
                (key === 'quad' && slots.length === 4);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectPresetMode(key)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#E6BF5E] text-[#091512]'
                      : 'text-[#C8D4CE] hover:bg-white/10'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={handleReshuffle}
            title="Xáo trộn và chọn ngẫu nhiên 19 nghề nghiệp"
            className="inline-flex items-center gap-1 rounded-lg border border-[#E6BF5E]/35 bg-[#122620] px-2.5 py-1.5 text-xs font-semibold text-[#F3DFAB] transition-colors hover:border-[#E6BF5E]/70 whitespace-nowrap"
          >
            <Shuffle className="h-3.5 w-3.5 text-[#E6BF5E]" aria-hidden="true" />
            Trộn
          </button>
          <button
            type="button"
            onClick={onConfirmStart}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-b from-[#F4D986] to-[#C9962B] px-5 py-1.5 text-xs font-extrabold tracking-wide text-[#0A1713] shadow-[0_6px_22px_rgba(230,191,94,0.35)] transition-transform hover:scale-[1.03] whitespace-nowrap"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            VÀO CHƠI
          </button>
        </div>
      </header>

      {/* Main Split Luxury Storefront: Left 2-Column Scroll Catalog | Right Live 3D Pedestal + 4 Regional Maps */}
      <div className="relative z-10 grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[440px_1fr] xl:grid-cols-[480px_1fr]">
        {/* LEFT COLUMN: 2-column vertical-scrolling Boutique Storefront (19 diverse career models) */}
        <aside className="flex min-h-0 flex-col border-b border-[#E6BF5E]/20 bg-[#0A1814]/88 lg:border-b-0 lg:border-r">
          <div className="flex shrink-0 items-center justify-between border-b border-[#E6BF5E]/15 px-4 py-2">
            <span className="text-[11px] font-bold tracking-[0.14em] text-[#E6BF5E] uppercase">
              19 Nghề Nghiệp ({CHARACTERS.length} Mô Hình)
            </span>
            <span className="text-[11px] text-[#9FB2A9]">
              Kéo xuống xem tất cả ↓
            </span>
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-2 gap-3 overflow-y-auto p-3.5 sm:p-4">
            {catalog.map((char, idx) => {
              const ownerIdx = slots.findIndex((s, i) => s.characterId === char.id && chosenSlots[i]);
              const isMine = ownerIdx === safeIdx;
              const takenByOther = ownerIdx !== -1 && ownerIdx !== safeIdx;
              const styleDef = CHARACTER_3D_STYLES[char.id];
              const glow = styleDef?.backdropGlow ?? char.color;
              const previewSrc = snapshots[char.id];

              return (
                <button
                  key={char.id}
                  type="button"
                  disabled={takenByOther}
                  onClick={() => handlePickCharacter(char.id)}
                  className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-all ${
                    isMine
                      ? 'border-[#E6BF5E] bg-[#142D26] shadow-[0_0_26px_rgba(230,191,94,0.34)] ring-1 ring-[#E6BF5E]/70'
                      : takenByOther
                        ? 'cursor-not-allowed border-white/10 bg-[#0C1412]/70 opacity-45'
                        : 'border-[#E6BF5E]/25 bg-[#0E1E1A] hover:border-[#E6BF5E]/75 hover:bg-[#132922]'
                  }`}
                >
                  {/* Display Box showing the FULL rendered 3D character + career prop */}
                  <div
                    className="relative flex aspect-square w-full items-center justify-center overflow-hidden p-1.5"
                    style={{
                      background: `radial-gradient(circle at 50% 42%, ${glow}55 0%, rgba(10, 24, 20, 0.94) 72%)`,
                    }}
                  >
                    {previewSrc ? (
                      <img
                        src={previewSrc}
                        alt={char.name}
                        className="h-full w-full object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.55)] transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <span className="text-xs font-bold text-[#9EB2A8]">Đang tạo 3D...</span>
                    )}
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-[#071310]/90 px-1.5 py-0.5 text-[10px] font-bold text-[#F4D986] ring-1 ring-[#E6BF5E]/35">
                      #{idx + 1}
                    </span>
                    {isMine && (
                      <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#E6BF5E] text-[#091512]">
                        <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                      </span>
                    )}
                    {takenByOther && (
                      <span className="absolute right-2 top-2 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                        P{ownerIdx + 1} chọn
                      </span>
                    )}
                  </div>

                  {/* Boutique plaque caption */}
                  <div
                    className="flex flex-1 flex-col justify-between border-t p-2.5"
                    style={{ borderColor: `${glow}45` }}
                  >
                    <div>
                      <p className="truncate font-display text-sm font-bold text-[#FBF7EE]">
                        {char.name}
                      </p>
                      <p className="truncate text-[10px] font-semibold" style={{ color: glow }}>
                        {char.hometown}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* RIGHT COLUMN: Live 3D Showroom Pedestal (EMPTY until chosen!) + Player Name + 4 Regional Maps */}
        <section className="relative flex min-h-0 flex-1 flex-col justify-between overflow-hidden">
          {/* Player Slot Tabs + Editable Self-Name Input */}
          <div className="relative z-10 flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-b border-[#E6BF5E]/15 bg-[#07120F]/92 px-4 py-2 sm:px-6">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {slots.map((slot, idx) => {
                const c = CHARACTERS.find((ch) => ch.id === slot.characterId) ?? CHARACTERS[0];
                const isActive = idx === safeIdx;
                const slotPicked = !!chosenSlots[idx];
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setFocusedIdx(idx)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors whitespace-nowrap ${
                      isActive
                        ? 'border-[#E6BF5E] bg-[#163029] text-[#FBF7EE]'
                        : 'border-white/10 bg-[#0A1714] text-[#9EB2A8] hover:border-[#E6BF5E]/40'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: slotPicked ? c.color : '#475569' }}
                    />
                    <span className="font-bold">
                      P{idx + 1}: {slot.name.trim() || (slotPicked ? c.name : 'Chưa chọn')}
                    </span>
                    {slot.isBot && <span className="text-[10px] text-sky-300">(Máy)</span>}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2 text-[11px] font-semibold text-[#D5C392]">
                <span>Tên P{safeIdx + 1}:</span>
                <input
                  type="text"
                  maxLength={20}
                  value={focusedSlot.name}
                  placeholder="Tự nhập tên của bạn..."
                  onChange={(e) => onUpdateSlot(safeIdx, { name: e.target.value })}
                  className="w-40 rounded-lg border border-[#E6BF5E]/50 bg-[#050C0A] px-3 py-1.5 text-xs font-bold text-[#FBF7EE] placeholder:font-normal placeholder:text-[#6D8279] focus:border-[#F4D986] focus:outline-none"
                />
              </label>

              <button
                type="button"
                onClick={() => onUpdateSlot(safeIdx, { isBot: !focusedSlot.isBot })}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
                  focusedSlot.isBot
                    ? 'border-sky-400/55 bg-sky-950/90 text-sky-200 hover:bg-sky-900'
                    : 'border-emerald-400/55 bg-emerald-950/90 text-emerald-200 hover:bg-emerald-900'
                }`}
              >
                {focusedSlot.isBot ? <Bot className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
                {focusedSlot.isBot ? 'Máy' : 'Người'}
              </button>
            </div>
          </div>

          {/* LIVE 3D THREE.JS STAGE — starts EMPTY until user picks a character! */}
          <div className="relative min-h-[220px] flex-1 w-full">
            <Character3DViewer
              characterId={focusedChar ? focusedChar.id : null}
              accentColor={focusedChar ? focusedChar.color : '#E6BF5E'}
            />

            {!focusedChar ? (
              <div className="pointer-events-none absolute inset-x-0 top-1/3 flex flex-col items-center justify-center px-6 text-center">
                <span className="rounded-full border border-[#E6BF5E]/40 bg-[#07120F]/92 px-4 py-1.5 text-xs font-bold text-[#F4D986]">
                  Bục trưng bày 3D đang trống
                </span>
                <p className="mt-2 max-w-xs text-xs text-[#C6D4CD]">
                  Hãy bấm chọn 1 trong 19 nhân vật bên trái để hiện lên bục xoay 360° tại đây.
                </p>
              </div>
            ) : (
              <span className="pointer-events-none absolute right-4 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#E6BF5E]/35 bg-[#07120F]/90 px-3 py-1 text-[10px] font-semibold text-[#E6BF5E]">
                <Rotate3D className="h-3 w-3" aria-hidden="true" />
                Kéo chuột để xoay 360°
              </span>
            )}
          </div>

          {/* 4 REGIONAL MAP SELECTOR STRIP (Miền Bắc / Miền Tây / Miền Trung / Miền Nam) */}
          <div className="relative z-10 shrink-0 border-t border-[#E6BF5E]/20 bg-[#071310]/94 px-4 py-2.5 sm:px-5">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.16em] text-[#E6BF5E] uppercase">
                <MapIcon className="h-3 w-3" aria-hidden="true" />
                Chọn Bản Đồ Vùng Miền (4 Map)
              </span>
              <span className="text-[11px] font-semibold text-[#F4D986]">
                Đang chọn: {activeRegion.name}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {MAP_REGIONS.map((region) => {
                const isSelected = region.id === selectedMapId;
                return (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => onChangeMap(region.id)}
                    className={`group relative overflow-hidden rounded-lg border text-left transition-all ${
                      isSelected
                        ? 'border-[#F4D986] ring-1 ring-[#F4D986]/70 shadow-[0_0_16px_rgba(244,217,134,0.28)]'
                        : 'border-white/15 opacity-80 hover:border-[#E6BF5E]/60 hover:opacity-100'
                    }`}
                  >
                    <div className="relative h-14 w-full overflow-hidden">
                      <img
                        src={region.image}
                        alt={region.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-[#050C0A]/92 via-[#050C0A]/30 to-transparent"
                        aria-hidden="true"
                      />
                      <div className="absolute inset-x-2 bottom-1 flex items-center justify-between">
                        <span className="font-display text-xs font-extrabold text-[#FBF7EE]">
                          {region.name}
                        </span>
                        {isSelected && (
                          <Check className="h-3.5 w-3.5 text-[#F4D986]" aria-hidden="true" />
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Plaque + Start Game Button */}
          <div className="relative z-10 flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#E6BF5E]/15 bg-[#081512]/96 px-5 py-2.5">
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-[0.14em] text-[#E6BF5E] uppercase">
                {focusedChar
                  ? `Người chơi ${safeIdx + 1} · ${focusedChar.hometown}`
                  : `Người chơi ${safeIdx + 1} · Chưa chọn nhân vật`}
              </p>
              <h2 className="truncate font-display text-lg font-bold text-[#FBF7EE]">
                {focusedChar
                  ? `${focusedSlot.name.trim() || focusedChar.name}${
                      focusedSlot.name.trim() && focusedSlot.name.trim() !== focusedChar.name
                        ? ` (${focusedChar.name})`
                        : ''
                    }`
                  : 'Chọn 1 nghề nghiệp bên trái'}
              </h2>
            </div>

            <button
              type="button"
              onClick={onConfirmStart}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#F4D986] to-[#C9962B] px-6 py-2.5 text-sm font-extrabold tracking-wide text-[#0A1713] shadow-[0_8px_28px_rgba(230,191,94,0.32)] transition-transform hover:scale-[1.03] whitespace-nowrap"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              Vào {activeRegion.name}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
