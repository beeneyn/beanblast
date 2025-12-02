export type CardType = 'attack' | 'steal' | 'healing' | 'defense' | 'special';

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
