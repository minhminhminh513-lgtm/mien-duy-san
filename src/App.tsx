import { useCallback, useEffect, useState } from 'react';
import TitleScreen from './components/heritage/TitleScreen';
import RulesScreen from './components/heritage/RulesScreen';
import CharacterSelectScreen from './components/heritage/CharacterSelectScreen';
import HeritageGame from './components/heritage/HeritageGame';
import { CHARACTERS, type QuizTimeOption } from './data/heritageData';
import { sound } from './lib/audio';
import { loadStats, saveStats } from './lib/storage';
import type {
  MapRegionId,
  PlayerSetupSlot,
  ScreenPhase,
  WrongPenaltyMode,
} from './types/heritage';

function createDefaultSlots(count: 2 | 3 | 4): PlayerSetupSlot[] {
  return Array.from({ length: count }, (_, idx) => {
    const char = CHARACTERS[idx] ?? CHARACTERS[0];
    return {
      id: `p-${idx + 1}`,
      name: '',
      characterId: char.id,
      isBot: idx > 0,
    };
  });
}

export default function App() {
  const [phase, setPhase] = useState<ScreenPhase>('TITLE');
  const [wrongPenalty, setWrongPenalty] = useState<WrongPenaltyMode>('lose_lotus');
  const [quizTimeSeconds, setQuizTimeSeconds] = useState<QuizTimeOption>(20);
  const [selectedMapId, setSelectedMapId] = useState<MapRegionId>('bac');
  const [slots, setSlots] = useState<PlayerSetupSlot[]>(() => createDefaultSlots(2));
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => loadStats().soundEnabled);

  useEffect(() => {
    sound.setEnabled(soundEnabled);
    const current = loadStats();
    saveStats({ ...current, soundEnabled });
  }, [soundEnabled]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      sound.setEnabled(next);
      if (next) sound.click();
      return next;
    });
  }, []);

  const handleChangeCount = useCallback((count: 2 | 3 | 4) => {
    sound.click();
    setSlots((prev) => {
      if (count < prev.length) return prev.slice(0, count);
      const next = [...prev];
      const used = new Set(next.map((s) => s.characterId));
      while (next.length < count) {
        const available =
          CHARACTERS.find((c) => !used.has(c.id)) ?? CHARACTERS[next.length % CHARACTERS.length];
        used.add(available.id);
        next.push({
          id: `p-${next.length + 1}`,
          name: '',
          characterId: available.id,
          isBot: true,
        });
      }
      return next;
    });
  }, []);

  const handleUpdateSlot = useCallback((index: number, patch: Partial<PlayerSetupSlot>) => {
    setSlots((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }, []);

  const handleShuffleAssign = useCallback((shuffledOrder: string[]) => {
    sound.dice();
    setSlots((prev) =>
      prev.map((slot, idx) => ({
        ...slot,
        characterId: shuffledOrder[idx % shuffledOrder.length],
      })),
    );
  }, []);

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#0E1521] text-[#F1F5F9]">
      {phase === 'TITLE' && (
        <TitleScreen
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onStart={() => {
            sound.click();
            setPhase('RULES');
          }}
        />
      )}

      {phase === 'RULES' && (
        <RulesScreen
          wrongPenalty={wrongPenalty}
          quizTimeSeconds={quizTimeSeconds}
          onChangePenalty={(mode) => {
            sound.click();
            setWrongPenalty(mode);
          }}
          onChangeQuizTime={(sec) => {
            sound.click();
            setQuizTimeSeconds(sec);
          }}
          onBack={() => {
            sound.click();
            setPhase('TITLE');
          }}
          onNext={() => {
            sound.click();
            setPhase('CHARACTER_SELECT');
          }}
        />
      )}

      {phase === 'CHARACTER_SELECT' && (
        <CharacterSelectScreen
          slots={slots}
          wrongPenalty={wrongPenalty}
          quizTimeSeconds={quizTimeSeconds}
          selectedMapId={selectedMapId}
          onChangeMap={(mapId) => {
            sound.click();
            setSelectedMapId(mapId);
          }}
          onChangeCount={handleChangeCount}
          onUpdateSlot={handleUpdateSlot}
          onShuffleAssign={handleShuffleAssign}
          onBack={() => {
            sound.click();
            setPhase('RULES');
          }}
          onConfirmStart={() => {
            sound.win();
            setPhase('PLAYING');
          }}
        />
      )}

      {phase === 'PLAYING' && (
        <HeritageGame
          setupSlots={slots}
          wrongPenalty={wrongPenalty}
          quizTimeSeconds={quizTimeSeconds}
          selectedMapId={selectedMapId}
          onChangeMap={(mapId) => {
            sound.click();
            setSelectedMapId(mapId);
          }}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onBackToTitle={() => {
            sound.click();
            setPhase('TITLE');
          }}
          onBackToCharacterSelect={() => {
            sound.click();
            setPhase('CHARACTER_SELECT');
          }}
        />
      )}
    </div>
  );
}
