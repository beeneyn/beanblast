import { db } from "./db";
import { cardSkins } from "../shared/schema";
import { sql } from "drizzle-orm";

const INITIAL_SKINS = [
  {
    id: 'skin-classic-wood',
    name: 'Classic Wood',
    description: 'A beautiful wooden card back with natural grain patterns.',
    rarity: 'common' as const,
    price: 250,
    skinType: 'card_back' as const,
    targetCards: [],
    cssStyle: {
      background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 50%, #8B4513 100%)',
      boxShadow: 'inset 0 0 20px rgba(0,0,0,0.3)',
    },
    previewImage: null,
  },
  {
    id: 'skin-ocean-waves',
    name: 'Ocean Waves',
    description: 'Serene blue waves for a calming card experience.',
    rarity: 'common' as const,
    price: 250,
    skinType: 'card_back' as const,
    targetCards: [],
    cssStyle: {
      background: 'linear-gradient(135deg, #0077b6, #00b4d8, #0077b6)',
      boxShadow: 'inset 0 0 15px rgba(255,255,255,0.2)',
    },
    previewImage: null,
  },
  {
    id: 'skin-forest-green',
    name: 'Forest Canopy',
    description: 'Deep greens inspired by ancient forests.',
    rarity: 'common' as const,
    price: 250,
    skinType: 'card_back' as const,
    targetCards: [],
    cssStyle: {
      background: 'linear-gradient(135deg, #2d5a27, #4a7c40, #2d5a27)',
      boxShadow: 'inset 0 0 15px rgba(0,0,0,0.3)',
    },
    previewImage: null,
  },
  {
    id: 'skin-crimson-flame',
    name: 'Crimson Flame',
    description: 'Fiery red patterns that dance like flames.',
    rarity: 'rare' as const,
    price: 500,
    skinType: 'card_back' as const,
    targetCards: [],
    cssStyle: {
      background: 'linear-gradient(135deg, #ff4500, #ff6b35, #ff8c00, #ff4500)',
      boxShadow: '0 0 20px rgba(255,69,0,0.4)',
    },
    previewImage: null,
  },
  {
    id: 'skin-arctic-frost',
    name: 'Arctic Frost',
    description: 'Icy blues with crystalline patterns.',
    rarity: 'rare' as const,
    price: 500,
    skinType: 'card_back' as const,
    targetCards: [],
    cssStyle: {
      background: 'linear-gradient(135deg, #a8dadc, #e0ffff, #a8dadc)',
      boxShadow: '0 0 15px rgba(168,218,220,0.5)',
    },
    previewImage: null,
  },
  {
    id: 'skin-midnight-purple',
    name: 'Midnight Galaxy',
    description: 'Deep purple swirls like a distant nebula.',
    rarity: 'rare' as const,
    price: 500,
    skinType: 'card_back' as const,
    targetCards: [],
    cssStyle: {
      background: 'linear-gradient(135deg, #4c1d95, #7c3aed, #4c1d95)',
      boxShadow: '0 0 20px rgba(124,58,237,0.4)',
    },
    previewImage: null,
  },
  {
    id: 'skin-golden-luxury',
    name: 'Golden Luxury',
    description: 'Elegant gold patterns fit for royalty.',
    rarity: 'epic' as const,
    price: 900,
    skinType: 'card_back' as const,
    targetCards: [],
    cssStyle: {
      background: 'linear-gradient(135deg, #b8860b, #ffd700, #daa520, #ffd700, #b8860b)',
      boxShadow: '0 0 25px rgba(255,215,0,0.5)',
    },
    previewImage: null,
  },
  {
    id: 'skin-cyber-neon',
    name: 'Cyber Neon',
    description: 'Futuristic neon lines from a digital world.',
    rarity: 'epic' as const,
    price: 900,
    skinType: 'card_back' as const,
    targetCards: [],
    cssStyle: {
      background: 'linear-gradient(135deg, #0a0a1a, #1a1a3a)',
      border: '2px solid #00ff88',
      boxShadow: '0 0 20px #00ff88, inset 0 0 20px rgba(0,255,136,0.2)',
    },
    previewImage: null,
  },
  {
    id: 'skin-rose-quartz',
    name: 'Rose Quartz',
    description: 'Soft pink crystal patterns with gentle shimmer.',
    rarity: 'epic' as const,
    price: 900,
    skinType: 'card_back' as const,
    targetCards: [],
    cssStyle: {
      background: 'linear-gradient(135deg, #f8b4c4, #fce4ec, #f8b4c4)',
      boxShadow: '0 0 20px rgba(248,180,196,0.5)',
    },
    previewImage: null,
  },
  {
    id: 'skin-dragon-scales',
    name: 'Dragon Scales',
    description: 'Legendary dragon hide with iridescent scales.',
    rarity: 'legendary' as const,
    price: 1500,
    skinType: 'card_back' as const,
    targetCards: [],
    cssStyle: {
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 25%, #2a4858 50%, #16213e 75%, #1a1a2e 100%)',
      boxShadow: '0 0 30px rgba(255,69,0,0.3), inset 0 0 30px rgba(255,165,0,0.2)',
    },
    previewImage: null,
  },
  {
    id: 'skin-cosmic-void',
    name: 'Cosmic Void',
    description: 'Stare into the infinite darkness of space.',
    rarity: 'legendary' as const,
    price: 1500,
    skinType: 'card_back' as const,
    targetCards: [],
    cssStyle: {
      background: 'radial-gradient(ellipse at center, #1a0a2e 0%, #0a0a1a 70%, #000 100%)',
      boxShadow: '0 0 30px rgba(75,0,130,0.5)',
    },
    previewImage: null,
  },
  {
    id: 'skin-rainbow-prism',
    name: 'Rainbow Prism',
    description: 'All the colors of the spectrum in brilliant harmony.',
    rarity: 'ultra' as const,
    price: 2200,
    skinType: 'card_back' as const,
    targetCards: [],
    cssStyle: {
      background: 'linear-gradient(135deg, #ff6b6b, #feca57, #48dbfb, #ff9ff3, #54a0ff)',
      backgroundSize: '200% 200%',
      animation: 'gradient-shift 3s ease infinite',
      boxShadow: '0 0 30px rgba(255,255,255,0.5)',
    },
    previewImage: null,
  },
  {
    id: 'skin-shadow-realm',
    name: 'Shadow Realm',
    description: 'Dark energy from dimensions unknown. For true masters.',
    rarity: 'ultra' as const,
    price: 2200,
    skinType: 'card_back' as const,
    targetCards: [],
    cssStyle: {
      background: 'linear-gradient(135deg, #000 0%, #1a0a2e 50%, #000 100%)',
      boxShadow: '0 0 40px rgba(128,0,128,0.6), inset 0 0 20px rgba(128,0,128,0.3)',
    },
    previewImage: null,
  },
];

export async function seedSkins() {
  console.log('Seeding card skins...');
  
  for (const skin of INITIAL_SKINS) {
    try {
      await db.insert(cardSkins)
        .values({
          ...skin,
          cssStyle: skin.cssStyle as Record<string, unknown>,
        })
        .onConflictDoNothing();
      console.log(`  Added skin: ${skin.name}`);
    } catch (error) {
      console.log(`  Skipped skin: ${skin.name} (already exists)`);
    }
  }
  
  console.log('Skin seeding complete!');
}

if (import.meta.url.endsWith(process.argv[1])) {
  seedSkins()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Failed to seed skins:', err);
      process.exit(1);
    });
}
