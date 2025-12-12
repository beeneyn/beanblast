import { useState, ReactNode } from 'react';
import { BookOpen, Layers, Brain, Settings, ArrowLeft, Swords, Heart, Shield, Sparkles, Zap, Ghost } from 'lucide-react';

interface HowToPlayProps {
  onBack: () => void;
}

type TabType = 'basics' | 'cards' | 'strategies' | 'advanced';

interface CardData {
  id: string;
  name: string;
  emoji: string;
  type: 'attack' | 'steal' | 'healing' | 'defense' | 'special' | 'wildcard';
  description: string;
  effect: string;
  count: number;
  color: string;
  ghostOk?: boolean;
  isWildcard?: boolean;
  strategies: string[];
  synergies: string[];
  counters: string[];
  tips: string;
}

const CARD_DATABASE: CardData[] = [
  {
    id: 'flick',
    name: 'Flick!',
    emoji: '👆',
    type: 'attack',
    description: 'Deal 1 damage to an opponent.',
    effect: 'Removes 1 bean from target player and adds it to The Pot.',
    count: 6,
    color: '#e74c3c',
    tips: 'Quick chip damage. Great for finishing off low-health players or eliminating Ghosts.',
    strategies: [
      'Use to finish off players with 1-2 beans remaining',
      'Good opening attack to test if opponent has defense cards',
      'Excellent for eliminating Ghost players with a single hit',
      'Low-risk play when you want to conserve better attacks',
      'Combine with Coffee Bean for multiple quick strikes'
    ],
    synergies: ['Coffee Bean (+2 actions for multiple Flicks)', 'Roast (follow up after they use defense)', 'Musical Fruit (remove their defense cards first)'],
    counters: ['Tin Can (blocks completely)', 'Fresh Can (opponent heals back the damage)']
  },
  {
    id: 'roast',
    name: 'Roast',
    emoji: '🔥',
    type: 'attack',
    description: 'Deal 2 damage to an opponent.',
    effect: 'Removes 2 beans from target player and adds them to The Pot.',
    count: 5,
    color: '#c0392b',
    tips: 'High damage attack. Save for important moments or when they\'re out of shields.',
    strategies: [
      'Save for when opponent has no defense cards visible',
      'Use after baiting out Tin Can with a Flick',
      'Target players with 3-4 beans to put them in critical danger',
      'Effective follow-up after Musical Fruit removes their defense',
      'Great value when opponent can\'t afford to block'
    ],
    synergies: ['Musical Fruit (discard their defense first)', 'Coffee Bean (Roast + Roast = 4 damage!)', 'Flick (bait defense, then Roast)'],
    counters: ['Tin Can (completely negates)', 'Fresh Can (recovers the damage)']
  },
  {
    id: 'musical-fruit',
    name: 'Musical Fruit',
    emoji: '🎵',
    type: 'attack',
    description: 'Force opponent to discard 1 random card.',
    effect: 'Target player discards a random card from their hand.',
    count: 3,
    color: '#9b59b6',
    tips: 'Disrupts their hand. Great against players hoarding cards or before big attacks.',
    strategies: [
      'Use against players with large hands (likely holding defense)',
      'Play before launching major attacks to remove Tin Cans',
      'Target players who just drew with Magic Stalk',
      'Can hit key cards like Big Spoon or wildcards',
      'Use when you have action points but no good attack targets'
    ],
    synergies: ['Roast (remove defense, then attack)', 'Coffee Bean (discard + attack combo)', 'Any attack (clear path for damage)'],
    counters: ['Magic Stalk (draw more cards to replace)', 'Small hand (less chance to hit good cards)']
  },
  {
    id: 'bean-burrito',
    name: 'Bean Burrito',
    emoji: '🌯',
    type: 'steal',
    description: 'Steal 1 Bean directly from an opponent.',
    effect: 'Takes 1 bean from target player and adds it to your Stash. Does NOT go to pot!',
    count: 4,
    color: '#f39c12',
    ghostOk: true,
    tips: 'Direct transfer - beans don\'t go to pot. Ghosts can use this to revive!',
    strategies: [
      'Better than Flick when you need beans (direct transfer)',
      'Essential Ghost revival card - steal to come back!',
      'Doesn\'t fill the pot like attacks do',
      'Good against players with low beans (finish them off)',
      'Safer than waiting for Big Spoon as a Ghost'
    ],
    synergies: ['Coffee Bean (steal multiple times)', 'Ghost Mode (revive with just 1 bean)', 'Pickpocket/Bean Heist (upgrade path)'],
    counters: ['Tin Can (can block steals)', 'Target has 0 beans (nothing to steal)']
  },
  {
    id: 'pickpocket',
    name: 'Pickpocket',
    emoji: '🕵️',
    type: 'steal',
    description: 'Steal 2 beans from an opponent.',
    effect: 'Takes 2 beans from target player and adds them to your Stash.',
    count: 3,
    color: '#f39c12',
    ghostOk: true,
    tips: 'Double the steal! Great value and Ghosts can use it for a stronger revival.',
    strategies: [
      'More efficient than Bean Burrito - steal 2 for 1 action',
      'Excellent Ghost revival - come back with 2 beans',
      'Target rich players to maximize gain',
      'Doesn\'t contribute to pot like attacks',
      'Use when you need beans, not just damage'
    ],
    synergies: ['Coffee Bean (multiple big steals)', 'Ghost Mode (strong revival option)', 'Musical Fruit (remove defense first)'],
    counters: ['Tin Can (blocks the steal)', 'Fresh Can (opponent recovers)']
  },
  {
    id: 'bean-heist',
    name: 'Bean Heist',
    emoji: '🦹',
    type: 'steal',
    description: 'Steal 3 beans from an opponent!',
    effect: 'Takes 3 beans from target player and adds them to your Stash.',
    count: 2,
    color: '#e74c3c',
    ghostOk: true,
    tips: 'The ultimate steal! Massive swing in your favor. Ghosts love this card!',
    strategies: [
      'Maximum steal value - save for crucial moments',
      'Can cripple a rich opponent in one action',
      'Best Ghost revival card - come back strong!',
      'Target players with 4+ beans for full value',
      'Game-changing swing when executed successfully'
    ],
    synergies: ['Coffee Bean (heist + attack combo)', 'Ghost Mode (comeback with 3 beans)', 'Musical Fruit (ensure it lands)'],
    counters: ['Tin Can (critical to block)', 'Low bean target (limited steal value)']
  },
  {
    id: 'pot-raid',
    name: 'Pot Raid',
    emoji: '🏴‍☠️',
    type: 'steal',
    description: 'Take 2 beans from The Pot.',
    effect: 'Takes up to 2 beans from The Pot to your Stash. Ghosts can play this!',
    count: 2,
    color: '#9b59b6',
    ghostOk: true,
    tips: 'Grab beans from the pot before someone Big Spoons! Ghosts can use this too.',
    strategies: [
      'Use when pot has beans but Big Spoon isn\'t available',
      'Denies value from Big Spoon players',
      'Safe Ghost revival option from pot beans',
      'Good after attacks or Market Crash fills the pot',
      'Doesn\'t target players - can\'t be blocked by Tin Can'
    ],
    synergies: ['Kick The Can (add to pot, then raid)', 'Market Crash (massive pot to raid)', 'Ghost Mode (revival from pot)'],
    counters: ['The Big Spoon (claims pot faster)', 'Empty pot (nothing to raid)']
  },
  {
    id: 'fresh-can',
    name: 'Fresh Can',
    emoji: '🥫',
    type: 'healing',
    description: 'Take 2 Beans from The Can.',
    effect: 'Transfers 2 beans from The Can (supply) to your Stash.',
    count: 5,
    color: '#27ae60',
    tips: 'Reliable healing. Use when low but not desperate. Best when Can has beans!',
    strategies: [
      'Bread and butter healing - consistent 2 bean recovery',
      'Use when at 5-7 beans to maintain safe health',
      'Better value early game when Can is full',
      'Save for after big attacks land',
      'Multiple Fresh Cans can stabilize a losing position'
    ],
    synergies: ['Coffee Bean (heal + heal combo)', 'Magic Stalk (draw into more healing)', 'Tin Can (block + heal next turn)'],
    counters: ['Empty Can (no beans to take)', 'Aggressive attacks (faster than you can heal)']
  },
  {
    id: 'magic-stalk',
    name: 'Magic Stalk',
    emoji: '🌱',
    type: 'healing',
    description: 'Draw 3 cards instantly.',
    effect: 'Add 3 cards from the deck to your hand immediately.',
    count: 3,
    color: '#2ecc71',
    tips: 'Card advantage! Great for finding key cards or restocking an empty hand.',
    strategies: [
      'Use early game to build a strong hand',
      'Find specific cards when you need them',
      'Increases your options for next turns',
      'Good when hand is empty or low quality',
      'Can find defense cards before attacks hit'
    ],
    synergies: ['Coffee Bean (draw + play combo)', 'Any strategy (more cards = more options)', 'Early game (build hand advantage)'],
    counters: ['Musical Fruit (discards what you drew)', 'Deck running low (fewer cards to draw)']
  },
  {
    id: 'coffee-bean',
    name: 'Coffee Bean',
    emoji: '☕',
    type: 'healing',
    description: 'Gain +2 Actions this turn.',
    effect: 'Adds 2 additional action points for the current turn.',
    count: 3,
    color: '#8b4513',
    tips: 'Explosive turns! Play first, then unload your best cards.',
    strategies: [
      'Play first to maximize action usage',
      'Enables devastating multi-card combos',
      'Attack + Attack + Attack turns possible',
      'Heal + Heal for massive recovery',
      'Draw + Attack + Attack for card advantage into damage'
    ],
    synergies: ['Roast (multiple high-damage attacks)', 'Flick (rapid-fire chip damage)', 'Bean Heist (steal + attack combo)', 'Any action card (more plays!)'],
    counters: ['Low hand (no cards to play with extra actions)', 'Tin Cans (opponent blocks your attacks)']
  },
  {
    id: 'tin-can',
    name: 'Tin Can',
    emoji: '🛡️',
    type: 'defense',
    description: 'Negate an incoming attack.',
    effect: 'When attacked or stolen from, you can play this to completely block the effect.',
    count: 6,
    color: '#3498db',
    tips: 'Your lifeline! Save for big attacks like Roast or when you\'re low on beans.',
    strategies: [
      'Save for high-damage attacks (Roast, Bean Heist)',
      'Essential at low health - any hit could ghost you',
      'Don\'t waste on small Flicks when healthy',
      'Blocks steals too, not just damage',
      'Multiple Tin Cans give strong defense'
    ],
    synergies: ['Fresh Can (block + heal next turn)', 'Magic Stalk (draw more defense)', 'Time Out (deny their retaliation)'],
    counters: ['Musical Fruit (discards your defense)', 'Multiple attacks (run out of blocks)', 'Coffee Bean combos (overwhelm with attacks)']
  },
  {
    id: 'time-out',
    name: 'Time Out',
    emoji: '⏭️',
    type: 'special',
    description: 'Skip an opponent\'s next turn!',
    effect: 'Target player misses their next turn entirely - no draw, no actions.',
    count: 2,
    color: '#e67e22',
    tips: 'Deny their turn completely! Great against players about to make big plays.',
    strategies: [
      'Use on players with large hands (deny their combo turn)',
      'Stop someone about to claim Big Spoon',
      'Buy time when you need to heal up',
      'Prevent a killing blow against you',
      'Excellent in 2-player for tempo advantage'
    ],
    synergies: ['Any attack (they can\'t retaliate)', 'Fresh Can (heal while they skip)', 'Magic Stalk (draw while they wait)'],
    counters: ['Nothing (can\'t react if skipped!)', 'Large hand (still have cards next turn)']
  },
  {
    id: 'kick-the-can',
    name: 'Kick The Can',
    emoji: '🦵',
    type: 'special',
    description: 'Add 3 Beans from The Can to The Pot.',
    effect: 'Transfers 3 beans from The Can supply to The Pot jackpot.',
    count: 3,
    color: '#e67e22',
    tips: 'Grows the jackpot! Set up before using Big Spoon for maximum value.',
    strategies: [
      'Combo with Big Spoon for massive bean gain',
      'Use when you have Big Spoon in hand',
      'Can help Ghost players (grows pot for their Spoon)',
      'Depletes The Can to deny healing to others',
      'Sets up comeback plays'
    ],
    synergies: ['The Big Spoon (kick + claim combo)', 'Pot Raid (add then raid)', 'Coffee Bean (kick + spoon same turn)'],
    counters: ['The Big Spoon (opponent claims first)', 'Pot Raid (opponent steals some)']
  },
  {
    id: 'market-crash',
    name: 'Market Crash',
    emoji: '📉',
    type: 'special',
    description: 'Every player loses half their beans to The Pot.',
    effect: 'All players (including you) lose 50% of their beans, rounded down, to The Pot.',
    count: 2,
    color: '#8e44ad',
    tips: 'Devastating equalizer. Best when you\'re behind or when pot payoff is coming.',
    strategies: [
      'Use when losing - hurts rich players more',
      'Sets up massive Big Spoon plays',
      'Can put multiple players into Ghost territory',
      'Great when you have Big Spoon ready',
      'Equalizes the game when behind'
    ],
    synergies: ['The Big Spoon (crash + claim is devastating)', 'Kick The Can (even bigger pot)', 'Coffee Bean (crash + spoon combo)'],
    counters: ['Low beans (you lose less)', 'Big Spoon (claim before you can)', 'Pot Raid (steal some back)']
  },
  {
    id: 'the-big-spoon',
    name: 'The Big Spoon',
    emoji: '🥄',
    type: 'special',
    description: 'JACKPOT! Take ALL beans from The Pot.',
    effect: 'Claims every bean in The Pot and adds them to your Stash. Ghosts can play!',
    count: 2,
    color: '#f1c40f',
    ghostOk: true,
    tips: 'Game-changing! Time it when pot is full. Ghosts can play this to revive spectacularly!',
    strategies: [
      'Wait for pot to grow before claiming',
      'Perfect after Market Crash fills pot',
      'Best Ghost revival - can come back with 10+ beans!',
      'Watch opponents for Kick The Can plays',
      'Can swing entire game in one action'
    ],
    synergies: ['Market Crash (fill pot then claim)', 'Kick The Can (add beans then claim)', 'Ghost Mode (epic revival)'],
    counters: ['Pot Raid (steals some first)', 'Another Big Spoon (race to claim)', 'Empty pot (nothing to take)']
  },
  {
    id: 'wild-bean',
    name: 'Wild Bean',
    emoji: '🌈',
    type: 'wildcard',
    description: 'Random chaos! Performs a random card effect.',
    effect: 'Triggers a random effect: 2 damage, 3 heal, 2 steal, draw 2 cards, or bonus action.',
    count: 2,
    color: 'rainbow',
    isWildcard: true,
    tips: 'The ultimate gamble! Could be amazing or useless depending on the situation.',
    strategies: [
      'High risk, high reward play',
      'Use when any effect would help',
      'Exciting when you\'re desperate',
      'Can swing momentum unpredictably',
      'Costs 2 actions but could be worth it'
    ],
    synergies: ['Coffee Bean (afford the 2-action cost)', 'Desperate plays (any help is good)', 'Fun factor (embrace the chaos)'],
    counters: ['Unpredictable (might not get what you need)', 'High action cost (2 actions)', 'RNG dependent']
  },
  {
    id: 'soul-reaper',
    name: 'Soul Reaper',
    emoji: '💀',
    type: 'wildcard',
    description: 'Instantly turn an opponent into a Ghost!',
    effect: 'Target player immediately loses ALL their beans to the pot and becomes a Ghost.',
    count: 1,
    color: 'rainbow',
    isWildcard: true,
    ghostOk: false,
    tips: 'The most devastating card in the game! Instantly eliminates someone to Ghost status.',
    strategies: [
      'Save for the biggest threat',
      'Use on bean-rich players for maximum pot',
      'Game-changing assassination',
      'Eliminates defensive players instantly',
      'No defense can block this'
    ],
    synergies: ['The Big Spoon (ghost them then claim their beans)', 'Market Crash (even bigger pot)', 'Late game (remove final opponent)'],
    counters: ['Being a Ghost already (can\'t be reaped twice)', 'Low beans (less impactful)', 'Only 1 in deck (rare)']
  },
  {
    id: 'can-crusher',
    name: 'Can Crusher',
    emoji: '💪',
    type: 'wildcard',
    description: 'Dump the Can! Take ALL beans from The Can for yourself.',
    effect: 'Claims every single bean from The Can (the healing supply) for yourself.',
    count: 1,
    color: 'rainbow',
    isWildcard: true,
    tips: 'Massive bean gain AND denies healing to everyone else! Economy-breaking card.',
    strategies: [
      'Early game = 50+ beans if Can is full',
      'Denies Fresh Can healing to opponents',
      'Sets you up for victory',
      'Economic warfare - cripple healing',
      'Best when Can hasn\'t been used much'
    ],
    synergies: ['Early game (full Can = 50 beans)', 'Aggressive play (deny all healing)', 'Soul Reaper (can\'t heal what\'s gone)'],
    counters: ['Empty Can (nothing to crush)', 'Late game (fewer beans left)', 'Only 1 in deck (rare)']
  },
  {
    id: 'effect-card',
    name: 'Effect Card',
    emoji: '🎭',
    type: 'wildcard',
    description: 'CHAOS! Random visual effect for everyone.',
    effect: 'Triggers random screen effects (invert, flip, blur, shake) OR scrambles/hides opponent cards for several turns.',
    count: 2,
    color: 'rainbow',
    isWildcard: true,
    tips: 'Pure chaos! Inverts colors, flips screen, shakes, blurs - or messes with opponent\'s cards!',
    strategies: [
      'Psychological warfare - disorient opponents',
      'Fun chaos card for exciting games',
      'Can hide or scramble enemy cards temporarily',
      'Creates confusion during critical moments',
      'Use when game needs some spice'
    ],
    synergies: ['Mind games (confuse opponents)', 'Attack combos (distract then strike)', 'Multiplayer (affects everyone)'],
    counters: ['Focus (ignore visual effects)', 'Patience (effects are temporary)', 'No direct gameplay counter']
  }
];

export const HowToPlay = ({ onBack }: HowToPlayProps) => {
  const [activeTab, setActiveTab] = useState<TabType>('basics');
  const [selectedCard, setSelectedCard] = useState<CardData | null>(null);
  const [cardTypeFilter, setCardTypeFilter] = useState<string>('all');

  const tabs: { id: TabType; label: string; icon: ReactNode }[] = [
    { id: 'basics', label: 'How to Play', icon: <BookOpen size={18} /> },
    { id: 'cards', label: 'Card Guide', icon: <Layers size={18} /> },
    { id: 'strategies', label: 'Strategies', icon: <Brain size={18} /> },
    { id: 'advanced', label: 'Advanced', icon: <Settings size={18} /> },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #0a0a15 0%, #1a1a2e 30%, #16213e 60%, #0f3460 100%)',
      display: 'flex',
      flexDirection: 'column',
      color: 'white',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute',
        top: '10%',
        right: '5%',
        width: '300px',
        height: '300px',
        background: 'radial-gradient(circle, rgba(255, 107, 53, 0.08) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(50px)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        bottom: '20%',
        left: '5%',
        width: '250px',
        height: '250px',
        background: 'radial-gradient(circle, rgba(52, 152, 219, 0.08) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(50px)',
        pointerEvents: 'none',
      }} />
      <div style={{
        padding: '20px 24px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        background: 'rgba(0, 0, 0, 0.2)',
        backdropFilter: 'blur(10px)',
        position: 'relative',
        zIndex: 10,
      }}>
        <button
          onClick={onBack}
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            padding: '12px 20px',
            color: 'rgba(255,255,255,0.8)',
            fontSize: '14px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s',
          }}
        >
          <ArrowLeft size={16} /> Back to Menu
        </button>
        <h1 style={{
          fontSize: '28px',
          fontWeight: '700',
          background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          margin: 0,
        }}>
          Bean Blast Guide
        </h1>
      </div>

      <div style={{
        display: 'flex',
        gap: '10px',
        padding: '16px 24px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
        overflowX: 'auto',
        background: 'rgba(0, 0, 0, 0.1)',
        position: 'relative',
        zIndex: 10,
      }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); setSelectedCard(null); }}
            style={{
              background: activeTab === tab.id 
                ? 'linear-gradient(135deg, #ff6b35, #e55a2b)'
                : 'rgba(255, 255, 255, 0.03)',
              border: activeTab === tab.id 
                ? 'none'
                : '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '12px',
              padding: '14px 28px',
              color: activeTab === tab.id ? 'white' : 'rgba(255,255,255,0.6)',
              fontSize: '14px',
              fontWeight: activeTab === tab.id ? '600' : '500',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.3s',
              boxShadow: activeTab === tab.id ? '0 4px 20px rgba(255, 107, 53, 0.3)' : 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      <div style={{
        flex: 1,
        overflow: 'auto',
        padding: '24px',
      }}>
        {activeTab === 'basics' && <BasicsTab />}
        {activeTab === 'cards' && (
          selectedCard ? (
            <CardDetailPage card={selectedCard} onBack={() => setSelectedCard(null)} />
          ) : (
            <CardsTab 
              onSelectCard={setSelectedCard} 
              filter={cardTypeFilter}
              onFilterChange={setCardTypeFilter}
            />
          )
        )}
        {activeTab === 'strategies' && <StrategiesTab />}
        {activeTab === 'advanced' && <AdvancedTab />}
      </div>
    </div>
  );
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div style={{
    background: 'rgba(0, 0, 0, 0.25)',
    backdropFilter: 'blur(10px)',
    borderRadius: '20px',
    padding: '28px',
    marginBottom: '20px',
    border: '1px solid rgba(255, 255, 255, 0.06)',
  }}>
    <h2 style={{
      fontSize: '20px',
      fontWeight: '700',
      background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      marginBottom: '18px',
      marginTop: 0,
    }}>
      {title}
    </h2>
    {children}
  </div>
);

const BasicsTab = () => (
  <div style={{ maxWidth: '800px', margin: '0 auto' }}>
    <Section title="Objective">
      <p style={{ color: 'rgba(255,255,255,0.9)', lineHeight: 1.7, margin: 0 }}>
        Be the last player with beans remaining! When you run out of beans, you become a Ghost. 
        If you're hit again as a Ghost, you're eliminated. The last player standing wins!
      </p>
    </Section>

    <Section title="The Three Bean Locations">
      <div style={{ display: 'grid', gap: '16px' }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
          <div style={{ fontSize: '32px' }}>🍽️</div>
          <div>
            <h3 style={{ color: '#27ae60', margin: '0 0 8px 0' }}>Your Stash (Plate)</h3>
            <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0, lineHeight: 1.6 }}>
              Your life total! Start with 10 beans. When this hits 0, you become a Ghost. 
              Protect your beans at all costs!
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
          <div style={{ fontSize: '32px' }}>🍯</div>
          <div>
            <h3 style={{ color: '#f39c12', margin: '0 0 8px 0' }}>The Pot (Jackpot)</h3>
            <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0, lineHeight: 1.6 }}>
              Shared center pile. Beans lost from attacks go here. Use "The Big Spoon" 
              to claim all beans in the pot - a game-changing move!
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
          <div style={{ fontSize: '32px' }}>🥫</div>
          <div>
            <h3 style={{ color: '#3498db', margin: '0 0 8px 0' }}>The Can (Supply)</h3>
            <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0, lineHeight: 1.6 }}>
              The bank of beans for healing. Starts with 50 beans. Use healing cards 
              to take beans from The Can to your Stash.
            </p>
          </div>
        </div>
      </div>
    </Section>

    <Section title="Turn Structure">
      <div style={{ display: 'grid', gap: '12px' }}>
        <div style={{ 
          background: 'rgba(52, 152, 219, 0.2)', 
          padding: '16px', 
          borderRadius: '12px',
          borderLeft: '4px solid #3498db',
        }}>
          <h4 style={{ color: '#3498db', margin: '0 0 8px 0' }}>1. Draw Phase</h4>
          <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0 }}>
            Draw 1 card from the deck to add to your hand.
          </p>
        </div>
        <div style={{ 
          background: 'rgba(39, 174, 96, 0.2)', 
          padding: '16px', 
          borderRadius: '12px',
          borderLeft: '4px solid #27ae60',
        }}>
          <h4 style={{ color: '#27ae60', margin: '0 0 8px 0' }}>2. Action Phase</h4>
          <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0 }}>
            Spend up to 2 action points playing cards. Most cards cost 1 action. 
            You can end your turn early if you want.
          </p>
        </div>
        <div style={{ 
          background: 'rgba(155, 89, 182, 0.2)', 
          padding: '16px', 
          borderRadius: '12px',
          borderLeft: '4px solid #9b59b6',
        }}>
          <h4 style={{ color: '#9b59b6', margin: '0 0 8px 0' }}>3. End Turn</h4>
          <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0 }}>
            Pass play to the next player. Any unused actions are lost.
          </p>
        </div>
      </div>
    </Section>

    <Section title="Ghost Mode">
      <p style={{ color: 'rgba(255,255,255,0.9)', lineHeight: 1.7, marginTop: 0 }}>
        When your beans hit 0, you become a <span style={{ color: '#a78bfa', fontWeight: 'bold' }}>Ghost</span>! 
        But you're not out yet...
      </p>
      <ul style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.8, paddingLeft: '20px' }}>
        <li>Ghosts can only play steal cards or <strong>The Big Spoon</strong></li>
        <li>If you steal beans or claim the jackpot, you come back to life!</li>
        <li>If you're attacked while a Ghost, you're <strong>Double Dead</strong> - eliminated from the game</li>
        <li>Ghost Mode can be disabled in Custom Rules</li>
      </ul>
    </Section>

    <Section title="Defense">
      <p style={{ color: 'rgba(255,255,255,0.9)', lineHeight: 1.7, margin: 0 }}>
        When attacked, you can play a <strong style={{ color: '#3498db' }}>Tin Can</strong> card to block the damage completely! 
        You'll be prompted to defend when an attack is incoming. Choose wisely - 
        sometimes it's better to save your defense for a bigger threat.
      </p>
    </Section>
  </div>
);

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'attack': return <Swords size={16} />;
    case 'steal': return <Zap size={16} />;
    case 'healing': return <Heart size={16} />;
    case 'defense': return <Shield size={16} />;
    case 'special': return <Sparkles size={16} />;
    case 'wildcard': return <Sparkles size={16} />;
    default: return null;
  }
};

const getTypeColor = (type: string) => {
  switch (type) {
    case 'attack': return '#e74c3c';
    case 'steal': return '#f39c12';
    case 'healing': return '#27ae60';
    case 'defense': return '#3498db';
    case 'special': return '#9b59b6';
    case 'wildcard': return '#ff6b6b';
    default: return '#666';
  }
};

interface CardsTabProps {
  onSelectCard: (card: CardData) => void;
  filter: string;
  onFilterChange: (filter: string) => void;
}

const CardsTab = ({ onSelectCard, filter, onFilterChange }: CardsTabProps) => {
  const cardTypes = [
    { id: 'all', label: 'All Cards', icon: <Layers size={14} /> },
    { id: 'attack', label: 'Attack', icon: <Swords size={14} /> },
    { id: 'steal', label: 'Steal', icon: <Zap size={14} /> },
    { id: 'healing', label: 'Healing', icon: <Heart size={14} /> },
    { id: 'defense', label: 'Defense', icon: <Shield size={14} /> },
    { id: 'special', label: 'Special', icon: <Sparkles size={14} /> },
    { id: 'wildcard', label: 'Wildcard', icon: <Sparkles size={14} /> },
  ];

  const filteredCards = filter === 'all' 
    ? CARD_DATABASE 
    : CARD_DATABASE.filter(c => c.type === filter);

  const totalCards = CARD_DATABASE.reduce((sum, c) => sum + c.count, 0);

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{
        background: 'rgba(0, 0, 0, 0.25)',
        backdropFilter: 'blur(10px)',
        borderRadius: '16px',
        padding: '20px',
        marginBottom: '24px',
        border: '1px solid rgba(255, 255, 255, 0.06)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <h2 style={{
            fontSize: '20px',
            fontWeight: '700',
            background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0,
          }}>
            Card Encyclopedia
          </h2>
          <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px' }}>
            {CARD_DATABASE.length} unique cards ({totalCards} total in deck)
          </span>
        </div>
        
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {cardTypes.map(type => (
            <button
              key={type.id}
              onClick={() => onFilterChange(type.id)}
              style={{
                background: filter === type.id 
                  ? `linear-gradient(135deg, ${getTypeColor(type.id)}, ${getTypeColor(type.id)}99)`
                  : 'rgba(255, 255, 255, 0.05)',
                border: filter === type.id ? 'none' : '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '20px',
                padding: '8px 16px',
                color: filter === type.id ? 'white' : 'rgba(255,255,255,0.7)',
                fontSize: '13px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s',
              }}
            >
              {type.icon} {type.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '16px',
      }}>
        {filteredCards.map(card => (
          <CardPreview key={card.id} card={card} onClick={() => onSelectCard(card)} />
        ))}
      </div>
    </div>
  );
};

const CardPreview = ({ card, onClick }: { card: CardData; onClick: () => void }) => (
  <div 
    onClick={onClick}
    style={{
      background: card.isWildcard 
        ? 'linear-gradient(135deg, rgba(255,107,107,0.15), rgba(254,202,87,0.15), rgba(72,219,251,0.15))'
        : 'rgba(0, 0, 0, 0.3)',
      backdropFilter: 'blur(10px)',
      borderRadius: '16px',
      padding: '20px',
      border: card.isWildcard 
        ? '2px solid rgba(255, 255, 255, 0.3)'
        : `1px solid ${card.color}33`,
      cursor: 'pointer',
      transition: 'all 0.3s',
      position: 'relative',
      overflow: 'hidden',
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-4px)';
      e.currentTarget.style.boxShadow = `0 10px 30px ${card.color}33`;
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = 'none';
    }}
  >
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
      <div style={{ 
        fontSize: '36px',
        background: card.isWildcard 
          ? 'linear-gradient(135deg, #ff6b6b, #feca57, #48dbfb)'
          : `${card.color}22`,
        padding: '12px',
        borderRadius: '14px',
        border: `2px solid ${card.isWildcard ? 'rgba(255,255,255,0.4)' : card.color}`,
      }}>
        {card.emoji}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <h3 style={{ 
            color: card.isWildcard ? '#fff' : card.color, 
            margin: 0,
            fontSize: '18px',
            fontWeight: '600',
          }}>
            {card.name}
          </h3>
          {card.ghostOk && (
            <Ghost size={14} style={{ color: '#a78bfa' }} />
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span style={{
            fontSize: '11px',
            background: `${getTypeColor(card.type)}33`,
            padding: '3px 10px',
            borderRadius: '12px',
            color: getTypeColor(card.type),
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            textTransform: 'capitalize',
          }}>
            {getTypeIcon(card.type)} {card.type}
          </span>
          <span style={{
            fontSize: '11px',
            background: 'rgba(255,255,255,0.1)',
            padding: '3px 10px',
            borderRadius: '12px',
            color: 'rgba(255,255,255,0.6)',
          }}>
            ×{card.count}
          </span>
          {card.isWildcard && (
            <span style={{
              fontSize: '10px',
              background: 'linear-gradient(90deg, #ff6b6b, #feca57, #48dbfb)',
              padding: '3px 8px',
              borderRadius: '10px',
              color: '#000',
              fontWeight: 'bold',
            }}>
              ULTRA RARE
            </span>
          )}
        </div>
        <p style={{ color: 'rgba(255,255,255,0.7)', margin: 0, fontSize: '13px', lineHeight: 1.5 }}>
          {card.description}
        </p>
      </div>
    </div>
    <div style={{
      marginTop: '12px',
      paddingTop: '12px',
      borderTop: '1px solid rgba(255,255,255,0.1)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    }}>
      <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>
        Click for strategies & details
      </span>
      <ArrowLeft size={14} style={{ color: 'rgba(255,255,255,0.4)', transform: 'rotate(180deg)' }} />
    </div>
  </div>
);

const CardDetailPage = ({ card, onBack }: { card: CardData; onBack: () => void }) => (
  <div style={{ maxWidth: '800px', margin: '0 auto' }}>
    <button
      onClick={onBack}
      style={{
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '12px',
        padding: '10px 20px',
        color: 'rgba(255,255,255,0.8)',
        fontSize: '14px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        marginBottom: '24px',
        transition: 'all 0.2s',
      }}
    >
      <ArrowLeft size={16} /> Back to Cards
    </button>

    <div style={{
      background: card.isWildcard 
        ? 'linear-gradient(135deg, rgba(255,107,107,0.2), rgba(254,202,87,0.2), rgba(72,219,251,0.2))'
        : 'rgba(0, 0, 0, 0.3)',
      backdropFilter: 'blur(10px)',
      borderRadius: '24px',
      padding: '32px',
      border: card.isWildcard 
        ? '2px solid rgba(255, 255, 255, 0.3)'
        : `2px solid ${card.color}44`,
      marginBottom: '24px',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '24px', marginBottom: '24px' }}>
        <div style={{ 
          fontSize: '64px',
          background: card.isWildcard 
            ? 'linear-gradient(135deg, #ff6b6b, #feca57, #48dbfb, #ff9ff3)'
            : `${card.color}22`,
          padding: '20px',
          borderRadius: '20px',
          border: `3px solid ${card.isWildcard ? 'rgba(255,255,255,0.5)' : card.color}`,
          animation: card.isWildcard ? 'pulse 2s ease-in-out infinite' : 'none',
        }}>
          {card.emoji}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <h1 style={{ 
              color: card.isWildcard ? '#fff' : card.color, 
              margin: 0,
              fontSize: '32px',
              fontWeight: '700',
            }}>
              {card.name}
            </h1>
            {card.ghostOk && (
              <span style={{
                background: 'rgba(167, 139, 250, 0.2)',
                border: '1px solid rgba(167, 139, 250, 0.4)',
                padding: '6px 12px',
                borderRadius: '20px',
                color: '#a78bfa',
                fontSize: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}>
                <Ghost size={14} /> Ghost Playable
              </span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <span style={{
              fontSize: '14px',
              background: `${getTypeColor(card.type)}33`,
              padding: '6px 16px',
              borderRadius: '20px',
              color: getTypeColor(card.type),
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              textTransform: 'capitalize',
              fontWeight: '500',
            }}>
              {getTypeIcon(card.type)} {card.type}
            </span>
            <span style={{
              fontSize: '14px',
              background: 'rgba(255,255,255,0.1)',
              padding: '6px 16px',
              borderRadius: '20px',
              color: 'rgba(255,255,255,0.7)',
            }}>
              ×{card.count} in deck
            </span>
            {card.isWildcard && (
              <span style={{
                fontSize: '12px',
                background: 'linear-gradient(90deg, #ff6b6b, #feca57, #48dbfb, #ff9ff3)',
                padding: '6px 14px',
                borderRadius: '20px',
                color: '#000',
                fontWeight: 'bold',
              }}>
                ULTRA RARE
              </span>
            )}
          </div>
          <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0, fontSize: '18px', lineHeight: 1.6 }}>
            {card.description}
          </p>
        </div>
      </div>

      <div style={{
        background: 'rgba(0, 0, 0, 0.2)',
        borderRadius: '16px',
        padding: '20px',
        marginBottom: '0',
      }}>
        <h3 style={{ color: 'rgba(255,255,255,0.9)', margin: '0 0 8px 0', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px' }}>
          Effect Details
        </h3>
        <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0, fontSize: '15px', lineHeight: 1.6 }}>
          {card.effect}
        </p>
      </div>
    </div>

    <div style={{
      background: 'rgba(0, 0, 0, 0.25)',
      backdropFilter: 'blur(10px)',
      borderRadius: '20px',
      padding: '28px',
      marginBottom: '20px',
      border: '1px solid rgba(255, 255, 255, 0.06)',
    }}>
      <h2 style={{
        fontSize: '20px',
        fontWeight: '700',
        color: '#f39c12',
        marginBottom: '16px',
        marginTop: 0,
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
      }}>
        <Brain size={20} /> Strategies
      </h2>
      <ul style={{ margin: 0, paddingLeft: '20px' }}>
        {card.strategies.map((strategy, i) => (
          <li key={i} style={{ color: 'rgba(255,255,255,0.85)', lineHeight: 1.8, marginBottom: '8px', fontSize: '15px' }}>
            {strategy}
          </li>
        ))}
      </ul>
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <div style={{
        background: 'rgba(39, 174, 96, 0.1)',
        backdropFilter: 'blur(10px)',
        borderRadius: '20px',
        padding: '24px',
        border: '1px solid rgba(39, 174, 96, 0.2)',
      }}>
        <h3 style={{
          fontSize: '16px',
          fontWeight: '600',
          color: '#27ae60',
          marginBottom: '14px',
          marginTop: 0,
        }}>
          Synergies
        </h3>
        <ul style={{ margin: 0, paddingLeft: '18px' }}>
          {card.synergies.map((synergy, i) => (
            <li key={i} style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.7, marginBottom: '6px', fontSize: '14px' }}>
              {synergy}
            </li>
          ))}
        </ul>
      </div>

      <div style={{
        background: 'rgba(231, 76, 60, 0.1)',
        backdropFilter: 'blur(10px)',
        borderRadius: '20px',
        padding: '24px',
        border: '1px solid rgba(231, 76, 60, 0.2)',
      }}>
        <h3 style={{
          fontSize: '16px',
          fontWeight: '600',
          color: '#e74c3c',
          marginBottom: '14px',
          marginTop: 0,
        }}>
          Counters
        </h3>
        <ul style={{ margin: 0, paddingLeft: '18px' }}>
          {card.counters.map((counter, i) => (
            <li key={i} style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.7, marginBottom: '6px', fontSize: '14px' }}>
              {counter}
            </li>
          ))}
        </ul>
      </div>
    </div>

    <div style={{
      background: 'linear-gradient(135deg, rgba(255, 107, 53, 0.15), rgba(247, 147, 30, 0.15))',
      backdropFilter: 'blur(10px)',
      borderRadius: '20px',
      padding: '24px',
      marginTop: '20px',
      border: '1px solid rgba(255, 107, 53, 0.2)',
    }}>
      <h3 style={{
        fontSize: '16px',
        fontWeight: '600',
        color: '#ff6b35',
        marginBottom: '10px',
        marginTop: 0,
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}>
        <Sparkles size={16} /> Pro Tip
      </h3>
      <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0, fontSize: '15px', lineHeight: 1.6 }}>
        {card.tips}
      </p>
    </div>
  </div>
);

const StrategiesTab = () => (
  <div style={{ maxWidth: '800px', margin: '0 auto' }}>
    <Section title="Early Game Strategy">
      <ul style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 2, paddingLeft: '20px', margin: 0 }}>
        <li><strong>Build your hand:</strong> Focus on drawing cards with Magic Stalk early</li>
        <li><strong>Save defense cards:</strong> Don't waste Tin Cans on small Flick attacks</li>
        <li><strong>Scout opponents:</strong> Watch who has lots of cards - they might have defense</li>
        <li><strong>Don't overcommit:</strong> Keep some beans as buffer, don't go too aggressive</li>
      </ul>
    </Section>

    <Section title="Mid Game Strategy">
      <ul style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 2, paddingLeft: '20px', margin: 0 }}>
        <li><strong>Target weakened players:</strong> Players with 3-5 beans are vulnerable</li>
        <li><strong>Build the pot:</strong> Use Kick The Can before claiming with Big Spoon</li>
        <li><strong>Coffee Bean combos:</strong> +2 actions allows devastating multi-card turns</li>
        <li><strong>Musical Fruit timing:</strong> Use when opponent just drew good cards</li>
      </ul>
    </Section>

    <Section title="Late Game Strategy">
      <ul style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 2, paddingLeft: '20px', margin: 0 }}>
        <li><strong>Go for the kill:</strong> Focus fire on one player to eliminate them</li>
        <li><strong>Jackpot timing:</strong> A well-timed Big Spoon can swing the entire game</li>
        <li><strong>Market Crash:</strong> Great equalizer when you're behind in beans</li>
        <li><strong>Ghost management:</strong> Don't let Ghosts get Big Spoon or Burrito!</li>
      </ul>
    </Section>

    <Section title="Ghost Mode Tips">
      <ul style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 2, paddingLeft: '20px', margin: 0 }}>
        <li><strong>Stay calm:</strong> You have multiple chances to revive with steal cards</li>
        <li><strong>Time the jackpot:</strong> Wait for the pot to grow before using Big Spoon</li>
        <li><strong>Burrito for safety:</strong> Stealing 1 bean is better than risking death</li>
        <li><strong>Watch for attacks:</strong> Any hit as Ghost means Double Dead!</li>
      </ul>
    </Section>

    <Section title="Advanced Tactics">
      <div style={{ display: 'grid', gap: '16px' }}>
        <div style={{ 
          background: 'rgba(231, 76, 60, 0.15)', 
          padding: '16px', 
          borderRadius: '12px',
          borderLeft: '4px solid #e74c3c',
        }}>
          <h4 style={{ color: '#e74c3c', margin: '0 0 8px 0' }}>The Pot Play</h4>
          <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0 }}>
            Kick The Can → Big Spoon combo. Add 3 beans to pot, then claim everything. 
            Even better after a Market Crash!
          </p>
        </div>
        <div style={{ 
          background: 'rgba(52, 152, 219, 0.15)', 
          padding: '16px', 
          borderRadius: '12px',
          borderLeft: '4px solid #3498db',
        }}>
          <h4 style={{ color: '#3498db', margin: '0 0 8px 0' }}>Defense Baiting</h4>
          <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0 }}>
            Play Flick to bait out their Tin Can, then follow up with Roast next turn 
            when they're defenseless.
          </p>
        </div>
        <div style={{ 
          background: 'rgba(155, 89, 182, 0.15)', 
          padding: '16px', 
          borderRadius: '12px',
          borderLeft: '4px solid #9b59b6',
        }}>
          <h4 style={{ color: '#9b59b6', margin: '0 0 8px 0' }}>Coffee Rush</h4>
          <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0 }}>
            Coffee Bean gives +2 actions. Play attack → attack → attack for 
            devastating multi-hit combos that overwhelm defense.
          </p>
        </div>
      </div>
    </Section>
  </div>
);

const AdvancedTab = () => (
  <div style={{ maxWidth: '800px', margin: '0 auto' }}>
    <Section title="Game Modes">
      <div style={{ display: 'grid', gap: '16px' }}>
        <div style={{ 
          background: 'rgba(255, 255, 255, 0.05)', 
          padding: '20px', 
          borderRadius: '14px',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}>
          <h4 style={{ color: '#27ae60', margin: '0 0 8px 0' }}>Normal Mode</h4>
          <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0 }}>
            Standard rules with all cards and Ghost Mode enabled. The classic Bean Blast experience.
          </p>
        </div>
        <div style={{ 
          background: 'rgba(255, 255, 255, 0.05)', 
          padding: '20px', 
          borderRadius: '14px',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}>
          <h4 style={{ color: '#e74c3c', margin: '0 0 8px 0' }}>Hardcore Mode</h4>
          <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0 }}>
            No healing cards! Once you lose beans, they're gone forever. 
            More aggressive, faster games.
          </p>
        </div>
        <div style={{ 
          background: 'rgba(255, 255, 255, 0.05)', 
          padding: '20px', 
          borderRadius: '14px',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}>
          <h4 style={{ color: '#3498db', margin: '0 0 8px 0' }}>Shields Out</h4>
          <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0 }}>
            No defense cards! Every attack lands. Pure offense - strike fast, strike hard.
          </p>
        </div>
        <div style={{ 
          background: 'rgba(255, 255, 255, 0.05)', 
          padding: '20px', 
          borderRadius: '14px',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}>
          <h4 style={{ color: '#f39c12', margin: '0 0 8px 0' }}>Custom Mode</h4>
          <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0 }}>
            Full control! Adjust starting beans, card counts, Ghost Mode, Sudden Death, and more.
          </p>
        </div>
      </div>
    </Section>

    <Section title="Sudden Death Mode">
      <p style={{ color: 'rgba(255,255,255,0.9)', lineHeight: 1.7, marginTop: 0 }}>
        When enabled, Sudden Death triggers after a set number of turns. In Sudden Death:
      </p>
      <ul style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.8, paddingLeft: '20px' }}>
        <li>Cards are replaced with numbered cards (1-10)</li>
        <li>Players simultaneously choose a number</li>
        <li>The highest number deals damage equal to the difference</li>
        <li>Quick resolution when games go too long!</li>
      </ul>
    </Section>

    <Section title="Online Multiplayer">
      <ul style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.8, paddingLeft: '20px', margin: 0 }}>
        <li><strong>Create a game:</strong> Get a 6-digit code to share with friends</li>
        <li><strong>Join a game:</strong> Enter the code to join someone's lobby</li>
        <li><strong>Real-time sync:</strong> All actions sync instantly via WebSockets</li>
        <li><strong>Chat:</strong> Talk to other players during the game</li>
        <li><strong>ELO Rating:</strong> Climb the ranks from Bronze to Legend!</li>
      </ul>
    </Section>

    <Section title="CPU Opponents">
      <p style={{ color: 'rgba(255,255,255,0.9)', lineHeight: 1.7, marginTop: 0 }}>
        Play offline against AI opponents! CPUs use intelligent decision-making:
      </p>
      <ul style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.8, paddingLeft: '20px' }}>
        <li>Prioritize finishing off low-health players</li>
        <li>Save defense cards for major attacks</li>
        <li>Use healing when low on beans</li>
        <li>Claim jackpot when pot is valuable</li>
        <li>AI-generated chat messages for personality!</li>
      </ul>
    </Section>

    <Section title="The Forge">
      <p style={{ color: 'rgba(255,255,255,0.9)', lineHeight: 1.7, marginTop: 0 }}>
        Upgrade your cards permanently in The Forge! Upgraded cards have enhanced effects:
      </p>
      <ul style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.8, paddingLeft: '20px' }}>
        <li><strong>Flick+:</strong> Deals 2 damage instead of 1</li>
        <li><strong>Mega Flick:</strong> Deals 3 damage!</li>
        <li><strong>Burning Roast:</strong> Deals 3 damage</li>
        <li><strong>Premium Can:</strong> Takes 4 beans from The Can</li>
        <li>And many more upgrades to discover!</li>
      </ul>
    </Section>

    <Section title="ELO Rating System">
      <p style={{ color: 'rgba(255,255,255,0.9)', lineHeight: 1.7, marginTop: 0, marginBottom: '16px' }}>
        Your skill is measured by ELO rating. Win games to climb the ranks!
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
        {[
          { name: 'Bronze', range: '0-999', color: '#cd7f32' },
          { name: 'Silver', range: '1000-1199', color: '#c0c0c0' },
          { name: 'Gold', range: '1200-1399', color: '#ffd700' },
          { name: 'Platinum', range: '1400-1599', color: '#e5e4e2' },
          { name: 'Diamond', range: '1600-1799', color: '#b9f2ff' },
          { name: 'Master', range: '1800-1999', color: '#ff6b6b' },
          { name: 'Grandmaster', range: '2000-2199', color: '#a78bfa' },
          { name: 'Legend', range: '2200+', color: '#ffd700' },
        ].map(tier => (
          <div key={tier.name} style={{
            background: 'rgba(255, 255, 255, 0.05)',
            padding: '12px',
            borderRadius: '10px',
            textAlign: 'center',
            border: `1px solid ${tier.color}44`,
          }}>
            <div style={{ color: tier.color, fontWeight: '600', marginBottom: '4px' }}>{tier.name}</div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>{tier.range}</div>
          </div>
        ))}
      </div>
    </Section>
  </div>
);
