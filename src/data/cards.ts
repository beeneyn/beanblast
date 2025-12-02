import { Card } from '../types/game';

const createCard = (
  name: string,
  type: Card['type'],
  description: string,
  effect: Card['effect'],
  emoji: string,
  color: string,
  count: number
): Card[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: `${name.toLowerCase().replace(/\s+/g, '-')}-${i + 1}`,
    name,
    type,
    description,
    actionCost: 1,
    effect,
    emoji,
    color,
  }));
};

export const createDeck = (): Card[] => {
  const allCards: Card[] = [
    ...createCard('Flick!', 'attack', 'Deal 1 damage to an opponent.', { damage: 1 }, '👆', '#e74c3c', 6),
    ...createCard('Roast', 'attack', 'Deal 2 damage to an opponent.', { damage: 2 }, '🔥', '#c0392b', 5),
    ...createCard('Musical Fruit', 'attack', 'Force opponent to discard 1 random card.', { discardRandom: 1 }, '🎵', '#9b59b6', 3),
    ...createCard('Bean Burrito', 'steal', 'Steal 1 Bean directly from an opponent. Ghosts can play this!', { steal: 1 }, '🌯', '#f39c12', 4),
    ...createCard('Fresh Can', 'healing', 'Take 2 Beans from The Can.', { heal: 2 }, '🥫', '#27ae60', 5),
    ...createCard('Magic Stalk', 'healing', 'Draw 3 cards instantly.', { draw: 3 }, '🌱', '#2ecc71', 3),
    ...createCard('Coffee Bean', 'healing', 'Gain +2 Actions this turn.', { extraActions: 2 }, '☕', '#8b4513', 3),
    ...createCard('Tin Can', 'defense', 'Negate an incoming attack.', { blockAttack: true }, '🛡️', '#3498db', 6),
    ...createCard('Kick The Can', 'special', 'Add 3 Beans from The Can to The Pot.', { addToPot: 3 }, '🦵', '#e67e22', 3),
    ...createCard('Market Crash', 'special', 'Every player loses half their beans to The Pot.', { halfBeansToPot: true }, '📉', '#8e44ad', 2),
    ...createCard('The Big Spoon', 'special', 'JACKPOT! Take all beans from The Pot. Ghosts can play this!', { takeJackpot: true }, '🥄', '#f1c40f', 2),
  ];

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
