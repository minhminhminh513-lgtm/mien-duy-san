export type ScreenPhase = 'TITLE' | 'RULES' | 'CHARACTER_SELECT' | 'PLAYING' | 'GAME_OVER';

export type MapRegionId = 'bac' | 'tay' | 'trung' | 'nam';

export interface MapRegionDef {
  id: MapRegionId;
  name: string;
  shortName: string;
  subtitle: string;
  image: string;
  accentColor: string;
}

export type NodeType = 'village' | 'event' | 'hub';

export type CraftCategory =
  | 'gom'
  | 'lua'
  | 'tranh'
  | 'dong'
  | 'non'
  | 'maytre';

export type WrongPenaltyMode = 'none' | 'lose_lotus' | 'back_one' | 'skip_turn';

export type TurnStep =
  | 'SKIP_CHECK'
  | 'ROLL'
  | 'MOVE'
  | 'RESOLVE_NODE'
  | 'CHOOSE_COLLECTION'
  | 'STEP_3_ACTIONS';

export interface CraftProfession {
  id: string;
  order: number;
  name: string;
  village: string;
  region: string;
  category: CraftCategory;
  color: string;
  signatureProduct: string;
  summary: string;
  facts: [string, string];
  treasures: [string, string];
  quiz: {
    question: string;
    options: [string, string, string, string];
    answerIndex: number;
    explanation: string;
  };
}

export interface BoardNode {
  id: string;
  label: string;
  sublabel?: string;
  type: NodeType;
  category?: CraftCategory;
  craftId?: string;
  x: number;
  y: number;
  neighbors: string[];
}

export interface CharacterDef {
  id: string;
  name: string;
  role: string;
  hometown: string;
  color: string;
  ringClass: string;
  bgTint: string;
  avatar: string;
}

export interface CollectionCard {
  uid: string;
  category: CraftCategory;
  craftId?: string;
  name: string;
  village: string;
}

export interface QuizCard {
  id: string;
  category: CraftCategory;
  craftId?: string;
  village: string;
  question: string;
  options: [string, string, string, string];
  answerIndex: number;
  explanation: string;
}

export type EventKind = 'festival' | 'tour_group' | 'mountain_rain' | 'master_artisan';

export interface EventCard {
  uid: string;
  kind: EventKind;
  title: string;
  description: string;
  effectText: string;
}

export type MissionRuleKind =
  | 'pair_category'
  | 'three_distinct'
  | 'two_categories'
  | 'four_total'
  | 'hold_lotus'
  | 'combo_three_village';

export interface MissionCard {
  id: string;
  title: string;
  description: string;
  kind: MissionRuleKind;
  categories?: CraftCategory[];
  targetCount?: number;
}

export interface HandbookEntry {
  id: string;
  craftId?: string;
  village: string;
  category: CraftCategory;
  region?: string;
  signatureProduct?: string;
  summary: string;
  facts: string[];
}

export interface PlayerState {
  id: string;
  name: string;
  characterId: string;
  isBot: boolean;
  nodeId: string;
  prevNodeId: string | null;
  lotus: number;
  collection: CollectionCard[];
  secretMission: MissionCard | null;
  completedMissions: MissionCard[];
  skipNextTurn: boolean;
}

export interface PlayerSetupSlot {
  id: string;
  name: string;
  characterId: string;
  isBot: boolean;
}

export interface TradeProposal {
  fromPlayerId: string;
  toPlayerId: string;
  offerCardUid: string;
  requestCardUid: string;
  lotusSweetener: number;
}

export interface PendingCollectionPick {
  allowBlindDraw: boolean;
  reason: string;
}

export interface ActiveQuizState {
  card: QuizCard;
  usedHandbook: boolean;
  timeLeft: number;
  selectedOption: number | null;
  result: 'answering' | 'correct' | 'wrong' | 'timeout';
  rewardText: string;
  penaltyText: string;
}

export interface LogEntry {
  id: string;
  text: string;
  tone: 'info' | 'good' | 'warn' | 'event';
}
