import { v4 as uuidv4 } from "uuid";

export interface CardEffect {
  damage?: number;
  damageAll?: number;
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
  jumbleLetters?: boolean;
  hideCards?: boolean;
  randomVisualEffect?: boolean;
  swapBeans?: boolean;
  equallyBalanced?: boolean;
  randomAction?: boolean;
  instantGhost?: boolean;
  dumpCan?: boolean;
}

export type VisualEffectType = 'jumbleLetters' | 'hideCards';

export interface ActiveEffect {
  type: VisualEffectType;
  turnsRemaining: number;
  sourcePlayerId: string;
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
  isCustom?: boolean;
  effectDsl?: EffectDslAction[];
  isUpgraded?: boolean;
  baseCardName?: string;
}

export interface EffectDslAction {
  action: string;
  target?: string;
  amount?: number;
  code?: string;
  condition?: {
    type: string;
    value?: number;
  };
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
  activeEffects?: ActiveEffect[];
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
  customCardIds: string[];
  customCards?: Card[];
  disableUpgradedCards?: boolean;
  effectDuration?: number;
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
  skipNextTurn: string[];
  rules: RulesConfig;
}

const CARD_DEFINITIONS = [
  { name: 'Flick!', type: 'attack', description: 'Deal 1 damage to an opponent.', effect: { damage: 1 }, emoji: '👆', color: '#e74c3c' },
  { name: 'Roast', type: 'attack', description: 'Deal 2 damage to an opponent.', effect: { damage: 2 }, emoji: '🔥', color: '#c0392b' },
  { name: 'Musical Fruit', type: 'attack', description: 'Force opponent to discard 1 random card.', effect: { discardRandom: 1 }, emoji: '🎵', color: '#9b59b6' },
  { name: 'Bean Bomb', type: 'attack', description: 'BOOM! Deal 1 damage to ALL other players.', effect: { damageAll: 1 }, emoji: '💣', color: '#e74c3c' },
  { name: 'Bean Burrito', type: 'steal', description: 'Steal 1 Bean directly from an opponent. Ghosts can play this!', effect: { steal: 1 }, emoji: '🌯', color: '#f39c12' },
  { name: 'Fresh Can', type: 'healing', description: 'Take 2 Beans from The Can.', effect: { heal: 2 }, emoji: '🥫', color: '#27ae60' },
  { name: 'Magic Stalk', type: 'healing', description: 'Draw 3 cards instantly.', effect: { draw: 3 }, emoji: '🌱', color: '#2ecc71' },
  { name: 'Coffee Bean', type: 'healing', description: 'Gain +2 Actions this turn.', effect: { extraActions: 2 }, emoji: '☕', color: '#8b4513' },
  { name: 'Lucky Bean', type: 'healing', description: 'Feeling lucky! Draw 2 cards.', effect: { draw: 2 }, emoji: '🍀', color: '#2ecc71' },
  { name: 'Time Out', type: 'special', description: "Skip an opponent's next turn!", effect: { skipOpponentTurn: true }, emoji: '⏭️', color: '#e67e22' },
  { name: 'Tin Can', type: 'defense', description: 'Negate an incoming attack.', effect: { blockAttack: true }, emoji: '🛡️', color: '#3498db' },
  { name: 'Pickpocket', type: 'steal', description: 'Steal 2 beans from an opponent. Ghosts can play this!', effect: { steal: 2 }, emoji: '🕵️', color: '#f39c12' },
  { name: 'Bean Heist', type: 'steal', description: 'Steal 3 beans from an opponent! Ghosts can play this!', effect: { steal: 3 }, emoji: '🦹', color: '#e74c3c' },
  { name: 'Pot Raid', type: 'steal', description: 'Take 2 beans from The Pot. Ghosts can play this!', effect: { takeJackpot: true, maxTake: 2 }, emoji: '🏴‍☠️', color: '#9b59b6' },
  { name: 'Kick The Can', type: 'special', description: 'Add 3 Beans from The Can to The Pot.', effect: { addToPot: 3 }, emoji: '🦵', color: '#e67e22' },
  { name: 'Market Crash', type: 'special', description: 'Every player loses half their beans to The Pot.', effect: { halfBeansToPot: true }, emoji: '📉', color: '#8e44ad' },
  { name: 'The Big Spoon', type: 'special', description: 'JACKPOT! Take all beans from The Pot. Ghosts can play this!', effect: { takeJackpot: true }, emoji: '🥄', color: '#f1c40f' },
  { name: 'Bean Swap', type: 'special', description: 'Trade places! Swap your beans with an opponent.', effect: { swapBeans: true }, emoji: '🔄', color: '#9b59b6' },
  { name: 'Equally Balanced', type: 'special', description: 'Perfect balance! All beans redistributed equally to players, pot, and can.', effect: { equallyBalanced: true }, emoji: '⚖️', color: '#9b59b6' },
  { name: 'Wild Bean', type: 'wildcard', description: 'Random chaos! Performs a random card effect.', effect: { randomAction: true }, emoji: '🌈', color: 'rainbow' },
  { name: 'Soul Reaper', type: 'wildcard', description: 'Instantly turn an opponent into a Ghost!', effect: { instantGhost: true }, emoji: '💀', color: 'rainbow' },
  { name: 'Can Crusher', type: 'wildcard', description: 'Dump the Can! Take ALL beans from The Can for yourself.', effect: { dumpCan: true }, emoji: '💪', color: 'rainbow' },
  { name: 'Effect Card', type: 'wildcard', description: "CHAOS! Random visual effect - screen distortion OR scramble/hide opponent's cards!", effect: { randomVisualEffect: true }, emoji: '🎭', color: 'rainbow' },
];

const BASE_CARD_COUNTS: { [cardName: string]: number } = {
  'Flick!': 6,
  'Roast': 5,
  'Musical Fruit': 3,
  'Bean Bomb': 2,
  'Bean Burrito': 4,
  'Fresh Can': 5,
  'Magic Stalk': 3,
  'Coffee Bean': 3,
  'Lucky Bean': 3,
  'Time Out': 2,
  'Tin Can': 6,
  'Pickpocket': 3,
  'Bean Heist': 2,
  'Pot Raid': 2,
  'Kick The Can': 3,
  'Market Crash': 2,
  'The Big Spoon': 2,
  'Bean Swap': 2,
  'Equally Balanced': 1,
  'Wild Bean': 2,
  'Soul Reaper': 1,
  'Can Crusher': 1,
  'Effect Card': 2,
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
  customCardIds: [],
  cardCounts: { ...BASE_CARD_COUNTS },
};

interface CardUpgradeInfo {
  upgradedName: string;
  description: string;
  effect: CardEffect;
  emoji: string;
}

function createCards(def: typeof CARD_DEFINITIONS[0], count: number, upgrade?: CardUpgradeInfo): Card[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${(upgrade?.upgradedName || def.name).toLowerCase().replace(/\s+/g, '-')}-${uuidv4().slice(0, 8)}`,
    name: upgrade?.upgradedName || def.name,
    type: def.type,
    description: upgrade?.description || def.description,
    actionCost: def.type === 'wildcard' ? 2 : 1,
    effect: upgrade?.effect || def.effect,
    emoji: upgrade?.emoji || def.emoji,
    color: def.color,
    isUpgraded: !!upgrade,
    baseCardName: upgrade ? def.name : undefined,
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

export interface DeckAssets {
  upgrades?: Map<string, CardUpgradeInfo>;
  customCards?: Card[];
}

export function createDeck(
  cardCounts?: RulesConfig['cardCounts'], 
  playerUpgrades?: Map<string, CardUpgradeInfo>,
  customCards?: Card[]
): Card[] {
  const counts = cardCounts || DEFAULT_RULES.cardCounts;
  const allCards: Card[] = CARD_DEFINITIONS.flatMap(def => {
    const count = counts[def.name] ?? BASE_CARD_COUNTS[def.name] ?? 0;
    const upgrade = playerUpgrades?.get(def.name);
    return createCards(def, count, upgrade);
  });
  
  if (customCards && customCards.length > 0) {
    for (const customCard of customCards) {
      allCards.push({
        ...customCard,
        id: `custom-${customCard.id}-${uuidv4().slice(0, 8)}`,
      });
    }
  }
  
  return shuffleDeck(allCards);
}

function drawCards(deck: Card[], count: number): { drawn: Card[], remaining: Card[] } {
  const drawn = deck.slice(0, count);
  const remaining = deck.slice(count);
  return { drawn, remaining };
}

export function canGhostPlay(card: Card): boolean {
  if (card.effect.steal !== undefined || card.effect.takeJackpot === true) {
    return true;
  }
  
  if (card.isCustom && card.effectDsl && card.effectDsl.length > 0) {
    return card.effectDsl.some(e => e.action === 'steal' || e.action === 'takeFromPot');
  }
  
  return false;
}

const CPU_NAMES = ['Bean Bot', 'Roast Master', 'Can Crusher', 'Spoon Slinger', 'Pot Grabber'];
const AVATARS = ['🤖', '🔥', '🥫', '🥄', '💰'];

export function initializeServerGame(
  gameId: string,
  playerInfos: Array<{ name: string; userId?: string; isCpu?: boolean; avatar?: string }>,
  rules: RulesConfig = DEFAULT_RULES,
  playerUpgrades?: Map<string, CardUpgradeInfo>
): ServerGameState {
  const deck = createDeck(rules.cardCounts, playerUpgrades, rules.customCards);
  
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
    skipNextTurn: [],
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
      activeEffects: p.activeEffects || [],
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

export function canPlayerPlayCard(player: Player, card: Card, rules: RulesConfig): boolean {
  if (player.status === 'eliminated') return false;
  if (player.status === 'ghost') {
    return rules.enableGhostMode && canGhostPlay(card);
  }
  return true;
}

export function cardNeedsTarget(card: Card): boolean {
  if (card.effect.damage || card.effect.steal || card.effect.discardRandom || card.effect.skipOpponentTurn || card.effect.jumbleLetters || card.effect.hideCards || card.effect.swapBeans || card.effect.instantGhost) {
    return true;
  }
  
  if (card.isCustom && card.effectDsl && card.effectDsl.length > 0) {
    const targetingActions = ['damage', 'steal', 'discardCards', 'skipTurn'];
    return card.effectDsl.some(effect => 
      targetingActions.includes(effect.action) && effect.target === 'opponent'
    );
  }
  
  return false;
}

export function getValidTargets(state: ServerGameState, attackerId: string, card: Card): Player[] {
  const needsBeans = card.effect.steal || 
    (card.isCustom && card.effectDsl?.some(e => e.action === 'steal'));
  
  return state.players.filter(p => 
    p.id !== attackerId && 
    p.status !== 'eliminated' &&
    (needsBeans ? p.beans > 0 : true)
  );
}

function updatePlayerStatus(player: Player, rules: RulesConfig): void {
  if (player.beans <= 0) {
    if (rules.enableGhostMode && player.status === 'alive') {
      player.status = 'ghost';
      player.beans = 0;
    } else if (player.status === 'ghost' || !rules.enableGhostMode) {
      player.status = 'eliminated';
      player.beans = 0;
    }
  }
}

function checkWinner(state: ServerGameState): Player | null {
  const alivePlayers = state.players.filter(p => p.status !== 'eliminated');
  if (alivePlayers.length === 1) {
    return alivePlayers[0];
  }
  if (alivePlayers.length === 0) {
    return state.players[0];
  }
  return null;
}

function drawCardsForPlayer(state: ServerGameState, player: Player, count: number): Card[] {
  const drawn: Card[] = [];
  for (let i = 0; i < count; i++) {
    if (state.deck.length === 0) {
      if (state.discardPile.length === 0) break;
      state.deck = shuffleDeck(state.discardPile);
      state.discardPile = [];
    }
    const card = state.deck.shift();
    if (card) {
      drawn.push(card);
      player.hand.push(card);
    }
  }
  return drawn;
}

export interface ActionResult {
  success: boolean;
  error?: string;
  log?: string;
}

export function executeDrawCard(state: ServerGameState, playerId: string): ActionResult {
  const player = state.players.find(p => p.id === playerId || p.userId === playerId);
  const currentPlayer = state.players[state.currentPlayerIndex];
  
  if (!player || (player.id !== currentPlayer.id && player.userId !== currentPlayer.userId)) {
    return { success: false, error: "Not your turn" };
  }
  if (state.phase !== 'draw') {
    return { success: false, error: "Not in draw phase" };
  }
  if (state.pendingDefense) {
    return { success: false, error: "Waiting for defense" };
  }
  
  const drawn = drawCardsForPlayer(state, player, 1);
  if (drawn.length === 0) {
    return { success: false, error: "No cards to draw" };
  }
  
  state.phase = 'action';
  return { success: true, log: `${player.name} drew a card.` };
}

export function executePlayCard(
  state: ServerGameState, 
  playerId: string, 
  cardId: string, 
  targetId?: string
): ActionResult {
  const player = state.players.find(p => p.id === playerId || p.userId === playerId);
  const currentPlayer = state.players[state.currentPlayerIndex];
  
  if (!player || (player.id !== currentPlayer.id && player.userId !== currentPlayer.userId)) {
    return { success: false, error: "Not your turn" };
  }
  if (state.phase !== 'action') {
    return { success: false, error: "Not in action phase" };
  }
  if (state.pendingDefense) {
    return { success: false, error: "Waiting for defense" };
  }
  
  const cardIndex = player.hand.findIndex(c => c.id === cardId);
  if (cardIndex === -1) {
    return { success: false, error: "Card not in hand" };
  }
  
  const card = player.hand[cardIndex];
  
  if (state.actionsRemaining < card.actionCost) {
    return { success: false, error: "Not enough actions" };
  }
  
  if (!canPlayerPlayCard(player, card, state.rules)) {
    return { success: false, error: "Cannot play this card" };
  }
  
  if (cardNeedsTarget(card)) {
    if (!targetId) {
      return { success: false, error: "Target required" };
    }
    const target = state.players.find(p => p.id === targetId);
    if (!target || target.status === 'eliminated') {
      return { success: false, error: "Invalid target" };
    }
    if (target.id === player.id) {
      return { success: false, error: "Cannot target yourself" };
    }
    
    if (card.effect.damage || card.effect.discardRandom) {
      const targetHasDefense = target.hand.some(c => c.effect.blockAttack || c.effect.deflectAttack);
      if (targetHasDefense && target.isHuman) {
        player.hand.splice(cardIndex, 1);
        state.actionsRemaining -= card.actionCost;
        state.pendingDefense = {
          attackerId: player.id,
          targetId: target.id,
          card: card,
        };
        return { success: true, log: `${player.name} plays ${card.name} on ${target.name}! Waiting for defense...` };
      }
    }
    
    return resolveCardEffect(state, player, card, cardIndex, target);
  }
  
  return resolveCardEffect(state, player, card, cardIndex);
}

function executeEffectDsl(
  state: ServerGameState,
  attacker: Player,
  target: Player | undefined,
  effects: EffectDslAction[]
): string {
  let log = '';
  
  for (const effect of effects) {
    if (effect.condition) {
      const conditionMet = checkCondition(effect.condition, target, attacker);
      if (!conditionMet) continue;
    }
    
    const effectTarget = resolveTarget(effect.target, attacker, target, state);
    
    switch (effect.action) {
      case 'damage':
        if (effectTarget && effect.amount) {
          const damage = Math.min(effectTarget.beans, effect.amount);
          effectTarget.beans -= damage;
          state.pot += damage;
          log += ` ${effectTarget.name} loses ${damage} beans!`;
          updatePlayerStatus(effectTarget, state.rules);
        }
        break;
      case 'heal':
        if (effectTarget && effect.amount) {
          const healed = Math.min(state.can, effect.amount);
          effectTarget.beans += healed;
          state.can -= healed;
          log += ` ${effectTarget.name} heals ${healed} beans!`;
        }
        break;
      case 'steal':
        if (effectTarget && effect.amount && effectTarget !== attacker) {
          const stolen = Math.min(effectTarget.beans, effect.amount);
          effectTarget.beans -= stolen;
          attacker.beans += stolen;
          log += ` Stole ${stolen} beans from ${effectTarget.name}!`;
          updatePlayerStatus(effectTarget, state.rules);
        }
        break;
      case 'draw':
        if (effect.amount) {
          const drawn = drawCardsForPlayer(state, attacker, effect.amount);
          log += ` Drew ${drawn.length} cards!`;
        }
        break;
      case 'addToPot':
        if (effect.amount) {
          const added = Math.min(state.can, effect.amount);
          state.can -= added;
          state.pot += added;
          log += ` Added ${added} beans to pot!`;
        }
        break;
      case 'addToCan':
        if (effect.amount && attacker.beans >= effect.amount) {
          attacker.beans -= effect.amount;
          state.can += effect.amount;
          log += ` Added ${effect.amount} beans to can!`;
        }
        break;
      case 'takeFromPot':
        if (effect.amount) {
          const taken = Math.min(state.pot, effect.amount);
          attacker.beans += taken;
          state.pot -= taken;
          log += ` Took ${taken} beans from pot!`;
        }
        break;
      case 'takeFromCan':
        if (effect.amount) {
          const taken = Math.min(state.can, effect.amount);
          attacker.beans += taken;
          state.can -= taken;
          log += ` Took ${taken} beans from can!`;
        }
        break;
      case 'discardCards':
        if (effectTarget && effect.amount) {
          const count = Math.min(effectTarget.hand.length, effect.amount);
          for (let i = 0; i < count; i++) {
            if (effectTarget.hand.length > 0) {
              const randIdx = Math.floor(Math.random() * effectTarget.hand.length);
              const discarded = effectTarget.hand.splice(randIdx, 1)[0];
              state.discardPile.push(discarded);
            }
          }
          log += ` ${effectTarget.name} discards ${count} cards!`;
        }
        break;
      case 'extraAction':
        if (effect.amount) {
          state.actionsRemaining += effect.amount;
          log += ` Gained ${effect.amount} extra action(s)!`;
        }
        break;
    }
  }
  
  return log;
}

function checkCondition(
  condition: { type: string; value?: number },
  target: Player | undefined,
  attacker: Player
): boolean {
  switch (condition.type) {
    case 'if_ghost':
      return target?.status === 'ghost';
    case 'if_beans_below':
      return target ? target.beans < (condition.value || 5) : false;
    case 'if_beans_above':
      return target ? target.beans > (condition.value || 5) : false;
    case 'random_chance':
      return Math.random() * 100 < (condition.value || 50);
    default:
      return true;
  }
}

function resolveTarget(
  targetType: string | undefined,
  attacker: Player,
  target: Player | undefined,
  state: ServerGameState
): Player | undefined {
  switch (targetType) {
    case 'self':
      return attacker;
    case 'opponent':
      return target;
    case 'random':
      const validTargets = state.players.filter(p => 
        p.id !== attacker.id && p.status !== 'eliminated'
      );
      return validTargets.length > 0 
        ? validTargets[Math.floor(Math.random() * validTargets.length)] 
        : undefined;
    default:
      return target;
  }
}

function resolveCardEffect(
  state: ServerGameState,
  attacker: Player,
  card: Card,
  cardIndex: number,
  target?: Player
): ActionResult {
  attacker.hand.splice(cardIndex, 1);
  state.discardPile.push(card);
  state.actionsRemaining -= card.actionCost;
  
  let log = `${attacker.name} plays ${card.name}`;
  if (target) log += ` on ${target.name}`;
  log += '!';
  
  if (card.isCustom && card.effectDsl && card.effectDsl.length > 0) {
    log += executeEffectDsl(state, attacker, target, card.effectDsl);
    
    const winner = checkWinner(state);
    if (winner) {
      state.winner = winner;
      state.phase = 'gameOver';
    }
    return { success: true, log };
  }
  
  if (card.effect.damage && target) {
    const damage = card.effect.damage;
    const beansTaken = Math.min(target.beans, damage);
    target.beans -= beansTaken;
    state.pot += beansTaken;
    log += ` ${target.name} loses ${beansTaken} beans to the pot!`;
    updatePlayerStatus(target, state.rules);
  }
  
  if (card.effect.steal && target) {
    const stolen = Math.min(target.beans, card.effect.steal);
    target.beans -= stolen;
    attacker.beans += stolen;
    log += ` Stole ${stolen} bean(s)!`;
    updatePlayerStatus(target, state.rules);
  }
  
  if (card.effect.discardRandom && target) {
    const count = Math.min(target.hand.length, card.effect.discardRandom);
    for (let i = 0; i < count; i++) {
      if (target.hand.length > 0) {
        const randIdx = Math.floor(Math.random() * target.hand.length);
        const discarded = target.hand.splice(randIdx, 1)[0];
        state.discardPile.push(discarded);
      }
    }
    log += ` ${target.name} discards ${count} card(s)!`;
  }
  
  if (card.effect.heal) {
    const healed = Math.min(state.can, card.effect.heal);
    attacker.beans += healed;
    state.can -= healed;
    log += ` Gained ${healed} beans from the can!`;
  }
  
  if (card.effect.draw) {
    const drawn = drawCardsForPlayer(state, attacker, card.effect.draw);
    log += ` Drew ${drawn.length} card(s)!`;
  }
  
  if (card.effect.extraActions) {
    state.actionsRemaining += card.effect.extraActions;
    log += ` Gained ${card.effect.extraActions} extra action(s)!`;
  }
  
  if (card.effect.addToPot) {
    const added = Math.min(state.can, card.effect.addToPot);
    state.can -= added;
    state.pot += added;
    log += ` Added ${added} beans to the pot!`;
  }
  
  if (card.effect.halfBeansToPot) {
    let totalAdded = 0;
    for (const p of state.players) {
      if (p.status !== 'eliminated') {
        const half = Math.floor(p.beans / 2);
        p.beans -= half;
        state.pot += half;
        totalAdded += half;
        updatePlayerStatus(p, state.rules);
      }
    }
    log += ` Everyone loses half their beans! ${totalAdded} beans added to pot!`;
  }
  
  if (card.effect.takeJackpot) {
    const maxTake = card.effect.maxTake;
    const jackpot = (maxTake !== undefined && maxTake > 0) ? Math.min(state.pot, maxTake) : state.pot;
    attacker.beans += jackpot;
    state.pot -= jackpot;
    log += (maxTake !== undefined && maxTake > 0) ? ` Raided ${jackpot} beans from the Pot!` : ` JACKPOT! Took ${jackpot} beans!`;
  }
  
  if (card.effect.skipOpponentTurn && target) {
    if (!state.skipNextTurn.includes(target.id)) {
      state.skipNextTurn.push(target.id);
    }
    log += ` ${target.name}'s next turn will be skipped!`;
  }
  
  const effectDuration = state.rules?.effectDuration ?? 3;
  const hasBothEffects = card.effect.jumbleLetters && card.effect.hideCards && target;
  
  if (card.effect.jumbleLetters && target) {
    if (!target.activeEffects) target.activeEffects = [];
    target.activeEffects = target.activeEffects.filter(e => e.type !== 'jumbleLetters');
    target.activeEffects.push({
      type: 'jumbleLetters',
      turnsRemaining: effectDuration,
      sourcePlayerId: attacker.id
    });
    if (!hasBothEffects) {
      log += ` ${target.name}'s cards are scrambled for ${effectDuration} turns!`;
    }
  }
  
  if (card.effect.hideCards && target) {
    if (!target.activeEffects) target.activeEffects = [];
    target.activeEffects = target.activeEffects.filter(e => e.type !== 'hideCards');
    target.activeEffects.push({
      type: 'hideCards',
      turnsRemaining: effectDuration,
      sourcePlayerId: attacker.id
    });
    if (!hasBothEffects) {
      log += ` ${target.name}'s cards are hidden for ${effectDuration} turns!`;
    }
  }
  
  if (hasBothEffects) {
    log += ` CHAOS unleashed on ${target.name}! Cards scrambled AND hidden for ${effectDuration} turns!`;
  }
  
  if (card.effect.randomVisualEffect) {
    const allEffects = [
      { type: 'screen', name: 'invert', description: 'Inverted colors!' },
      { type: 'screen', name: 'flip', description: 'Flipped screen!' },
      { type: 'screen', name: 'shake', description: 'Earthquake!' },
      { type: 'screen', name: 'blur', description: 'Blurry vision!' },
      { type: 'screen', name: 'hueRotate', description: 'Psychedelic colors!' },
      { type: 'screen', name: 'grayscale', description: 'Black & white!' },
      { type: 'screen', name: 'sepia', description: 'Vintage vibes!' },
      { type: 'screen', name: 'contrast', description: 'High contrast!' },
      { type: 'screen', name: 'saturate', description: 'Super saturated!' },
      { type: 'targeted', name: 'jumbleLetters', description: 'Scrambled cards!' },
      { type: 'targeted', name: 'hideCards', description: 'Hidden cards!' },
      { type: 'targeted', name: 'both', description: 'TOTAL CHAOS!' },
    ];
    
    const opponents = state.players.filter(p => p.id !== attacker.id && p.status !== 'eliminated');
    const randomEffect = allEffects[Math.floor(Math.random() * allEffects.length)];
    
    if (randomEffect.type === 'screen') {
      log += ` 🎭 ${randomEffect.description}`;
    } else if (opponents.length > 0) {
      const randomTarget = opponents[Math.floor(Math.random() * opponents.length)];
      
      if (randomEffect.name === 'jumbleLetters' || randomEffect.name === 'both') {
        if (!randomTarget.activeEffects) randomTarget.activeEffects = [];
        randomTarget.activeEffects = randomTarget.activeEffects.filter(e => e.type !== 'jumbleLetters');
        randomTarget.activeEffects.push({
          type: 'jumbleLetters',
          turnsRemaining: effectDuration,
          sourcePlayerId: attacker.id
        });
      }
      if (randomEffect.name === 'hideCards' || randomEffect.name === 'both') {
        if (!randomTarget.activeEffects) randomTarget.activeEffects = [];
        randomTarget.activeEffects = randomTarget.activeEffects.filter(e => e.type !== 'hideCards');
        randomTarget.activeEffects.push({
          type: 'hideCards',
          turnsRemaining: effectDuration,
          sourcePlayerId: attacker.id
        });
      }
      log += ` 🎭 ${randomEffect.description} on ${randomTarget.name} for ${effectDuration} turns!`;
    } else {
      log += ` 🎭 Screen goes wild!`;
    }
  }
  
  if (card.effect.damageAll) {
    const damage = card.effect.damageAll;
    let totalDamage = 0;
    for (const p of state.players) {
      if (p.id !== attacker.id && p.status !== 'eliminated') {
        const beansTaken = Math.min(p.beans, damage);
        p.beans -= beansTaken;
        state.pot += beansTaken;
        totalDamage += beansTaken;
        updatePlayerStatus(p, state.rules);
      }
    }
    log += ` BOOM! All opponents take ${damage} damage! (${totalDamage} beans to pot)`;
  }
  
  if (card.effect.swapBeans && target) {
    const attackerBeans = attacker.beans;
    const targetBeans = target.beans;
    attacker.beans = targetBeans;
    target.beans = attackerBeans;
    updatePlayerStatus(attacker, state.rules);
    updatePlayerStatus(target, state.rules);
    log += ` Swapped beans with ${target.name}! (${attackerBeans} ↔ ${targetBeans})`;
  }
  
  if (card.effect.equallyBalanced) {
    const alivePlayers = state.players.filter(p => p.status !== 'eliminated');
    const totalBeans = alivePlayers.reduce((sum, p) => sum + p.beans, 0) + state.pot + state.can;
    const portions = alivePlayers.length + 2;
    const perPortion = Math.floor(totalBeans / portions);
    const remainder = totalBeans % portions;
    
    for (const p of alivePlayers) {
      p.beans = perPortion;
      updatePlayerStatus(p, state.rules);
    }
    state.pot = perPortion;
    state.can = perPortion + remainder;
    log += ` ⚖️ Perfect balance! Each player, pot, and can gets ${perPortion} beans!`;
  }
  
  if (card.effect.instantGhost && target) {
    if (target.status === 'alive') {
      const lostBeans = target.beans;
      state.pot += lostBeans;
      target.beans = 0;
      target.status = state.rules.enableGhostMode ? 'ghost' : 'eliminated';
      log += ` 💀 ${target.name} has been reaped! Lost ${lostBeans} beans to the pot!`;
    } else {
      log += ` ${target.name} was already a ghost!`;
    }
  }
  
  if (card.effect.dumpCan) {
    const canBeans = state.can;
    attacker.beans += canBeans;
    state.can = 0;
    log += ` 💪 Crushed the can! Took all ${canBeans} beans!`;
  }
  
  if (card.effect.randomAction) {
    const opponents = state.players.filter(p => p.id !== attacker.id && p.status !== 'eliminated');
    const randomTarget = opponents.length > 0 ? opponents[Math.floor(Math.random() * opponents.length)] : null;
    
    const availableEffects = [
      { type: 'heal', desc: 'Random heal!' },
      { type: 'draw', desc: 'Random draw!' },
      { type: 'extraActions', desc: 'Bonus action!' },
    ];
    if (randomTarget) {
      availableEffects.push({ type: 'damage', desc: 'Random Roast!' });
      availableEffects.push({ type: 'steal', desc: 'Random steal!' });
    }
    
    const randomPick = availableEffects[Math.floor(Math.random() * availableEffects.length)];
    
    if (randomPick.type === 'damage' && randomTarget) {
      const damage = 2;
      const beansTaken = Math.min(randomTarget.beans, damage);
      randomTarget.beans -= beansTaken;
      state.pot += beansTaken;
      updatePlayerStatus(randomTarget, state.rules);
      log += ` 🌈 ${randomPick.desc} ${randomTarget.name} loses ${beansTaken} beans!`;
    } else if (randomPick.type === 'heal') {
      const healed = Math.min(state.can, 3);
      attacker.beans += healed;
      state.can -= healed;
      log += ` 🌈 ${randomPick.desc} Gained ${healed} beans!`;
    } else if (randomPick.type === 'steal' && randomTarget) {
      const stolen = Math.min(randomTarget.beans, 2);
      randomTarget.beans -= stolen;
      attacker.beans += stolen;
      updatePlayerStatus(randomTarget, state.rules);
      log += ` 🌈 ${randomPick.desc} Stole ${stolen} beans from ${randomTarget.name}!`;
    } else if (randomPick.type === 'draw') {
      const drawn = drawCardsForPlayer(state, attacker, 2);
      log += ` 🌈 ${randomPick.desc} Drew ${drawn.length} cards!`;
    } else if (randomPick.type === 'extraActions') {
      state.actionsRemaining += 1;
      log += ` 🌈 ${randomPick.desc}`;
    }
  }
  
  const winner = checkWinner(state);
  if (winner) {
    state.winner = winner;
    state.phase = 'gameOver';
  }
  
  return { success: true, log };
}

export function executeDefense(state: ServerGameState, playerId: string, defenseCardId: string | null): ActionResult {
  if (!state.pendingDefense) {
    return { success: false, error: "No pending attack" };
  }
  
  if (state.pendingDefense.targetId !== playerId) {
    const target = state.players.find(p => p.userId === playerId);
    if (!target || target.id !== state.pendingDefense.targetId) {
      return { success: false, error: "Not the target of this attack" };
    }
  }
  
  const target = state.players.find(p => p.id === state.pendingDefense!.targetId);
  const attacker = state.players.find(p => p.id === state.pendingDefense!.attackerId);
  
  if (!target || !attacker) {
    state.pendingDefense = null;
    return { success: false, error: "Invalid attack state" };
  }
  
  const attackCard = state.pendingDefense.card;
  
  if (defenseCardId) {
    const defenseIdx = target.hand.findIndex(c => c.id === defenseCardId && (c.effect.blockAttack || c.effect.deflectAttack));
    if (defenseIdx === -1) {
      return { success: false, error: "Invalid defense card" };
    }
    
    const defenseCard = target.hand.splice(defenseIdx, 1)[0];
    state.discardPile.push(defenseCard);
    state.discardPile.push(attackCard);
    state.pendingDefense = null;
    
    if (defenseCard.effect.deflectAttack && attackCard.effect.damage) {
      const damage = attackCard.effect.damage;
      const beansTaken = Math.min(attacker.beans, damage);
      attacker.beans -= beansTaken;
      state.pot += beansTaken;
      updatePlayerStatus(attacker, state.rules);
      
      const winner = checkWinner(state);
      if (winner) {
        state.winner = winner;
        state.phase = 'gameOver';
      }
      
      return { success: true, log: `${target.name} deflects with ${defenseCard.name}! ${attacker.name} takes ${beansTaken} damage instead!` };
    }
    
    return { success: true, log: `${target.name} blocks with ${defenseCard.name}!` };
  } else {
    state.pendingDefense = null;
    
    let log = `${target.name} doesn't defend! `;
    
    if (attackCard.effect.damage) {
      const damage = attackCard.effect.damage;
      const beansTaken = Math.min(target.beans, damage);
      target.beans -= beansTaken;
      state.pot += beansTaken;
      log += `Loses ${beansTaken} beans to the pot!`;
      updatePlayerStatus(target, state.rules);
    }
    
    if (attackCard.effect.discardRandom) {
      const count = Math.min(target.hand.length, attackCard.effect.discardRandom);
      for (let i = 0; i < count; i++) {
        if (target.hand.length > 0) {
          const randIdx = Math.floor(Math.random() * target.hand.length);
          const discarded = target.hand.splice(randIdx, 1)[0];
          state.discardPile.push(discarded);
        }
      }
      log += ` Discards ${count} card(s)!`;
    }
    
    state.discardPile.push(attackCard);
    
    const winner = checkWinner(state);
    if (winner) {
      state.winner = winner;
      state.phase = 'gameOver';
    }
    
    return { success: true, log };
  }
}

export function executeEndTurn(state: ServerGameState, playerId: string): ActionResult {
  const player = state.players.find(p => p.id === playerId || p.userId === playerId);
  const currentPlayer = state.players[state.currentPlayerIndex];
  
  if (!player || (player.id !== currentPlayer.id && player.userId !== currentPlayer.userId)) {
    return { success: false, error: "Not your turn" };
  }
  if (state.pendingDefense) {
    return { success: false, error: "Waiting for defense" };
  }
  if (state.phase === 'gameOver') {
    return { success: false, error: "Game is over" };
  }
  
  let nextIndex = (state.currentPlayerIndex + 1) % state.players.length;
  let loopCount = 0;
  let skippedPlayers: string[] = [];
  
  while (loopCount < state.players.length) {
    const nextPlayer = state.players[nextIndex];
    
    if (nextPlayer.status === 'eliminated') {
      nextIndex = (nextIndex + 1) % state.players.length;
      loopCount++;
      continue;
    }
    
    const skipIdx = state.skipNextTurn.indexOf(nextPlayer.id);
    if (skipIdx !== -1) {
      state.skipNextTurn.splice(skipIdx, 1);
      skippedPlayers.push(nextPlayer.name);
      nextIndex = (nextIndex + 1) % state.players.length;
      loopCount++;
      continue;
    }
    
    break;
  }
  
  if (player.activeEffects && player.activeEffects.length > 0) {
    player.activeEffects = player.activeEffects
      .map(e => ({ ...e, turnsRemaining: e.turnsRemaining - 1 }))
      .filter(e => e.turnsRemaining > 0);
  }
  
  state.currentPlayerIndex = nextIndex;
  state.phase = 'draw';
  state.actionsRemaining = state.rules.actionsPerTurn;
  state.turnNumber++;
  
  let log = `${player.name} ends their turn.`;
  if (skippedPlayers.length > 0) {
    log += ` ${skippedPlayers.join(', ')} skipped!`;
  }
  
  return { success: true, log };
}

export function executeCpuTurn(state: ServerGameState): ActionResult[] {
  const results: ActionResult[] = [];
  const cpu = state.players[state.currentPlayerIndex];
  
  if (!cpu.isCpu || cpu.status === 'eliminated') {
    return results;
  }
  
  if (state.phase === 'draw') {
    const drawResult = executeDrawCard(state, cpu.id);
    if (drawResult.success) results.push(drawResult);
  }
  
  let actionCount = 0;
  const maxActions = 10;
  
  while (state.phase === 'action' && state.actionsRemaining > 0 && state.winner === null && actionCount < maxActions) {
    actionCount++;
    
    if (state.pendingDefense) {
      const defResult = executeDefense(state, state.pendingDefense.targetId, null);
      if (defResult.success) results.push(defResult);
      continue;
    }
    
    const playableCards = cpu.hand.filter(c => 
      c.actionCost <= state.actionsRemaining && canPlayerPlayCard(cpu, c, state.rules)
    );
    
    if (playableCards.length === 0) break;
    
    const card = playableCards[Math.floor(Math.random() * playableCards.length)];
    
    if (cardNeedsTarget(card)) {
      const targets = getValidTargets(state, cpu.id, card);
      if (targets.length === 0) break;
      const target = targets[Math.floor(Math.random() * targets.length)];
      const result = executePlayCard(state, cpu.id, card.id, target.id);
      if (result.success) results.push(result);
    } else {
      const result = executePlayCard(state, cpu.id, card.id);
      if (result.success) results.push(result);
    }
  }
  
  if (state.phase === 'action' && state.winner === null && !state.pendingDefense) {
    const endResult = executeEndTurn(state, cpu.id);
    if (endResult.success) results.push(endResult);
  }
  
  return results;
}
