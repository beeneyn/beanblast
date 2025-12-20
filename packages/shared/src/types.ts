export type CardType = 'attack' | 'steal' | 'healing' | 'defense' | 'special' | 'wildcard';

export type GameMode = 'normal' | 'hardcore' | 'shields_out' | 'custom';

export interface RulesConfig {
  gameMode: GameMode;
  startingBeans: number;
  startingHandSize: number;
  actionsPerTurn: number;
  canStartingBeans: number;
  potStartingBeans: number;
  enableGhostMode: boolean;
  suddenDeathTurn: number;
  enabledExpansions: string[];
  customCardIds: string[];
  disableUpgradedCards: boolean;
  effectDuration: number;
  cardCounts: {
    [cardName: string]: number;
  };
}

export const BASE_CARD_COUNTS: { [cardName: string]: number } = {
  'Flick!': 6,
  'Roast': 5,
  'Musical Fruit': 3,
  'Bean Bomb': 2,
  'Bean Burrito': 4,
  'Pickpocket': 3,
  'Bean Heist': 2,
  'Pot Raid': 2,
  'Fresh Can': 5,
  'Magic Stalk': 3,
  'Coffee Bean': 3,
  'Lucky Bean': 3,
  'Time Out': 2,
  'Tin Can': 6,
  'Kick The Can': 3,
  'Market Crash': 2,
  'The Big Spoon': 2,
  'Bean Swap': 2,
  'Wild Bean': 1,
  'Soul Reaper': 1,
  'Can Crusher': 1,
  'Effect Card': 2,
  'Equally Balanced': 2,
};

export const DEFAULT_RULES: RulesConfig = {
  gameMode: 'normal',
  startingBeans: 10,
  startingHandSize: 5,
  actionsPerTurn: 2,
  canStartingBeans: 50,
  potStartingBeans: 0,
  enableGhostMode: true,
  suddenDeathTurn: 100,
  enabledExpansions: [],
  customCardIds: [],
  disableUpgradedCards: false,
  effectDuration: 3,
  cardCounts: { ...BASE_CARD_COUNTS },
};

export interface CardEffect {
  damage?: number;
  heal?: number;
  steal?: number;
  draw?: number;
  extraActions?: number;
  discardRandom?: number;
  addToPot?: number;
  halfBeansToPot?: boolean;
  takeJackpot?: boolean;
  maxTake?: number;
  blockAttack?: boolean;
  deflectAttack?: boolean;
  skipOpponentTurn?: boolean;
  randomAction?: boolean;
  instantGhost?: boolean;
  dumpCan?: boolean;
  damageAll?: number;
  swapBeans?: boolean;
  screenEffect?: boolean;
  equallyBalanced?: boolean;
  jumbleLetters?: boolean;
  hideCards?: boolean;
  randomVisualEffect?: boolean;
}

export interface Card {
  id: string;
  name: string;
  type: CardType;
  description: string;
  actionCost: number;
  effect: CardEffect;
  emoji: string;
  color: string;
}

export type PlayerStatus = 'alive' | 'ghost' | 'eliminated';

export interface Player {
  id: string;
  name: string;
  beans: number;
  hand: Card[];
  status: PlayerStatus;
  isHuman: boolean;
  avatar: string;
}

export type GamePhase = 'draw' | 'action' | 'end' | 'gameOver' | 'suddenDeath';

export interface GameState {
  players: Player[];
  currentPlayerIndex: number;
  deck: Card[];
  discardPile: Card[];
  jackpot: number;
  can: number;
  phase: GamePhase;
  actionsRemaining: number;
  turn: number;
  winner: Player | null;
  rules: RulesConfig;
}

export interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  message: string;
  timestamp: number;
  isSystem?: boolean;
}
