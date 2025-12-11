import { Card, RulesConfig, DEFAULT_RULES } from '../types/game';

interface CardDefinition {
  name: string;
  type: Card['type'];
  description: string;
  effect: Card['effect'];
  emoji: string;
  color: string;
}

const CARD_DEFINITIONS: CardDefinition[] = [
  { name: 'Flick!', type: 'attack', description: 'Deal 1 damage to an opponent.', effect: { damage: 1 }, emoji: '👆', color: '#e74c3c' },
  { name: 'Roast', type: 'attack', description: 'Deal 2 damage to an opponent.', effect: { damage: 2 }, emoji: '🔥', color: '#c0392b' },
  { name: 'Musical Fruit', type: 'attack', description: 'Force opponent to discard 1 random card.', effect: { discardRandom: 1 }, emoji: '🎵', color: '#9b59b6' },
  { name: 'Bean Bomb', type: 'attack', description: 'BOOM! Deal 1 damage to ALL other players.', effect: { damageAll: 1 }, emoji: '💣', color: '#e74c3c' },
  { name: 'Bean Burrito', type: 'steal', description: 'Steal 1 Bean directly from an opponent. Ghosts can play this!', effect: { steal: 1 }, emoji: '🌯', color: '#f39c12' },
  { name: 'Pickpocket', type: 'steal', description: 'Steal 2 beans from an opponent. Ghosts can play this!', effect: { steal: 2 }, emoji: '🕵️', color: '#f39c12' },
  { name: 'Bean Heist', type: 'steal', description: 'Steal 3 beans from an opponent! Ghosts can play this!', effect: { steal: 3 }, emoji: '🦹', color: '#e74c3c' },
  { name: 'Pot Raid', type: 'steal', description: 'Take 2 beans from The Pot. Ghosts can play this!', effect: { takeJackpot: true, maxTake: 2 }, emoji: '🏴‍☠️', color: '#9b59b6' },
  { name: 'Fresh Can', type: 'healing', description: 'Take 2 Beans from The Can.', effect: { heal: 2 }, emoji: '🥫', color: '#27ae60' },
  { name: 'Magic Stalk', type: 'healing', description: 'Draw 3 cards instantly.', effect: { draw: 3 }, emoji: '🌱', color: '#2ecc71' },
  { name: 'Coffee Bean', type: 'healing', description: 'Gain +2 Actions this turn.', effect: { extraActions: 2 }, emoji: '☕', color: '#8b4513' },
  { name: 'Time Out', type: 'special', description: 'Skip an opponent\'s next turn!', effect: { skipOpponentTurn: true }, emoji: '⏭️', color: '#e67e22' },
  { name: 'Lucky Bean', type: 'healing', description: 'Feeling lucky! Draw 2 cards.', effect: { draw: 2 }, emoji: '🍀', color: '#2ecc71' },
  { name: 'Tin Can', type: 'defense', description: 'Negate an incoming attack.', effect: { blockAttack: true }, emoji: '🛡️', color: '#3498db' },
  { name: 'Kick The Can', type: 'special', description: 'Add 3 Beans from The Can to The Pot.', effect: { addToPot: 3 }, emoji: '🦵', color: '#e67e22' },
  { name: 'Market Crash', type: 'special', description: 'Every player loses half their beans to The Pot.', effect: { halfBeansToPot: true }, emoji: '📉', color: '#8e44ad' },
  { name: 'The Big Spoon', type: 'special', description: 'JACKPOT! Take all beans from The Pot. Ghosts can play this!', effect: { takeJackpot: true }, emoji: '🥄', color: '#f1c40f' },
  { name: 'Bean Swap', type: 'special', description: 'Trade places! Swap your beans with an opponent.', effect: { swapBeans: true }, emoji: '🔄', color: '#9b59b6' },
  { name: 'Wild Bean', type: 'wildcard', description: 'Random chaos! Performs a random card effect.', effect: { randomAction: true }, emoji: '🌈', color: 'rainbow' },
  { name: 'Soul Reaper', type: 'wildcard', description: 'Instantly turn an opponent into a Ghost!', effect: { instantGhost: true }, emoji: '💀', color: 'rainbow' },
  { name: 'Can Crusher', type: 'wildcard', description: 'Dump the Can! Take ALL beans from The Can for yourself.', effect: { dumpCan: true }, emoji: '💪', color: 'rainbow' },
  { name: 'Effect Card', type: 'wildcard', description: 'CHAOS! Scramble AND hide opponent\'s cards for 3 turns!', effect: { jumbleLetters: true, hideCards: true }, emoji: '🎭', color: 'rainbow' },
  { name: 'Equally Balanced', type: 'special', description: 'Perfect balance! All beans redistributed equally to players, pot, and can.', effect: { equallyBalanced: true }, emoji: '⚖️', color: '#9b59b6' },
  { name: 'Mind Scramble', type: 'special', description: 'Scramble their brain! Jumble all letters on opponent\'s cards for 3 turns.', effect: { jumbleLetters: true }, emoji: '🌀', color: '#9b59b6' },
  { name: 'Blind Bean', type: 'special', description: 'Blinding attack! Hide opponent\'s cards face-down for 3 turns.', effect: { hideCards: true }, emoji: '🙈', color: '#8e44ad' },
];

export interface CardUpgradeInfo {
  upgradedName: string;
  description: string;
  effect: Card['effect'];
  emoji: string;
}

const createCards = (def: CardDefinition, count: number, upgrade?: CardUpgradeInfo): Card[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: `${(upgrade?.upgradedName || def.name).toLowerCase().replace(/\s+/g, '-')}-${i + 1}`,
    name: upgrade?.upgradedName || def.name,
    type: def.type,
    description: upgrade?.description || def.description,
    actionCost: def.type === 'wildcard' ? 2 : 1,
    effect: upgrade?.effect || def.effect,
    emoji: upgrade?.emoji || def.emoji,
    color: def.color,
  }));
};

export const createDeck = (
  cardCounts?: RulesConfig['cardCounts'],
  playerUpgrades?: Map<string, CardUpgradeInfo>,
  customCards?: Card[]
): Card[] => {
  const counts = cardCounts || DEFAULT_RULES.cardCounts;
  
  const allCards: Card[] = CARD_DEFINITIONS.flatMap(def => {
    const count = counts[def.name] ?? DEFAULT_RULES.cardCounts[def.name] ?? 0;
    const upgrade = playerUpgrades?.get(def.name);
    return createCards(def, count, upgrade);
  });

  if (customCards && customCards.length > 0) {
    for (const customCard of customCards) {
      allCards.push({
        ...customCard,
        id: `custom-${customCard.id}-${Math.random().toString(36).slice(2, 10)}`,
      });
    }
  }

  return shuffleDeck(allCards);
};

export const shuffleDeck = (deck: Card[]): Card[] => {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const canGhostPlay = (card: Card): boolean => {
  return card.effect.steal !== undefined || card.effect.takeJackpot === true;
};

export interface SuddenDeathCard {
  id: string;
  value: number;
  playerId: string;
}

export const createSuddenDeathCards = (playerId: string): SuddenDeathCard[] => {
  const cards: SuddenDeathCard[] = [];
  for (let i = 1; i <= 10; i++) {
    cards.push({
      id: `sd-${playerId}-${i}`,
      value: i,
      playerId,
    });
  }
  return shuffleSuddenDeathCards(cards);
};

export const shuffleSuddenDeathCards = (cards: SuddenDeathCard[]): SuddenDeathCard[] => {
  const shuffled = [...cards];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};
