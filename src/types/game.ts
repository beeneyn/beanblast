export type CardType = 'attack' | 'steal' | 'healing' | 'defense' | 'special' | 'wildcard';

export type GameMode = 'normal' | 'hardcore' | 'shields_out' | 'custom';

export interface ExpansionPack {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
}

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

export type VisualEffectType = 'jumbleLetters' | 'hideCards';

export interface ActiveEffect {
  type: VisualEffectType;
  turnsRemaining: number;
  sourcePlayerId: string;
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
  'Effect Card': 1,
  'Equally Balanced': 2,
  'Mind Scramble': 2,
  'Blind Bean': 2,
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

export const GAME_MODE_PRESETS: { [key in GameMode]: { name: string; description: string; rules: Partial<RulesConfig> } } = {
  normal: {
    name: 'Normal Mode',
    description: 'The classic Bean Blast experience with all cards and mechanics.',
    rules: {
      enableGhostMode: true,
      cardCounts: { ...BASE_CARD_COUNTS },
    },
  },
  hardcore: {
    name: 'Hardcore Mode',
    description: 'No healing cards! Fight to survive with what you have.',
    rules: {
      enableGhostMode: true,
      cardCounts: {
        ...BASE_CARD_COUNTS,
        'Fresh Can': 0,
        'Magic Stalk': 0,
        'Coffee Bean': 0,
      },
    },
  },
  shields_out: {
    name: 'Shields Out Mode',
    description: 'No defense cards! Every attack lands. Pure aggression.',
    rules: {
      enableGhostMode: true,
      cardCounts: {
        ...BASE_CARD_COUNTS,
        'Tin Can': 0,
      },
    },
  },
  custom: {
    name: 'Custom Rules',
    description: 'Create your own game with fully customizable rules and deck.',
    rules: {},
  },
};

export const AVAILABLE_EXPANSIONS: ExpansionPack[] = [];

export const HEALING_CARDS = ['Fresh Can', 'Magic Stalk', 'Coffee Bean'];
export const DEFENSE_CARDS = ['Tin Can'];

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

export type PlayerStatus = 'alive' | 'ghost' | 'eliminated';

export interface Player {
  id: string;
  name: string;
  beans: number;
  hand: Card[];
  status: PlayerStatus;
  isHuman: boolean;
  avatar: string;
  activeEffects?: ActiveEffect[];
}

export type GamePhase = 'draw' | 'action' | 'end' | 'gameOver' | 'suddenDeath';

export interface SuddenDeathCard {
  id: string;
  value: number;
  playerId: string | null;
}

export interface SuddenDeathState {
  active: boolean;
  cards: { [playerId: string]: SuddenDeathCard };
  revealed: boolean;
  winner: Player | null;
}

export interface GameState {
  players: Player[];
  currentPlayerIndex: number;
  pot: number;
  can: number;
  deck: Card[];
  discardPile: Card[];
  phase: GamePhase;
  actionsRemaining: number;
  turnNumber: number;
  winner: Player | null;
  pendingAttack: {
    attacker: Player;
    target: Player;
    card: Card;
  } | null;
  suddenDeath?: SuddenDeathState;
}

export interface FloatingText {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  playerId: string;
}

export interface GameLog {
  id: string;
  message: string;
  timestamp: number;
  type?: 'info' | 'error' | 'warning';
}

export interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  message: string;
  timestamp: number;
}
