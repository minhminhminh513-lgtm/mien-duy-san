import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  CheckCircle2,
  Eye,
  Footprints,
  RotateCcw,
  Search,
  Sparkles,
  Store,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CHARACTERS,
  CRAFTS_19,
  CRAFT_META,
  HANDBOOK_ENTRIES,
  NODE_MAP,
  computeCollectionScore,
  createCollectionDeck,
  createEventDeck,
  createMissionDeck,
  createQuizDeck,
  isMissionSatisfied,
  shuffle,
  type QuizTimeOption,
} from '../../data/heritageData';
import { sound } from '../../lib/audio';
import type {
  ActiveQuizState,
  CollectionCard,
  EventCard,
  LogEntry,
  MapRegionId,
  MissionCard,
  PendingCollectionPick,
  PlayerSetupSlot,
  PlayerState,
  QuizCard,
  TradeProposal,
  TurnStep,
  WrongPenaltyMode,
} from '../../types/heritage';
import BoardView from './BoardView';
import DiceBasket from './DiceBasket';
import {
  EventModal,
  HubModal,
  MarketPickModal,
  MissionModal,
  QuizModal,
  TradeModal,
} from './HeritageModals';

interface HeritageGameProps {
  setupSlots: PlayerSetupSlot[];
  wrongPenalty: WrongPenaltyMode;
  quizTimeSeconds: QuizTimeOption;
  selectedMapId: MapRegionId;
  onChangeMap: (mapId: MapRegionId) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onBackToTitle: () => void;
  onBackToCharacterSelect: () => void;
}

const ROLL_COUNTDOWN_SECONDS = 10;

function buildInitialGame(slots: PlayerSetupSlot[]) {
  const colDeck = createCollectionDeck();
  const market = colDeck.splice(0, 3);
  const quizDeck = createQuizDeck();
  const eventDeck = createEventDeck();
  const missionDeck = createMissionDeck();

  const players: PlayerState[] = slots.map((s) => {
    const ch = CHARACTERS.find((c) => c.id === s.characterId);
    return {
      id: s.id,
      name: s.name.trim() || ch?.name || 'Người chơi',
      characterId: s.characterId,
      isBot: s.isBot,
      nodeId: 'O0',
      prevNodeId: null,
      lotus: 2,
      collection: [],
      secretMission: missionDeck.shift() ?? null,
      completedMissions: [],
      skipNextTurn: false,
    };
  });

  return { players, market, colDeck, quizDeck, eventDeck, missionDeck };
}

export default function HeritageGame({
  setupSlots,
  wrongPenalty,
  quizTimeSeconds,
  selectedMapId,
  onChangeMap,
  soundEnabled,
  onToggleSound,
  onBackToTitle,
  onBackToCharacterSelect,
}: HeritageGameProps) {
  const init = useMemo(() => buildInitialGame(setupSlots), [setupSlots]);

  const [players, setPlayers] = useState<PlayerState[]>(init.players);
  const [activeIdx, setActiveIdx] = useState(0);
  const [turnStep, setTurnStep] = useState<TurnStep>('ROLL');
  const [dice, setDice] = useState<[number, number]>([1, 1]);
  const [rolling, setRolling] = useState(false);
  const [showDiceResult, setShowDiceResult] = useState(false);
  const [rollCountdown, setRollCountdown] = useState(ROLL_COUNTDOWN_SECONDS);
  const [stepsLeft, setStepsLeft] = useState(0);
  const [pendingDoubleBonus, setPendingDoubleBonus] = useState(false);
  const [extraRollsUsed, setExtraRollsUsed] = useState(0);
  const [eventChainDepth, setEventChainDepth] = useState(0);

  // Decks
  const [marketCards, setMarketCards] = useState<CollectionCard[]>(init.market);
  const [collectionDeck, setCollectionDeck] = useState<CollectionCard[]>(init.colDeck);
  const [quizDeck, setQuizDeck] = useState<QuizCard[]>(init.quizDeck);
  const [eventDeck, setEventDeck] = useState<EventCard[]>(init.eventDeck);
  const [eventDiscard, setEventDiscard] = useState<EventCard[]>([]);
  const [missionDeck, setMissionDeck] = useState<MissionCard[]>(init.missionDeck);

  // Active modals & floating drawers
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuizState | null>(null);
  const [handbookOpen, setHandbookOpen] = useState(false);
  const [quickHandbookModal, setQuickHandbookModal] = useState(false);
  const [marketDrawerOpen, setMarketDrawerOpen] = useState(false);
  const [activeEvent, setActiveEvent] = useState<EventCard | null>(null);
  const [pendingPick, setPendingPick] = useState<PendingCollectionPick | null>(null);
  const [hubOpen, setHubOpen] = useState(false);
  const [missionModalOpen, setMissionModalOpen] = useState(false);
  const [tradeOpen, setTradeOpen] = useState(false);
  const [gameOverWinner, setGameOverWinner] = useState<PlayerState[] | null>(null);
  const [freeWalkMode, setFreeWalkMode] = useState(false);
  const [inspectedCraftId, setInspectedCraftId] = useState<string | null>(null);
  const [handbookSearch, setHandbookSearch] = useState('');

  const [latestLog, setLatestLog] = useState<LogEntry>({
    id: 'start',
    text: `Bắt đầu ván đấu! ${init.players[0].name} xuất phát từ Trạm Tây Bắc.`,
    tone: 'info',
  });

  const botTimerRef = useRef<number | null>(null);
  const rollIntervalRef = useRef<number | null>(null);
  const rollRevealTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (botTimerRef.current !== null) {
      window.clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
    if (rollIntervalRef.current !== null) {
      window.clearInterval(rollIntervalRef.current);
      rollIntervalRef.current = null;
    }
    if (rollRevealTimerRef.current !== null) {
      window.clearTimeout(rollRevealTimerRef.current);
      rollRevealTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const addLog = useCallback((text: string, tone: LogEntry['tone'] = 'info') => {
    setLatestLog({ id: `${Date.now()}-${Math.random()}`, text, tone });
  }, []);

  const activePlayer = players[activeIdx];
  const activeChar = CHARACTERS.find((c) => c.id === activePlayer.characterId) ?? CHARACTERS[0];
  const leftNeighbor = players[(activeIdx + 1) % players.length];
  const activeMissionReady = activePlayer
    ? isMissionSatisfied(activePlayer, activePlayer.secretMission)
    : false;

  // Compute valid forward neighbors (strictly forbid going backwards in same turn)
  // In free-walk exploration mode, ALL adjacent nodes are immediately walkable!
  const validNextNodeIds = useMemo(() => {
    if (!activePlayer) return [];
    const cur = NODE_MAP[activePlayer.nodeId];
    if (!cur) return [];
    if (freeWalkMode) return cur.neighbors;
    if (turnStep !== 'MOVE' || stepsLeft <= 0) return [];
    const forward = cur.neighbors.filter((id) => id !== activePlayer.prevNodeId);
    return forward.length > 0 ? forward : cur.neighbors;
  }, [activePlayer, freeWalkMode, stepsLeft, turnStep]);

  const handleMoveOrWalk = useCallback(
    (targetId: string) => {
      if (freeWalkMode) {
        sound.step();
        const targetNode = NODE_MAP[targetId];
        setPlayers((prev) =>
          prev.map((p, idx) =>
            idx === activeIdx ? { ...p, prevNodeId: p.nodeId, nodeId: targetId } : p,
          ),
        );
        if (targetNode?.craftId) {
          setInspectedCraftId(targetNode.craftId);
          addLog(`Đang tham quan ${targetNode.label} (${targetNode.sublabel}).`, 'info');
        }
        return;
      }
      // Normal dice step handling is triggered by stepToNode below
    },
    [activeIdx, addLog, freeWalkMode],
  );

  // Keyboard arrow / WASD roaming in Free Walk mode
  useEffect(() => {
    if (!freeWalkMode || activeQuiz || quickHandbookModal || gameOverWinner) return;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      let dx = 0;
      let dy = 0;
      if (k === 'arrowup' || k === 'w') dy = -1;
      else if (k === 'arrowdown' || k === 's') dy = 1;
      else if (k === 'arrowleft' || k === 'a') dx = -1;
      else if (k === 'arrowright' || k === 'd') dx = 1;
      else return;

      e.preventDefault();
      const cur = NODE_MAP[activePlayer.nodeId];
      if (!cur) return;
      let bestId: string | null = null;
      let bestDot = 0.2;
      for (const nbId of cur.neighbors) {
        const nb = NODE_MAP[nbId];
        if (!nb) continue;
        const vx = nb.x - cur.x;
        const vy = nb.y - cur.y;
        const len = Math.hypot(vx, vy) || 1;
        const dot = (vx / len) * dx + (vy / len) * dy;
        if (dot > bestDot) {
          bestDot = dot;
          bestId = nbId;
        }
      }
      if (bestId) handleMoveOrWalk(bestId);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activePlayer?.nodeId, activeQuiz, freeWalkMode, gameOverWinner, handleMoveOrWalk, quickHandbookModal]);

  // Refill market helper
  const drawMarketReplacement = useCallback(
    (remainingMarket: CollectionCard[], currentDeck: CollectionCard[]) => {
      const nextMarket = [...remainingMarket];
      const nextDeck = [...currentDeck];
      while (nextMarket.length < 3 && nextDeck.length > 0) {
        nextMarket.push(nextDeck.shift()!);
      }
      setMarketCards(nextMarket);
      setCollectionDeck(nextDeck);
    },
    [],
  );

  // Trigger landing resolution (Step 2)
  const resolveLandingNode = useCallback(
    (nodeId: string, playerSnap: PlayerState, chainDepth: number) => {
      const node = NODE_MAP[nodeId];
      if (!node) {
        setTurnStep('STEP_3_ACTIONS');
        return;
      }

      if (node.type === 'village') {
        if (quizDeck.length === 0) {
          addLog('Hết thẻ câu hỏi, chuyển sang Bước 3.', 'warn');
          setTurnStep('STEP_3_ACTIONS');
          return;
        }
        const [card, ...rest] = quizDeck;
        setQuizDeck([...rest, card]);
        setActiveQuiz({
          card,
          usedHandbook: false,
          timeLeft: quizTimeSeconds,
          selectedOption: null,
          result: 'answering',
          rewardText: '',
          penaltyText: '',
        });
        setHandbookOpen(false);
        setTurnStep('RESOLVE_NODE');
        addLog(`${playerSnap.name} ghé ${node.label} · Rút thẻ câu hỏi đỏ (${quizTimeSeconds}s).`, 'info');
      } else if (node.type === 'event') {
        if (chainDepth > 1) {
          addLog('Đã đạt tối đa 1 sự kiện nối tiếp, sang Bước 3.', 'warn');
          setTurnStep('STEP_3_ACTIONS');
          return;
        }
        let deck = [...eventDeck];
        let discard = [...eventDiscard];
        if (deck.length === 0) {
          deck = shuffle(discard);
          discard = [];
        }
        const card = deck.shift()!;
        discard.push(card);
        setEventDeck(deck);
        setEventDiscard(discard);
        setActiveEvent(card);
        setEventChainDepth(chainDepth);
        setTurnStep('RESOLVE_NODE');
        addLog(`${playerSnap.name} dừng ô ? · ${card.title}.`, 'event');
      } else {
        setHubOpen(true);
        setTurnStep('RESOLVE_NODE');
        addLog(`${playerSnap.name} dừng tại ${node.label}.`, 'info');
      }
    },
    [addLog, eventDeck, eventDiscard, quizDeck, quizTimeSeconds],
  );

  // Move one step forward
  const stepToNode = useCallback(
    (targetId: string) => {
      if (turnStep !== 'MOVE' || stepsLeft <= 0) return;
      sound.step();
      const nextLeft = stepsLeft - 1;
      const movedPlayer: PlayerState = {
        ...activePlayer,
        prevNodeId: activePlayer.nodeId,
        nodeId: targetId,
      };

      setPlayers((prev) => prev.map((p, idx) => (idx === activeIdx ? movedPlayer : p)));
      setStepsLeft(nextLeft);

      if (nextLeft === 0) {
        window.setTimeout(() => {
          resolveLandingNode(targetId, movedPlayer, eventChainDepth);
        }, 300);
      }
    },
    [activeIdx, activePlayer, eventChainDepth, resolveLandingNode, stepsLeft, turnStep],
  );

  // Auto-advance straight non-branching segments so character runs smoothly across the village
  useEffect(() => {
    if (turnStep !== 'MOVE' || stepsLeft <= 0 || validNextNodeIds.length !== 1) return;
    if (activePlayer.isBot) return;
    const t = window.setTimeout(() => {
      stepToNode(validNextNodeIds[0]);
    }, 280);
    return () => window.clearTimeout(t);
  }, [activePlayer?.isBot, stepToNode, stepsLeft, turnStep, validNextNodeIds]);

  // Step 1: Roll 2 dice inside bamboo basket
  const handleRollDice = useCallback(() => {
    if (turnStep !== 'ROLL' || rolling || showDiceResult || gameOverWinner) return;
    sound.dice();
    setRolling(true);

    let ticks = 0;
    rollIntervalRef.current = window.setInterval(() => {
      setDice([
        1 + Math.floor(Math.random() * 6),
        1 + Math.floor(Math.random() * 6),
      ]);
      ticks += 1;
      if (ticks >= 10) {
        if (rollIntervalRef.current !== null) {
          window.clearInterval(rollIntervalRef.current);
          rollIntervalRef.current = null;
        }
        const d1 = 1 + Math.floor(Math.random() * 6);
        const d2 = 1 + Math.floor(Math.random() * 6);
        const total = d1 + d2;
        const isDouble = d1 === d2;

        setDice([d1, d2]);
        setRolling(false);
        setShowDiceResult(true);

        if (isDouble) {
          if (extraRollsUsed < 1) {
            setPendingDoubleBonus(true);
            addLog(`${activePlayer.name} tung đôi (${d1}-${d2}) = ${total} bước! Xong Bước 3 sẽ tung thêm 1 lần.`, 'good');
          } else {
            setPendingDoubleBonus(false);
            addLog(`${activePlayer.name} lại tung đôi (${d1}-${d2}) nhưng đã dùng quyền tung thêm.`, 'warn');
          }
        } else {
          addLog(`${activePlayer.name} tung ra ${d1} + ${d2} = ${total} bước.`, 'info');
        }

        // Briefly showcase result inside the bamboo basket, then hide basket & run token!
        rollRevealTimerRef.current = window.setTimeout(() => {
          setShowDiceResult(false);
          setStepsLeft(total);
          setEventChainDepth(0);
          setPlayers((prev) =>
            prev.map((p, idx) => (idx === activeIdx ? { ...p, prevNodeId: null } : p)),
          );
          setTurnStep('MOVE');
          rollRevealTimerRef.current = null;
        }, 950);
      }
    }, 68);
  }, [activeIdx, activePlayer?.name, addLog, extraRollsUsed, gameOverWinner, rolling, showDiceResult, turnStep]);

  // Reset 10-second basket countdown whenever a new ROLL turn starts
  useEffect(() => {
    if (turnStep === 'ROLL' && !rolling && !showDiceResult) {
      setRollCountdown(ROLL_COUNTDOWN_SECONDS);
    }
  }, [activeIdx, rolling, showDiceResult, turnStep]);

  // Auto-roll when 10s countdown reaches 0 for human player!
  useEffect(() => {
    if (freeWalkMode || gameOverWinner || turnStep !== 'ROLL' || activePlayer.isBot || rolling || showDiceResult) {
      return;
    }
    if (rollCountdown <= 0) {
      addLog(`Hết 10 giây — tự động tung xúc xắc cho ${activePlayer.name}!`, 'warn');
      handleRollDice();
      return;
    }
    const t = window.setTimeout(() => {
      setRollCountdown((c) => c - 1);
    }, 1000);
    return () => window.clearTimeout(t);
  }, [activePlayer?.isBot, activePlayer?.name, addLog, gameOverWinner, handleRollDice, rollCountdown, rolling, showDiceResult, turnStep]);

  // Quiz countdown timer (uses selected 10 / 20 / 30s!)
  useEffect(() => {
    if (!activeQuiz || activeQuiz.result !== 'answering') return;
    if (activeQuiz.timeLeft <= 0) {
      sound.gameOver();
      let penaltyText = 'Không áp dụng phạt.';
      if (wrongPenalty === 'lose_lotus') penaltyText = 'Bị trừ 1 Ấn Hoa Sen (nếu có).';
      if (wrongPenalty === 'back_one') penaltyText = 'Lùi lại 1 ô trên bản đồ.';
      if (wrongPenalty === 'skip_turn') penaltyText = 'Mất lượt tung xúc xắc sau.';

      setActiveQuiz((q) => (q ? { ...q, result: 'timeout', penaltyText } : null));
      return;
    }

    const t = window.setTimeout(() => {
      setActiveQuiz((q) => (q && q.result === 'answering' ? { ...q, timeLeft: q.timeLeft - 1 } : q));
    }, 1000);
    return () => window.clearTimeout(t);
  }, [activeQuiz, wrongPenalty]);

  const handleRequestHandbook = () => {
    if (!activeQuiz || activeQuiz.result !== 'answering' || activeQuiz.usedHandbook) return;
    sound.click();
    setHandbookOpen(true);
    setActiveQuiz((q) => (q ? { ...q, usedHandbook: true, timeLeft: quizTimeSeconds } : null));
    addLog(`${activePlayer.name} hô "Xin cứu trợ!" · Mở Sổ tay (${quizTimeSeconds}s).`, 'warn');
  };

  const handleSelectQuizAnswer = useCallback(
    (optionIndex: number) => {
      if (!activeQuiz || activeQuiz.result !== 'answering') return;
      const isCorrect = optionIndex === activeQuiz.card.answerIndex;
      if (isCorrect) {
        sound.bonus();
        const rewardText = activeQuiz.usedHandbook
          ? 'Nhận +1 Ấn Hoa Sen (dùng cứu trợ Sổ tay).'
          : 'Nhận +2 Ấn Hoa Sen và 1 Thẻ Bộ Sưu Tập!';
        setActiveQuiz((q) =>
          q ? { ...q, selectedOption: optionIndex, result: 'correct', rewardText } : null,
        );
      } else {
        sound.gameOver();
        let penaltyText = 'Không áp dụng phạt.';
        if (wrongPenalty === 'lose_lotus') penaltyText = 'Bị trừ 1 Ấn Hoa Sen (nếu có).';
        if (wrongPenalty === 'back_one') penaltyText = 'Lùi lại 1 ô trên bản đồ.';
        if (wrongPenalty === 'skip_turn') penaltyText = 'Mất lượt tung xúc xắc sau.';
        setActiveQuiz((q) =>
          q ? { ...q, selectedOption: optionIndex, result: 'wrong', penaltyText } : null,
        );
      }
    },
    [activeQuiz, wrongPenalty],
  );

  const handleCloseQuizResult = useCallback(() => {
    if (!activeQuiz) return;
    const quiz = activeQuiz;
    setActiveQuiz(null);
    setHandbookOpen(false);

    if (quiz.result === 'correct') {
      const bonusLotus = quiz.usedHandbook ? 1 : 2;
      setPlayers((prev) =>
        prev.map((p, idx) => (idx === activeIdx ? { ...p, lotus: p.lotus + bonusLotus } : p)),
      );
      addLog(
        `${activePlayer.name} đúng câu ${quiz.card.village} (+${bonusLotus} Ấn${quiz.usedHandbook ? '' : ' & 1 thẻ'}).`,
        'good',
      );
      if (!quiz.usedHandbook && (marketCards.length > 0 || collectionDeck.length > 0)) {
        setPendingPick({
          allowBlindDraw: true,
          reason: 'Thưởng trả lời đúng — Chọn 1 Thẻ Bộ Sưu Tập hoặc mở túi mù',
        });
        setTurnStep('CHOOSE_COLLECTION');
        return;
      }
    } else {
      setPlayers((prev) =>
        prev.map((p, idx) => {
          if (idx !== activeIdx) return p;
          if (wrongPenalty === 'lose_lotus') return { ...p, lotus: Math.max(0, p.lotus - 1) };
          if (wrongPenalty === 'back_one' && p.prevNodeId) return { ...p, nodeId: p.prevNodeId };
          if (wrongPenalty === 'skip_turn') return { ...p, skipNextTurn: true };
          return p;
        }),
      );
      addLog(`${activePlayer.name} chưa trả lời đúng câu ${quiz.card.village}.`, 'warn');
    }

    setTurnStep('STEP_3_ACTIONS');
  }, [activeIdx, activePlayer?.name, activeQuiz, addLog, collectionDeck.length, marketCards.length, wrongPenalty]);

  // Event resolution
  const handleResolveEvent = useCallback(
    (payToAvoidSkip = false) => {
      if (!activeEvent) return;
      const ev = activeEvent;
      setActiveEvent(null);

      if (ev.kind === 'festival') {
        sound.bonus();
        setPlayers((prev) => prev.map((p) => ({ ...p, lotus: p.lotus + 1 })));
        addLog('Mùa lễ hội: Tất cả người chơi nhận +1 Ấn Hoa Sen!', 'good');
        setTurnStep('STEP_3_ACTIONS');
      } else if (ev.kind === 'tour_group') {
        sound.step();
        addLog(`${activePlayer.name} được nhích thêm 3 ô (Đoàn khách tham quan).`, 'event');
        setStepsLeft(3);
        setEventChainDepth((d) => d + 1);
        setTurnStep('MOVE');
      } else if (ev.kind === 'mountain_rain') {
        if (payToAvoidSkip && activePlayer.lotus >= 1) {
          sound.click();
          setPlayers((prev) =>
            prev.map((p, idx) => (idx === activeIdx ? { ...p, lotus: p.lotus - 1 } : p)),
          );
          addLog(`${activePlayer.name} trả 1 Ấn thuê xe vượt đèo, thoát nghỉ lượt.`, 'info');
        } else {
          setPlayers((prev) =>
            prev.map((p, idx) => (idx === activeIdx ? { ...p, skipNextTurn: true } : p)),
          );
          addLog(`${activePlayer.name} gặp mưa rừng đèo cao, sẽ nghỉ lượt sau.`, 'warn');
        }
        setTurnStep('STEP_3_ACTIONS');
      } else if (ev.kind === 'master_artisan') {
        sound.bonus();
        if (marketCards.length > 0) {
          setPendingPick({
            allowBlindDraw: false,
            reason: 'Gặp nghệ nhân truyền nghề — Nhận miễn phí 1 thẻ ở Chợ Di Sản',
          });
          setTurnStep('CHOOSE_COLLECTION');
        } else {
          addLog('Chợ Di Sản đã hết thẻ.', 'warn');
          setTurnStep('STEP_3_ACTIONS');
        }
      }
    },
    [activeEvent, activeIdx, activePlayer, addLog, marketCards.length],
  );

  // Market pick handlers
  const handlePickMarketCard = useCallback(
    (cardUid: string) => {
      const picked = marketCards.find((c) => c.uid === cardUid);
      if (!picked) return;
      sound.eat();
      setPlayers((prev) =>
        prev.map((p, idx) =>
          idx === activeIdx ? { ...p, collection: [...p.collection, picked] } : p,
        ),
      );
      const remaining = marketCards.filter((c) => c.uid !== cardUid);
      drawMarketReplacement(remaining, collectionDeck);
      addLog(`${activePlayer.name} nhận "${picked.name}" (${CRAFT_META[picked.category].short}).`, 'good');
      setPendingPick(null);
      setTurnStep('STEP_3_ACTIONS');
    },
    [activeIdx, activePlayer?.name, addLog, collectionDeck, drawMarketReplacement, marketCards],
  );

  const handleBlindDraw = useCallback(() => {
    if (collectionDeck.length === 0) return;
    sound.eat();
    const [drawn, ...rest] = collectionDeck;
    setCollectionDeck(rest);
    setPlayers((prev) =>
      prev.map((p, idx) =>
        idx === activeIdx ? { ...p, collection: [...p.collection, drawn] } : p,
      ),
    );
    addLog(`${activePlayer.name} mở túi mù nhận "${drawn.name}".`, 'good');
    setPendingPick(null);
    setTurnStep('STEP_3_ACTIONS');
  }, [activeIdx, activePlayer?.name, addLog, collectionDeck]);

  // Hub handlers
  const handleHubBuyCard = useCallback(() => {
    if (activePlayer.lotus < 3 || marketCards.length === 0) return;
    setHubOpen(false);
    setPlayers((prev) =>
      prev.map((p, idx) => (idx === activeIdx ? { ...p, lotus: p.lotus - 3 } : p)),
    );
    addLog(`${activePlayer.name} trả 3 Ấn mua thẻ Chợ Di Sản.`, 'info');
    setPendingPick({
      allowBlindDraw: false,
      reason: 'Mua tại Trạm Giao Thoa — Chọn 1 thẻ mở ở Chợ Di Sản',
    });
    setTurnStep('CHOOSE_COLLECTION');
  }, [activeIdx, activePlayer?.lotus, activePlayer?.name, addLog, marketCards.length]);

  const handleHubSwapMission = useCallback(() => {
    if (missionDeck.length === 0) return;
    setHubOpen(false);
    sound.click();
    const current = activePlayer.secretMission;
    const [nextMission, ...rest] = missionDeck;
    setMissionDeck(current ? [...rest, current] : rest);
    setPlayers((prev) =>
      prev.map((p, idx) => (idx === activeIdx ? { ...p, secretMission: nextMission } : p)),
    );
    addLog(`${activePlayer.name} đổi Thẻ Nhiệm Vụ bí mật mới.`, 'info');
    setTurnStep('STEP_3_ACTIONS');
  }, [activeIdx, activePlayer?.name, activePlayer?.secretMission, addLog, missionDeck]);

  const handleHubSkip = useCallback(() => {
    setHubOpen(false);
    setTurnStep('STEP_3_ACTIONS');
  }, []);

  // Step 3: Claim mission
  const handleClaimMission = useCallback(() => {
    if (!activePlayer.secretMission || !isMissionSatisfied(activePlayer, activePlayer.secretMission)) {
      return;
    }
    sound.win();
    const completed = activePlayer.secretMission;
    const nextDeck = [...missionDeck];
    const replacement = nextDeck.shift() ?? null;
    setMissionDeck(nextDeck);

    const updatedPlayers = players.map((p, idx) =>
      idx === activeIdx
        ? {
            ...p,
            lotus: p.lotus + 3,
            completedMissions: [...p.completedMissions, completed],
            secretMission: replacement,
          }
        : p,
    );
    setPlayers(updatedPlayers);
    setMissionModalOpen(false);
    addLog(
      `${activePlayer.name} hoàn thành "${completed.title}"! +3 Ấn (${updatedPlayers[activeIdx].completedMissions.length}/3 NV).`,
      'good',
    );

    if (updatedPlayers[activeIdx].completedMissions.length >= 3) {
      const ranked = [...updatedPlayers].sort((a, b) => {
        const sa = a.lotus + computeCollectionScore(a.collection).total;
        const sb = b.lotus + computeCollectionScore(b.collection).total;
        if (sb !== sa) return sb - sa;
        return b.completedMissions.length - a.completedMissions.length;
      });
      setGameOverWinner(ranked);
      addLog(`Ván đấu kết thúc! ${ranked[0].name} chiến thắng!`, 'good');
    }
  }, [activeIdx, activePlayer, addLog, missionDeck, players]);

  // Step 3: Trade 1-for-1
  const handleExecuteTrade = useCallback(
    (proposal: TradeProposal) => {
      sound.click();
      setPlayers((prev) => {
        const from = prev.find((p) => p.id === proposal.fromPlayerId);
        const to = prev.find((p) => p.id === proposal.toPlayerId);
        if (!from || !to) return prev;
        const offerCard = from.collection.find((c) => c.uid === proposal.offerCardUid);
        const reqCard = to.collection.find((c) => c.uid === proposal.requestCardUid);
        if (!offerCard || !reqCard) return prev;

        return prev.map((p) => {
          if (p.id === from.id) {
            return {
              ...p,
              lotus: p.lotus - proposal.lotusSweetener,
              collection: [...p.collection.filter((c) => c.uid !== offerCard.uid), reqCard],
            };
          }
          if (p.id === to.id) {
            return {
              ...p,
              lotus: p.lotus + proposal.lotusSweetener,
              collection: [...p.collection.filter((c) => c.uid !== reqCard.uid), offerCard],
            };
          }
          return p;
        });
      });
      const fromName = players.find((p) => p.id === proposal.fromPlayerId)?.name ?? '';
      const toName = players.find((p) => p.id === proposal.toPlayerId)?.name ?? '';
      addLog(`${fromName} ⇄ ${toName} đã đổi 1 Thẻ Bộ Sưu Tập.`, 'good');
      setTradeOpen(false);
    },
    [addLog, players],
  );

  // Advance turn (or grant 1 extra roll for doubles)
  const handleEndTurn = useCallback(() => {
    sound.click();
    if (pendingDoubleBonus && extraRollsUsed < 1 && !activePlayer.skipNextTurn) {
      setPendingDoubleBonus(false);
      setExtraRollsUsed(1);
      setTurnStep('ROLL');
      addLog(`${activePlayer.name} tung thêm 1 lần nữa nhờ tung đôi!`, 'good');
      return;
    }

    const nextIdx = (activeIdx + 1) % players.length;
    const nextPlayer = players[nextIdx];
    setActiveIdx(nextIdx);
    setPendingDoubleBonus(false);
    setExtraRollsUsed(0);
    setStepsLeft(0);
    setEventChainDepth(0);

    if (nextPlayer.skipNextTurn) {
      setTurnStep('SKIP_CHECK');
      addLog(`${nextPlayer.name} bị phạt nghỉ lượt.`, 'warn');
    } else {
      setTurnStep('ROLL');
      addLog(`Đến lượt ${nextPlayer.name}.`, 'info');
    }
  }, [activeIdx, activePlayer?.name, activePlayer?.skipNextTurn, addLog, extraRollsUsed, pendingDoubleBonus, players]);

  const handleConfirmSkipTurn = useCallback(
    (payToCancel: boolean) => {
      if (payToCancel && activePlayer.lotus >= 1) {
        sound.click();
        setPlayers((prev) =>
          prev.map((p, idx) =>
            idx === activeIdx ? { ...p, lotus: p.lotus - 1, skipNextTurn: false } : p,
          ),
        );
        setTurnStep('ROLL');
        addLog(`${activePlayer.name} trả 1 Ấn để đi tiếp.`, 'info');
      } else {
        setPlayers((prev) =>
          prev.map((p, idx) => (idx === activeIdx ? { ...p, skipNextTurn: false } : p)),
        );
        addLog(`${activePlayer.name} nghỉ lượt này.`, 'warn');
        const nextIdx = (activeIdx + 1) % players.length;
        const nextPlayer = players[nextIdx];
        setActiveIdx(nextIdx);
        setTurnStep(nextPlayer.skipNextTurn ? 'SKIP_CHECK' : 'ROLL');
      }
    },
    [activeIdx, activePlayer, addLog, players],
  );

  // Full restart
  const handleRestart = () => {
    clearTimers();
    const fresh = buildInitialGame(setupSlots);
    setPlayers(fresh.players);
    setActiveIdx(0);
    setTurnStep('ROLL');
    setDice([1, 1]);
    setRolling(false);
    setShowDiceResult(false);
    setRollCountdown(ROLL_COUNTDOWN_SECONDS);
    setStepsLeft(0);
    setPendingDoubleBonus(false);
    setExtraRollsUsed(0);
    setEventChainDepth(0);
    setMarketCards(fresh.market);
    setCollectionDeck(fresh.colDeck);
    setQuizDeck(fresh.quizDeck);
    setEventDeck(fresh.eventDeck);
    setEventDiscard([]);
    setMissionDeck(fresh.missionDeck);
    setActiveQuiz(null);
    setHandbookOpen(false);
    setActiveEvent(null);
    setPendingPick(null);
    setHubOpen(false);
    setMissionModalOpen(false);
    setTradeOpen(false);
    setGameOverWinner(null);
    addLog(`Bắt đầu ván mới! ${fresh.players[0].name} đi trước.`, 'info');
    sound.click();
  };

  // Autonomous Bot AI
  useEffect(() => {
    if (freeWalkMode || gameOverWinner || !activePlayer?.isBot) return;
    if (botTimerRef.current !== null) window.clearTimeout(botTimerRef.current);

    if (turnStep === 'SKIP_CHECK') {
      botTimerRef.current = window.setTimeout(() => {
        handleConfirmSkipTurn(activePlayer.lotus >= 2);
      }, 650);
    } else if (turnStep === 'ROLL' && !rolling && !showDiceResult) {
      botTimerRef.current = window.setTimeout(() => {
        handleRollDice();
      }, 650);
    } else if (turnStep === 'MOVE' && validNextNodeIds.length > 0) {
      botTimerRef.current = window.setTimeout(() => {
        const scored = validNextNodeIds.map((id) => {
          const n = NODE_MAP[id];
          let score = Math.random() * 2;
          if (n.type === 'village' && activePlayer.collection.length < 3) score += 4;
          if (n.type === 'hub' && activePlayer.lotus >= 3) score += 3;
          if (n.type === 'event') score += 1.5;
          return { id, score };
        });
        scored.sort((a, b) => b.score - a.score);
        stepToNode(scored[0].id);
      }, 340);
    } else if (turnStep === 'RESOLVE_NODE' && activeQuiz) {
      if (activeQuiz.result === 'answering') {
        botTimerRef.current = window.setTimeout(() => {
          const right = Math.random() < 0.68;
          handleSelectQuizAnswer(right ? activeQuiz.card.answerIndex : (activeQuiz.card.answerIndex + 1) % 4);
        }, 850);
      } else {
        botTimerRef.current = window.setTimeout(() => {
          handleCloseQuizResult();
        }, 1000);
      }
    } else if (turnStep === 'RESOLVE_NODE' && activeEvent) {
      botTimerRef.current = window.setTimeout(() => {
        handleResolveEvent(activeEvent.kind === 'mountain_rain' && activePlayer.lotus >= 1);
      }, 1000);
    } else if (turnStep === 'RESOLVE_NODE' && hubOpen) {
      botTimerRef.current = window.setTimeout(() => {
        if (activePlayer.lotus >= 3 && marketCards.length > 0) {
          handleHubBuyCard();
        } else {
          handleHubSkip();
        }
      }, 750);
    } else if (turnStep === 'CHOOSE_COLLECTION' && pendingPick) {
      botTimerRef.current = window.setTimeout(() => {
        if (marketCards.length > 0) {
          const desiredCats = activePlayer.secretMission?.categories ?? [];
          const match = marketCards.find((c) => desiredCats.includes(c.category));
          handlePickMarketCard((match ?? marketCards[0]).uid);
        } else if (pendingPick.allowBlindDraw && collectionDeck.length > 0) {
          handleBlindDraw();
        }
      }, 700);
    } else if (turnStep === 'STEP_3_ACTIONS') {
      botTimerRef.current = window.setTimeout(() => {
        if (isMissionSatisfied(activePlayer, activePlayer.secretMission)) {
          handleClaimMission();
        } else {
          handleEndTurn();
        }
      }, 750);
    }
  }, [
    activeEvent,
    activePlayer,
    activeQuiz,
    collectionDeck.length,
    freeWalkMode,
    gameOverWinner,
    handleBlindDraw,
    handleClaimMission,
    handleCloseQuizResult,
    handleConfirmSkipTurn,
    handleEndTurn,
    handleHubBuyCard,
    handleHubSkip,
    handlePickMarketCard,
    handleResolveEvent,
    handleRollDice,
    handleSelectQuizAnswer,
    hubOpen,
    marketCards,
    pendingPick,
    rolling,
    showDiceResult,
    stepToNode,
    turnStep,
    validNextNodeIds,
  ]);

  const stepLabel =
    turnStep === 'SKIP_CHECK'
      ? 'Nghỉ lượt'
      : turnStep === 'ROLL'
        ? 'Bước 1 · Tung xúc xắc'
        : turnStep === 'MOVE'
          ? `Di chuyển (${stepsLeft} bước)`
          : turnStep === 'RESOLVE_NODE' || turnStep === 'CHOOSE_COLLECTION'
            ? 'Bước 2 · Ô dừng chân'
            : 'Bước 3 · Nhiệm vụ & Đổi thẻ';

  const inspectedCraft = inspectedCraftId
    ? CRAFTS_19.find((c) => c.id === inspectedCraftId) ?? null
    : null;

  const filteredHandbook = useMemo(() => {
    const q = handbookSearch.trim().toLowerCase();
    if (!q) return HANDBOOK_ENTRIES;
    return HANDBOOK_ENTRIES.filter(
      (e) =>
        e.village.toLowerCase().includes(q) ||
        (e.region ?? '').toLowerCase().includes(q) ||
        (e.signatureProduct ?? '').toLowerCase().includes(q) ||
        e.summary.toLowerCase().includes(q),
    );
  }, [handbookSearch]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#102016] text-slate-100">
      {/* FULL-SCREEN LIVING VILLAGE MAP (zero scrolling, smooth pan/zoom/follow!) */}
      <BoardView
        players={players}
        activePlayerId={activePlayer.id}
        validNextNodeIds={validNextNodeIds}
        stepsLeft={freeWalkMode ? 0 : stepsLeft}
        freeWalkMode={freeWalkMode}
        selectedMapId={selectedMapId}
        onChangeMap={onChangeMap}
        onSelectNextNode={(nodeId) => (freeWalkMode ? handleMoveOrWalk(nodeId) : stepToNode(nodeId))}
        onInspectVillage={(craftId) => setInspectedCraftId(craftId)}
      />

      {/* FLOATING SLIM TOP HUD */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
        <div className="glass-festival pointer-events-auto flex items-center gap-2 rounded-xl px-3.5 py-1.5">
          <button
            type="button"
            onClick={onBackToTitle}
            className="inline-flex items-center gap-1.5 font-display text-sm font-extrabold text-yellow-300 hover:text-yellow-200 whitespace-nowrap"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Hành Trình Di Sản
          </button>
          <span className="text-amber-200/40" aria-hidden="true">·</span>
          <span className="text-xs font-bold text-white whitespace-nowrap">
            {activePlayer.name} · <span className="text-yellow-200">{stepLabel}</span>
          </span>
        </div>

        {/* Center live activity pill */}
        <div
          className={`hidden max-w-md truncate rounded-xl border px-3.5 py-1.5 text-xs font-semibold shadow-lg backdrop-blur-md xl:block ${
            latestLog.tone === 'good'
              ? 'border-emerald-400/50 bg-emerald-950/80 text-emerald-200'
              : latestLog.tone === 'warn'
                ? 'border-rose-400/50 bg-rose-950/80 text-rose-200'
                : latestLog.tone === 'event'
                  ? 'border-sky-400/50 bg-sky-950/80 text-sky-200'
                  : 'border-white/20 bg-[#0F1824]/80 text-slate-100'
          }`}
        >
          {latestLog.text}
        </div>

        {/* Compact right utility buttons */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              sound.click();
              setFreeWalkMode((v) => !v);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold shadow-lg backdrop-blur-md transition-colors whitespace-nowrap ${
              freeWalkMode
                ? 'border-emerald-300 bg-emerald-500 text-slate-950'
                : 'border-emerald-400/40 bg-[#0C2119]/85 text-emerald-200 hover:bg-emerald-950'
            }`}
          >
            <Footprints className="h-3.5 w-3.5" aria-hidden="true" />
            {freeWalkMode ? 'Đang dạo làng' : 'Dạo làng'}
          </button>
          <button
            type="button"
            onClick={() => setMarketDrawerOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-[#0C2119]/85 px-3 py-1.5 text-xs font-semibold text-emerald-200 shadow-lg backdrop-blur-md hover:bg-emerald-950 whitespace-nowrap"
          >
            <Store className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            Chợ ({marketCards.length})
          </button>
          <button
            type="button"
            onClick={() => setQuickHandbookModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/35 bg-[#0F1824]/82 px-3 py-1.5 text-xs font-semibold text-amber-200 shadow-lg backdrop-blur-md hover:bg-slate-800 whitespace-nowrap"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            19 nghề
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            className="rounded-xl border border-white/20 bg-[#0F1824]/82 p-1.5 text-slate-100 shadow-lg backdrop-blur-md hover:bg-slate-800"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4 text-emerald-400" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
          </button>
          <button
            type="button"
            onClick={handleRestart}
            aria-label="Chơi lại ván mới"
            className="rounded-xl border border-white/20 bg-[#0F1824]/82 p-1.5 text-slate-100 shadow-lg backdrop-blur-md hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* FLOATING CHỢ DI SẢN POPOVER (toggleable top-right so map stays unobstructed!) */}
      {marketDrawerOpen && (
        <div className="fixed right-3 top-14 z-20 w-72 rounded-2xl border border-emerald-500/60 bg-[#0C211A]/94 p-3.5 shadow-2xl backdrop-blur-md sm:right-4">
          <div className="mb-2 flex items-center justify-between border-b border-emerald-800/70 pb-1.5">
            <span className="font-display text-sm font-bold text-emerald-200">Chợ Di Sản</span>
            <span className="font-mono text-[11px] text-slate-300">
              Còn {collectionDeck.length} lá úp
            </span>
          </div>
          <div className="space-y-1.5">
            {marketCards.map((card) => {
              const meta = CRAFT_META[card.category];
              return (
                <div
                  key={card.uid}
                  className={`rounded-lg border ${meta.border} bg-[#091813] px-2.5 py-2`}
                >
                  <p className="text-[10px] font-semibold" style={{ color: meta.color }}>
                    {meta.label} · {card.village}
                  </p>
                  <p className="text-xs font-bold text-slate-100">{card.name}</p>
                </div>
              );
            })}
          </div>
          <p className="mt-2 flex justify-between border-t border-emerald-800/60 pt-1.5 text-[11px] text-slate-300">
            <span>Câu hỏi: <strong className="text-rose-300">{quizDeck.length}</strong></span>
            <span>Sự kiện: <strong className="text-sky-300">{eventDeck.length}</strong></span>
          </p>
        </div>
      )}

      {/* AUTO-APPEARING WOVEN BAMBOO DICE BASKET (10s auto-roll!) */}
      {!freeWalkMode && turnStep === 'ROLL' && !gameOverWinner && (
        <DiceBasket
          playerName={activePlayer.name}
          playerAvatar={activeChar.avatar}
          playerColor={activeChar.color}
          isBot={activePlayer.isBot}
          dice={dice}
          rolling={rolling}
          showResult={showDiceResult}
          countdown={rollCountdown}
          onRoll={handleRollDice}
        />
      )}

      {/* Skip Turn Check Floating Prompt */}
      {turnStep === 'SKIP_CHECK' && !activePlayer.isBot && !gameOverWinner && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-sm rounded-2xl border-2 border-amber-400/70 bg-[#141D2D]/95 p-5 text-center shadow-2xl">
            <h3 className="font-display text-xl font-bold text-white">
              {activePlayer.name} đang nghỉ lượt
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Bạn có thể trả 1 Ấn Hoa Sen để bỏ qua phạt nghỉ lượt và tiếp tục tung xúc xắc.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
              {activePlayer.lotus >= 1 && (
                <button
                  type="button"
                  onClick={() => handleConfirmSkipTurn(true)}
                  className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
                >
                  Trả 1 Ấn để đi tiếp
                </button>
              )}
              <button
                type="button"
                onClick={() => handleConfirmSkipTurn(false)}
                className="rounded-xl border border-slate-600 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
              >
                Nghỉ lượt này
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING BOTTOM STRIP: Compact Players + Step 3 Controls */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-wrap items-end justify-between gap-2 px-3 pb-2.5 sm:px-4">
        {/* Compact Players Strip */}
        <div className="pointer-events-auto flex items-center gap-2 overflow-x-auto pb-0.5">
          {players.map((p, idx) => {
            const char = CHARACTERS.find((c) => c.id === p.characterId) ?? CHARACTERS[0];
            const isCurrent = idx === activeIdx;
            const total = p.lotus + computeCollectionScore(p.collection).total;

            return (
              <div
                key={p.id}
                className={`flex shrink-0 items-center gap-2 rounded-xl border px-2.5 py-1.5 shadow-lg backdrop-blur-md transition-all ${
                  isCurrent
                    ? 'border-amber-300 bg-[#1B2436]/92 shadow-[0_0_16px_rgba(251,191,36,0.35)]'
                    : 'border-white/15 bg-[#0F1824]/82'
                }`}
              >
                <img
                  src={char.avatar}
                  alt={p.name}
                  referrerPolicy="no-referrer"
                  className={`h-8 w-8 rounded-full object-cover ring-2 ${char.ringClass}`}
                />
                <div className="leading-tight">
                  <p className="text-xs font-bold text-white whitespace-nowrap">
                    {p.name}
                    {p.isBot ? ' · Máy' : ''}
                    {p.skipNextTurn ? ' (Nghỉ)' : ''}
                  </p>
                  <p className="font-mono text-[10px] tabular-nums text-amber-200/90 whitespace-nowrap">
                    {p.lotus} Ấn · {p.collection.length} thẻ · {p.completedMissions.length}/3 NV · {total}đ
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Step 3 Action Dock */}
        {turnStep === 'STEP_3_ACTIONS' && !activePlayer.isBot && (
          <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-2xl border border-amber-400/50 bg-[#0F1824]/92 p-2 shadow-2xl backdrop-blur-md">
            {activeMissionReady ? (
              <button
                type="button"
                onClick={handleClaimMission}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Trả Nhiệm Vụ (+3 Ấn)
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMissionModalOpen(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-950/50 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-900/50 whitespace-nowrap"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                NV bí mật
              </button>
            )}
            <button
              type="button"
              onClick={() => setTradeOpen(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/20 bg-slate-800/90 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-700 whitespace-nowrap"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              Đổi thẻ
            </button>
            <button
              type="button"
              onClick={handleEndTurn}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 whitespace-nowrap"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {pendingDoubleBonus && extraRollsUsed < 1 ? 'Tung lại!' : 'Hết lượt!'}
            </button>
          </div>
        )}
      </footer>

      {/* Active Modals */}
      {activeQuiz && !activePlayer.isBot && (
        <QuizModal
          player={activePlayer}
          leftNeighborName={leftNeighbor.name}
          quiz={activeQuiz}
          handbookOpen={handbookOpen}
          onRequestHandbook={handleRequestHandbook}
          onToggleHandbookView={() => setHandbookOpen((v) => !v)}
          onSelectAnswer={handleSelectQuizAnswer}
          onCloseAfterResult={handleCloseQuizResult}
        />
      )}

      {pendingPick && !activePlayer.isBot && (
        <MarketPickModal
          pending={pendingPick}
          marketCards={marketCards}
          deckCount={collectionDeck.length}
          onPickCard={handlePickMarketCard}
          onBlindDraw={handleBlindDraw}
        />
      )}

      {activeEvent && !activePlayer.isBot && (
        <EventModal
          card={activeEvent}
          player={activePlayer}
          chainDepth={eventChainDepth}
          onResolve={handleResolveEvent}
        />
      )}

      {hubOpen && !activePlayer.isBot && (
        <HubModal
          hubName={NODE_MAP[activePlayer.nodeId]?.label ?? 'Trạm Giao Thoa'}
          player={activePlayer}
          marketCount={marketCards.length}
          missionDeckCount={missionDeck.length}
          onBuyCard={handleHubBuyCard}
          onSwapMission={handleHubSwapMission}
          onSkip={handleHubSkip}
        />
      )}

      {missionModalOpen && !activePlayer.isBot && (
        <MissionModal
          player={activePlayer}
          isSatisfied={activeMissionReady}
          onClaim={handleClaimMission}
          onClose={() => setMissionModalOpen(false)}
        />
      )}

      {tradeOpen && !activePlayer.isBot && (
        <TradeModal
          activePlayer={activePlayer}
          otherPlayers={players.filter((p) => p.id !== activePlayer.id)}
          onExecuteTrade={handleExecuteTrade}
          onClose={() => setTradeOpen(false)}
        />
      )}

      {/* Sparkling Village Showcase Card when clicking any of the 19 Craft Villages */}
      {inspectedCraft && (
        <div
          className="glass-festival-strong fixed bottom-16 left-3 z-30 w-84 max-w-[calc(100vw-24px)] rounded-2xl p-4 sm:left-4"
          style={{ borderColor: inspectedCraft.color }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-yellow-300">
                Làng nghề #{inspectedCraft.order}/19 · {inspectedCraft.region}
              </p>
              <h3 className="font-display text-lg font-extrabold text-white">
                Làng {inspectedCraft.village} — {inspectedCraft.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setInspectedCraftId(null)}
              aria-label="Đóng thông tin làng nghề"
              className="rounded-lg p-1 text-amber-200/80 hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 rounded-lg border border-amber-300/35 bg-amber-400/15 px-2.5 py-1.5 text-xs font-bold text-yellow-200">
            Đặc sản: {inspectedCraft.signatureProduct}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-amber-50/92">
            {inspectedCraft.summary}
          </p>
          <ul className="mt-2 space-y-1 text-[11px] leading-relaxed text-amber-100/80">
            {inspectedCraft.facts.map((fact) => (
              <li key={fact}>✦ {fact}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Searchable 19 Traditional Craft Villages Handbook Modal */}
      {quickHandbookModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[3px]">
          <div className="flex max-h-[84vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-amber-500/60 bg-[#1B1F27] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-amber-400" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-slate-50">
                  Sổ tay 19 Làng nghề Truyền thống Việt Nam
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQuickHandbookModal(false)}
                className="rounded-lg border border-slate-700 px-3 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800"
              >
                Đóng
              </button>
            </div>
            <div className="border-b border-slate-800 px-5 py-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={handbookSearch}
                  onChange={(e) => setHandbookSearch(e.target.value)}
                  placeholder="Tìm trong 19 làng nghề (Đọi Tam, Xuân La, Đa Sỹ, Quảng Phú Cầu...)"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/70 py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>
            <div className="grid flex-1 gap-3 overflow-y-auto p-5 sm:grid-cols-2">
              {filteredHandbook.map((entry) => (
                <article
                  key={entry.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/65 p-4"
                >
                  <h4 className="text-sm font-bold text-amber-300">{entry.village}</h4>
                  {entry.region && (
                    <p className="mt-0.5 text-[11px] font-medium text-sky-300">
                      {entry.region} · {entry.signatureProduct}
                    </p>
                  )}
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{entry.summary}</p>
                  <ul className="mt-2 space-y-1 text-xs leading-relaxed text-slate-400">
                    {entry.facts.map((fact) => (
                      <li key={fact}>· {fact}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* End Game Scoreboard */}
      {gameOverWinner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border-2 border-amber-400 bg-[#141D2D] shadow-2xl">
            <div className="border-b border-slate-800 bg-amber-950/35 px-6 py-5 text-center">
              <Trophy className="mx-auto h-10 w-10 text-amber-400" aria-hidden="true" />
              <p className="mt-2 text-xs font-semibold text-amber-300">Kết thúc ván đấu</p>
              <h2 className="mt-1 font-display text-3xl font-bold text-slate-50">
                Chúc mừng {gameOverWinner[0].name}!
              </h2>
            </div>

            <div className="p-6">
              <div className="space-y-2.5">
                {gameOverWinner.map((p, rank) => {
                  const colScore = computeCollectionScore(p.collection);
                  const total = p.lotus + colScore.total;
                  return (
                    <div
                      key={p.id}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 ${
                        rank === 0
                          ? 'border-amber-400/80 bg-amber-500/10'
                          : 'border-slate-800 bg-slate-900/60'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-50">
                          {rank + 1}. {p.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {p.lotus} Ấn Hoa Sen · {colScore.basePoints} thẻ (+{colScore.comboBonus} combo) · {p.completedMissions.length} nhiệm vụ
                        </p>
                      </div>
                      <p className="font-mono text-2xl font-bold tabular-nums text-amber-400">
                        {total}đ
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-amber-500 px-6 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Chơi lại
                </button>
                <button
                  type="button"
                  onClick={onBackToCharacterSelect}
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800"
                >
                  Đổi nhân vật
                </button>
                <button
                  type="button"
                  onClick={onBackToTitle}
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800"
                >
                  Về mở đầu
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
