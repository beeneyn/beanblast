export type CardType = 'attack' | 'steal' | 'healing' | 'defense' | 'special';

export interface RulesConfig {
  startingBeans: number;
  startingHandSize: number;
  actionsPerTurn: number;
  canStartingBeans: number;
  potStartingBeans: number;
  enableGhostMode: boolean;
  cardCounts: {
    [cardName: string]: number;
  };
}

export const DEFAULT_RULES: RulesConfig = {
  startingBeans: 10,
  startingHandSize: 5,
  actionsPerTurn: 2,
  canStartingBeans: 50,
  potStartingBeans: 0,
  enableGhostMode: true,
  cardCounts: {
    'Flick!': 6,
    'Roast': 5,
    'Musical Fruit': 3,
    'Bean Burrito': 4,
    'Fresh Can': 5,
    'Magic Stalk': 3,
    'Coffee Bean': 3,
    'Tin Can': 6,
    'Kick The Can': 3,
    'Market Crash': 2,
    'The Big Spoon': 2,
  },
};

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
  blockAttack?: boolean;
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

export type GamePhase = 'draw' | 'action' | 'end' | 'gameOver';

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
}
