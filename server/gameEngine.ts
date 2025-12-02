import { v4 as uuidv4 } from "uuid";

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

export interface Card {
  id: string;
  name: string;
  type: string;
  description: string;
  actionCost: number;
  effect: CardEffect;
  emoji: string;
  color: string;
}

export interface Player {
  id: string;
  name: string;
  beans: number;
  hand: Card[];
  status: "alive" | "ghost" | "eliminated";
  isHuman: boolean;
  isCpu: boolean;
  userId?: string;
  avatar: string;
  isConnected: boolean;
}

export interface RulesConfig {
  gameMode: string;
  startingBeans: number;
  startingHandSize: number;
  actionsPerTurn: number;
  canStartingBeans: number;
  potStartingBeans: number;
  enableGhostMode: boolean;
  enabledExpansions: string[];
  cardCounts: { [cardName: string]: number };
}

export interface ServerGameState {
  id: string;
  players: Player[];
  currentPlayerIndex: number;
  pot: number;
  can: number;
  deck: Card[];
  discardPile: Card[];
  phase: "waiting" | "draw" | "action" | "end" | "gameOver";
  actionsRemaining: number;
  turnNumber: number;
  winner: Player | null;
  pendingDefense: {
    attackerId: string;
    targetId: string;
    card: Card;
  } | null;
  rules: RulesConfig;
}

const CARD_DEFINITIONS = [
  { name: 'Flick!', type: 'attack', description: 'Deal 1 damage to an opponent.', effect: { damage: 1 }, emoji: '👆', color: '#e74c3c' },
  { name: 'Roast', type: 'attack', description: 'Deal 2 damage to an opponent.', effect: { damage: 2 }, emoji: '🔥', color: '#c0392b' },
  { name: 'Musical Fruit', type: 'attack', description: 'Force opponent to discard 1 random card.', effect: { discardRandom: 1 }, emoji: '🎵', color: '#9b59b6' },
  { name: 'Bean Burrito', type: 'steal', description: 'Steal 1 Bean directly from an opponent. Ghosts can play this!', effect: { steal: 1 }, emoji: '🌯', color: '#f39c12' },
  { name: 'Fresh Can', type: 'healing', description: 'Take 2 Beans from The Can.', effect: { heal: 2 }, emoji: '🥫', color: '#27ae60' },
  { name: 'Magic Stalk', type: 'healing', description: 'Draw 3 cards instantly.', effect: { draw: 3 }, emoji: '🌱', color: '#2ecc71' },
  { name: 'Coffee Bean', type: 'healing', description: 'Gain +2 Actions this turn.', effect: { extraActions: 2 }, emoji: '☕', color: '#8b4513' },
  { name: 'Tin Can', type: 'defense', description: 'Negate an incoming attack.', effect: { blockAttack: true }, emoji: '🛡️', color: '#3498db' },
  { name: 'Kick The Can', type: 'special', description: 'Add 3 Beans from The Can to The Pot.', effect: { addToPot: 3 }, emoji: '🦵', color: '#e67e22' },
  { name: 'Market Crash', type: 'special', description: 'Every player loses half their beans to The Pot.', effect: { halfBeansToPot: true }, emoji: '📉', color: '#8e44ad' },
  { name: 'The Big Spoon', type: 'special', description: 'JACKPOT! Take all beans from The Pot. Ghosts can play this!', effect: { takeJackpot: true }, emoji: '🥄', color: '#f1c40f' },
];

const BASE_CARD_COUNTS: { [cardName: string]: number } = {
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
};

export const DEFAULT_RULES: RulesConfig = {
  gameMode: 'normal',
  startingBeans: 10,
  startingHandSize: 5,
  actionsPerTurn: 2,
  canStartingBeans: 50,
  potStartingBeans: 0,
  enableGhostMode: true,
  enabledExpansions: [],
  cardCounts: { ...BASE_CARD_COUNTS },
};

function createCards(def: typeof CARD_DEFINITIONS[0], count: number): Card[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${def.name.toLowerCase().replace(/\s+/g, '-')}-${uuidv4().slice(0, 8)}`,
    name: def.name,
    type: def.type,
    description: def.description,
    actionCost: 1,
    effect: def.effect,
    emoji: def.emoji,
    color: def.color,
  }));
}

function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function createDeck(cardCounts?: RulesConfig['cardCounts']): Card[] {
  const counts = cardCounts || DEFAULT_RULES.cardCounts;
  const allCards: Card[] = CARD_DEFINITIONS.flatMap(def => {
    const count = counts[def.name] ?? BASE_CARD_COUNTS[def.name] ?? 0;
    return createCards(def, count);
  });
  return shuffleDeck(allCards);
}

function drawCards(deck: Card[], count: number): { drawn: Card[], remaining: Card[] } {
  const drawn = deck.slice(0, count);
  const remaining = deck.slice(count);
  return { drawn, remaining };
}

export function canGhostPlay(card: Card): boolean {
  return card.effect.steal !== undefined || card.effect.takeJackpot === true;
}

const CPU_NAMES = ['Bean Bot', 'Roast Master', 'Can Crusher', 'Spoon Slinger', 'Pot Grabber'];
const AVATARS = ['🤖', '🔥', '🥫', '🥄', '💰'];

export function initializeServerGame(
  gameId: string,
  playerInfos: Array<{ name: string; userId?: string; isCpu?: boolean; avatar?: string }>,
  rules: RulesConfig = DEFAULT_RULES
): ServerGameState {
  const deck = createDeck(rules.cardCounts);
  
  const players: Player[] = playerInfos.map((info, index) => {
    const { drawn, remaining: newDeck } = drawCards(deck, rules.startingHandSize);
    deck.splice(0, deck.length, ...newDeck);
    
    return {
      id: info.userId || `cpu-${index}`,
      name: info.name,
      beans: rules.startingBeans,
      hand: drawn,
      status: 'alive',
      isHuman: !info.isCpu,
      isCpu: info.isCpu || false,
      userId: info.userId,
      avatar: info.avatar || (info.isCpu ? AVATARS[index % AVATARS.length] : '👤'),
      isConnected: !info.isCpu,
    };
  });

  return {
    id: gameId,
    players,
    currentPlayerIndex: 0,
    pot: rules.potStartingBeans,
    can: rules.canStartingBeans,
    deck,
    discardPile: [],
    phase: 'draw',
    actionsRemaining: rules.actionsPerTurn,
    turnNumber: 1,
    winner: null,
    pendingDefense: null,
    rules,
  };
}

export function addCpuPlayer(state: ServerGameState): ServerGameState {
  const cpuIndex = state.players.filter(p => p.isCpu).length;
  const { drawn, remaining } = drawCards(state.deck, state.rules.startingHandSize);
  
  const cpuPlayer: Player = {
    id: `cpu-${uuidv4().slice(0, 8)}`,
    name: CPU_NAMES[cpuIndex % CPU_NAMES.length],
    beans: state.rules.startingBeans,
    hand: drawn,
    status: 'alive',
    isHuman: false,
    isCpu: true,
    avatar: AVATARS[cpuIndex % AVATARS.length],
    isConnected: true,
  };

  return {
    ...state,
    players: [...state.players, cpuPlayer],
    deck: remaining,
  };
}

export function getPublicGameState(state: ServerGameState, forPlayerId?: string): any {
  return {
    id: state.id,
    players: state.players.map(p => ({
      id: p.id,
      name: p.name,
      beans: p.beans,
      handSize: p.hand.length,
      hand: p.id === forPlayerId ? p.hand : undefined,
      status: p.status,
      isHuman: p.isHuman,
      isCpu: p.isCpu,
      avatar: p.avatar,
      isConnected: p.isConnected,
    })),
    currentPlayerIndex: state.currentPlayerIndex,
    pot: state.pot,
    can: state.can,
    deckSize: state.deck.length,
    discardPileSize: state.discardPile.length,
    phase: state.phase,
    actionsRemaining: state.actionsRemaining,
    turnNumber: state.turnNumber,
    winner: state.winner ? { id: state.winner.id, name: state.winner.name } : null,
    pendingDefense: state.pendingDefense,
    rules: state.rules,
  };
}
