import { db } from "./db";
import { cardUpgrades } from "../shared/schema";

const CARD_UPGRADES = [
  {
    id: 'upgrade-flick-1',
    baseCardName: 'Flick!',
    upgradedName: 'Flick+',
    upgradeLevel: 1,
    description: 'Deal 2 damage instead of 1.',
    price: 300,
    effect: { damage: 2 },
    emoji: '👆',
  },
  {
    id: 'upgrade-flick-2',
    baseCardName: 'Flick!',
    upgradedName: 'Mega Flick',
    upgradeLevel: 2,
    description: 'Deal 3 damage to an opponent.',
    price: 600,
    effect: { damage: 3 },
    emoji: '💥',
  },
  {
    id: 'upgrade-roast-1',
    baseCardName: 'Roast',
    upgradedName: 'Burning Roast',
    upgradeLevel: 1,
    description: 'Deal 2 damage + 1 burn damage next turn.',
    price: 500,
    effect: { damage: 2, burnDamage: 1, burnTurns: 1 },
    emoji: '🔥',
  },
  {
    id: 'upgrade-roast-2',
    baseCardName: 'Roast',
    upgradedName: 'Inferno Roast',
    upgradeLevel: 2,
    description: 'Deal 3 damage + 1 burn for 2 turns.',
    price: 900,
    effect: { damage: 3, burnDamage: 1, burnTurns: 2 },
    emoji: '🌋',
  },
  {
    id: 'upgrade-fresh-can-1',
    baseCardName: 'Fresh Can',
    upgradedName: 'Fresh Can+',
    upgradeLevel: 1,
    description: 'Heal 3 beans instead of 2.',
    price: 350,
    effect: { heal: 3 },
    emoji: '🥫',
  },
  {
    id: 'upgrade-fresh-can-2',
    baseCardName: 'Fresh Can',
    upgradedName: 'Premium Can',
    upgradeLevel: 2,
    description: 'Heal 4 beans from The Can.',
    price: 700,
    effect: { heal: 4 },
    emoji: '✨',
  },
  {
    id: 'upgrade-burrito-1',
    baseCardName: 'Bean Burrito',
    upgradedName: 'Bean Burrito+',
    upgradeLevel: 1,
    description: 'Steal 2 beans instead of 1.',
    price: 400,
    effect: { steal: 2 },
    emoji: '🌯',
  },
  {
    id: 'upgrade-burrito-2',
    baseCardName: 'Bean Burrito',
    upgradedName: 'Mega Burrito',
    upgradeLevel: 2,
    description: 'Steal 3 beans from an opponent.',
    price: 800,
    effect: { steal: 3 },
    emoji: '🔥',
  },
  {
    id: 'upgrade-magic-stalk-1',
    baseCardName: 'Magic Stalk',
    upgradedName: 'Magic Stalk+',
    upgradeLevel: 1,
    description: 'Draw 4 cards instead of 3.',
    price: 400,
    effect: { draw: 4 },
    emoji: '🌱',
  },
  {
    id: 'upgrade-coffee-bean-1',
    baseCardName: 'Coffee Bean',
    upgradedName: 'Espresso Bean',
    upgradeLevel: 1,
    description: 'Gain +3 actions instead of +2.',
    price: 500,
    effect: { extraActions: 3 },
    emoji: '☕',
  },
  {
    id: 'upgrade-tin-can-1',
    baseCardName: 'Tin Can',
    upgradedName: 'Steel Can',
    upgradeLevel: 1,
    description: 'Block attack and draw 1 card.',
    price: 450,
    effect: { blockAttack: true, draw: 1 },
    emoji: '🛡️',
  },
  {
    id: 'upgrade-tin-can-2',
    baseCardName: 'Tin Can',
    upgradedName: 'Mirror Can',
    upgradeLevel: 2,
    description: 'Deflect! Block the attack and deal it back to the attacker.',
    price: 750,
    effect: { deflectAttack: true },
    emoji: '🪞',
  },
  {
    id: 'upgrade-bean-bomb-1',
    baseCardName: 'Bean Bomb',
    upgradedName: 'Bean Bomb+',
    upgradeLevel: 1,
    description: 'Deal 2 damage to ALL other players.',
    price: 600,
    effect: { damageAll: 2 },
    emoji: '💣',
  },
  {
    id: 'upgrade-musical-fruit-1',
    baseCardName: 'Musical Fruit',
    upgradedName: 'Musical Fruit+',
    upgradeLevel: 1,
    description: 'Force opponent to discard 2 random cards.',
    price: 400,
    effect: { discardRandom: 2 },
    emoji: '🎵',
  },
  {
    id: 'upgrade-kick-the-can-1',
    baseCardName: 'Kick The Can',
    upgradedName: 'Kick The Can+',
    upgradeLevel: 1,
    description: 'Add 5 beans from The Can to The Pot.',
    price: 350,
    effect: { addToPot: 5 },
    emoji: '🦵',
  },
  {
    id: 'upgrade-big-spoon-1',
    baseCardName: 'The Big Spoon',
    upgradedName: 'Golden Spoon',
    upgradeLevel: 1,
    description: 'Take jackpot + draw 2 cards.',
    price: 700,
    effect: { takeJackpot: true, draw: 2 },
    emoji: '🥄',
  },
];

export async function seedUpgrades() {
  console.log('Seeding card upgrades...');
  
  for (const upgrade of CARD_UPGRADES) {
    try {
      await db.insert(cardUpgrades)
        .values({
          ...upgrade,
          effect: upgrade.effect as Record<string, unknown>,
        })
        .onConflictDoNothing();
      console.log(`  Added upgrade: ${upgrade.upgradedName}`);
    } catch (error) {
      console.log(`  Skipped upgrade: ${upgrade.upgradedName} (already exists)`);
    }
  }
  
  console.log('Upgrade seeding complete!');
}
