import { useState, ReactNode } from 'react';
import { BookOpen, Layers, Brain, Settings, ArrowLeft } from 'lucide-react';

interface HowToPlayProps {
  onBack: () => void;
}

type TabType = 'basics' | 'cards' | 'strategies' | 'advanced';

export const HowToPlay = ({ onBack }: HowToPlayProps) => {
  const [activeTab, setActiveTab] = useState<TabType>('basics');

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
          🫘 Bean Blast Guide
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
            onClick={() => setActiveTab(tab.id)}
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
        {activeTab === 'cards' && <CardsTab />}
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
    <Section title="🎯 Objective">
      <p style={{ color: 'rgba(255,255,255,0.9)', lineHeight: 1.7, margin: 0 }}>
        Be the last player with beans remaining! When you run out of beans, you become a Ghost. 
        If you're hit again as a Ghost, you're eliminated. The last player standing wins!
      </p>
    </Section>

    <Section title="🫘 The Three Bean Locations">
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

    <Section title="🔄 Turn Structure">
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

    <Section title="👻 Ghost Mode">
      <p style={{ color: 'rgba(255,255,255,0.9)', lineHeight: 1.7, marginTop: 0 }}>
        When your beans hit 0, you become a <span style={{ color: '#a78bfa', fontWeight: 'bold' }}>Ghost</span>! 
        But you're not out yet...
      </p>
      <ul style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.8, paddingLeft: '20px' }}>
        <li>Ghosts can only play <strong>Bean Burrito</strong> (steal beans) or <strong>The Big Spoon</strong> (claim jackpot)</li>
        <li>If you steal beans or claim the jackpot, you come back to life!</li>
        <li>If you're attacked while a Ghost, you're <strong>Double Dead</strong> - eliminated from the game</li>
        <li>Ghost Mode can be disabled in Custom Rules</li>
      </ul>
    </Section>

    <Section title="🛡️ Defense">
      <p style={{ color: 'rgba(255,255,255,0.9)', lineHeight: 1.7, margin: 0 }}>
        When attacked, you can play a <strong style={{ color: '#3498db' }}>Tin Can</strong> card to block the damage completely! 
        You'll be prompted to defend when an attack is incoming. Choose wisely - 
        sometimes it's better to save your defense for a bigger threat.
      </p>
    </Section>
  </div>
);

const CardsTab = () => (
  <div style={{ maxWidth: '900px', margin: '0 auto' }}>
    <Section title="⚔️ Attack Cards">
      <div style={{ display: 'grid', gap: '12px' }}>
        <CardInfo 
          emoji="👆" 
          name="Flick!" 
          description="Deal 1 damage to an opponent"
          color="#e74c3c"
          tip="Quick chip damage. Great for finishing off low-health players or Ghosts."
          count={6}
        />
        <CardInfo 
          emoji="🔥" 
          name="Roast" 
          description="Deal 2 damage to an opponent"
          color="#c0392b"
          tip="High damage attack. Save for important moments or when they're out of shields."
          count={5}
        />
        <CardInfo 
          emoji="🎵" 
          name="Musical Fruit" 
          description="Force opponent to discard 1 random card"
          color="#9b59b6"
          tip="Disrupts their hand. Great against players hoarding defense cards."
          count={3}
        />
        <CardInfo 
          emoji="💣" 
          name="Bean Bomb" 
          description="Deal 1 damage to ALL other players"
          color="#e74c3c"
          tip="Mass damage! Great when multiple opponents are low. Can eliminate multiple Ghosts at once!"
          count={2}
        />
      </div>
    </Section>

    <Section title="🌯 Steal Cards">
      <div style={{ display: 'grid', gap: '12px' }}>
        <CardInfo 
          emoji="🌯" 
          name="Bean Burrito" 
          description="Steal 1 Bean directly from an opponent"
          color="#f39c12"
          tip="Takes beans without adding to pot. Ghosts can play this to revive!"
          count={4}
          ghostOk
        />
      </div>
    </Section>

    <Section title="💚 Healing Cards">
      <div style={{ display: 'grid', gap: '12px' }}>
        <CardInfo 
          emoji="🥫" 
          name="Fresh Can" 
          description="Take 2 Beans from The Can"
          color="#27ae60"
          tip="Reliable healing. Use when low but not desperate."
          count={5}
        />
        <CardInfo 
          emoji="🌱" 
          name="Magic Stalk" 
          description="Draw 3 cards instantly"
          color="#2ecc71"
          tip="Card advantage! Great for finding the perfect card or restocking."
          count={3}
        />
        <CardInfo 
          emoji="☕" 
          name="Coffee Bean" 
          description="Gain +2 Actions this turn"
          color="#8b4513"
          tip="Explosive turns! Combo with attacks or play multiple cards."
          count={3}
        />
        <CardInfo 
          emoji="🍀" 
          name="Lucky Bean" 
          description="Draw 2 cards"
          color="#2ecc71"
          tip="Solid card draw. Use when you need more options!"
          count={3}
        />
      </div>
    </Section>

    <Section title="🛡️ Defense Cards">
      <div style={{ display: 'grid', gap: '12px' }}>
        <CardInfo 
          emoji="🛡️" 
          name="Tin Can" 
          description="Negate an incoming attack"
          color="#3498db"
          tip="Your lifeline! Save for big attacks like Roast or when you're low on beans."
          count={6}
        />
      </div>
    </Section>

    <Section title="✨ Special Cards">
      <div style={{ display: 'grid', gap: '12px' }}>
        <CardInfo 
          emoji="🦵" 
          name="Kick The Can" 
          description="Add 3 Beans from The Can to The Pot"
          color="#e67e22"
          tip="Grows the jackpot! Use before playing Big Spoon for max value."
          count={3}
        />
        <CardInfo 
          emoji="📉" 
          name="Market Crash" 
          description="Every player loses half their beans to The Pot"
          color="#8e44ad"
          tip="Devastating equalizer. Best when you're behind or pot is already big."
          count={2}
        />
        <CardInfo 
          emoji="🥄" 
          name="The Big Spoon" 
          description="Take ALL beans from The Pot"
          color="#f1c40f"
          tip="Game-changing! Time it when pot is full. Ghosts can play this to revive!"
          count={2}
          ghostOk
        />
        <CardInfo 
          emoji="🔄" 
          name="Bean Swap" 
          description="Swap your beans with an opponent"
          color="#9b59b6"
          tip="Trade places! Steal a rich player's beans or dump your low count on them!"
          count={2}
        />
        <CardInfo 
          emoji="⚖️" 
          name="Equally Balanced" 
          description="All beans redistributed equally to players, pot, and can"
          color="#9b59b6"
          tip="Great equalizer! Everyone gets the same amount. Can revive Ghosts!"
          count={2}
        />
      </div>
    </Section>

    <Section title="🌈 Wildcard Cards (Ultra Rare)">
      <div style={{ display: 'grid', gap: '12px' }}>
        <CardInfo 
          emoji="🌈" 
          name="Wild Bean" 
          description="Random chaos! Performs a random card effect"
          color="rainbow"
          tip="Unpredictable! Could deal damage, heal, draw cards, or claim jackpot."
          count={1}
          isWildcard
        />
        <CardInfo 
          emoji="💀" 
          name="Soul Reaper" 
          description="Instantly turn an opponent into a Ghost"
          color="rainbow"
          tip="Devastating! Instantly zeros their beans. Eliminates Ghosts outright!"
          count={1}
          isWildcard
        />
        <CardInfo 
          emoji="💪" 
          name="Can Crusher" 
          description="Dump the Can! Take ALL beans from The Can"
          color="rainbow"
          tip="Massive heal potential! Best early game when Can is full. Can revive from Ghost!"
          count={1}
          isWildcard
        />
        <CardInfo 
          emoji="🎭" 
          name="Effect Card" 
          description="CHAOS CHAOS! Trigger a random screen effect on everyone"
          color="rainbow"
          tip="Pure chaos! Inverts colors, flips screen, shakes, blurs - surprises everyone!"
          count={1}
          isWildcard
        />
      </div>
    </Section>
  </div>
);

const CardInfo = ({ 
  emoji, 
  name, 
  description, 
  color, 
  tip, 
  count,
  ghostOk,
  isWildcard,
}: { 
  emoji: string; 
  name: string; 
  description: string; 
  color: string; 
  tip: string;
  count: number;
  ghostOk?: boolean;
  isWildcard?: boolean;
}) => (
  <div style={{
    background: isWildcard 
      ? 'linear-gradient(90deg, rgba(255,0,0,0.15), rgba(255,127,0,0.15), rgba(255,255,0,0.15), rgba(0,255,0,0.15), rgba(0,0,255,0.15), rgba(139,0,255,0.15))'
      : 'rgba(255, 255, 255, 0.05)',
    borderRadius: '12px',
    padding: '16px',
    display: 'flex',
    gap: '16px',
    alignItems: 'flex-start',
    border: isWildcard 
      ? '2px solid rgba(255, 255, 255, 0.3)'
      : `1px solid ${color}33`,
  }}>
    <div style={{ 
      fontSize: '28px',
      background: isWildcard ? 'linear-gradient(135deg, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #8b00ff)' : `${color}22`,
      padding: '8px',
      borderRadius: '10px',
      border: `2px solid ${isWildcard ? 'rgba(255,255,255,0.5)' : color}`,
    }}>
      {emoji}
    </div>
    <div style={{ flex: 1 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
        <h4 style={{ 
          color: isWildcard ? '#fff' : color, 
          margin: 0,
          fontSize: '16px',
        }}>
          {name}
        </h4>
        <span style={{
          fontSize: '11px',
          background: 'rgba(255,255,255,0.1)',
          padding: '2px 8px',
          borderRadius: '10px',
          color: 'rgba(255,255,255,0.6)',
        }}>
          ×{count} in deck
        </span>
        {ghostOk && (
          <span style={{
            fontSize: '11px',
            background: 'rgba(167, 139, 250, 0.3)',
            padding: '2px 8px',
            borderRadius: '10px',
            color: '#a78bfa',
          }}>
            👻 Ghost OK
          </span>
        )}
        {isWildcard && (
          <span style={{
            fontSize: '11px',
            background: 'linear-gradient(90deg, #ff6b6b, #feca57, #48dbfb, #ff9ff3)',
            padding: '2px 8px',
            borderRadius: '10px',
            color: '#000',
            fontWeight: 'bold',
          }}>
            ULTRA RARE
          </span>
        )}
      </div>
      <p style={{ color: 'rgba(255,255,255,0.8)', margin: '0 0 8px 0', fontSize: '14px' }}>
        {description}
      </p>
      <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: '12px', fontStyle: 'italic' }}>
        💡 {tip}
      </p>
    </div>
  </div>
);

const StrategiesTab = () => (
  <div style={{ maxWidth: '800px', margin: '0 auto' }}>
    <Section title="🎯 Early Game Strategy">
      <ul style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 2, paddingLeft: '20px', margin: 0 }}>
        <li><strong>Build your hand:</strong> Focus on drawing cards with Magic Stalk early</li>
        <li><strong>Save defense cards:</strong> Don't waste Tin Cans on small Flick attacks</li>
        <li><strong>Scout opponents:</strong> Watch who has lots of cards - they might have defense</li>
        <li><strong>Don't overcommit:</strong> Keep some beans as buffer, don't go too aggressive</li>
      </ul>
    </Section>

    <Section title="⚔️ Mid Game Strategy">
      <ul style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 2, paddingLeft: '20px', margin: 0 }}>
        <li><strong>Target weakened players:</strong> Players with 3-5 beans are vulnerable</li>
        <li><strong>Build the pot:</strong> Use Kick The Can before claiming with Big Spoon</li>
        <li><strong>Coffee Bean combos:</strong> +2 actions allows devastating multi-card turns</li>
        <li><strong>Musical Fruit timing:</strong> Use when opponent just drew good cards</li>
      </ul>
    </Section>

    <Section title="🏆 Late Game Strategy">
      <ul style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 2, paddingLeft: '20px', margin: 0 }}>
        <li><strong>Go for the kill:</strong> Focus fire on one player to eliminate them</li>
        <li><strong>Jackpot timing:</strong> A well-timed Big Spoon can swing the entire game</li>
        <li><strong>Market Crash:</strong> Great equalizer when you're behind in beans</li>
        <li><strong>Ghost management:</strong> Don't let Ghosts get Big Spoon or Burrito!</li>
      </ul>
    </Section>

    <Section title="👻 Ghost Mode Tips">
      <ul style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 2, paddingLeft: '20px', margin: 0 }}>
        <li><strong>Stay calm:</strong> You have 2 chances to revive (Burrito or Big Spoon)</li>
        <li><strong>Time the jackpot:</strong> Wait for the pot to grow before using Big Spoon</li>
        <li><strong>Burrito for safety:</strong> Stealing 1 bean is better than risking death</li>
        <li><strong>Watch for attacks:</strong> Any hit as Ghost means Double Dead!</li>
      </ul>
    </Section>

    <Section title="🧠 Advanced Tactics">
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
    <Section title="🎮 Game Modes">
      <div style={{ display: 'grid', gap: '12px' }}>
        <div style={{ 
          background: 'rgba(39, 174, 96, 0.15)', 
          padding: '16px', 
          borderRadius: '12px',
          border: '1px solid rgba(39, 174, 96, 0.3)',
        }}>
          <h4 style={{ color: '#27ae60', margin: '0 0 8px 0' }}>🎯 Normal Mode</h4>
          <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0 }}>
            Classic experience with all cards and Ghost Mode enabled. 
            Balanced gameplay for 2-5 players.
          </p>
        </div>
        <div style={{ 
          background: 'rgba(231, 76, 60, 0.15)', 
          padding: '16px', 
          borderRadius: '12px',
          border: '1px solid rgba(231, 76, 60, 0.3)',
        }}>
          <h4 style={{ color: '#e74c3c', margin: '0 0 8px 0' }}>💀 Hardcore Mode</h4>
          <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0 }}>
            No healing cards! Fresh Can, Magic Stalk, and Coffee Bean are removed. 
            Pure survival - every bean counts!
          </p>
        </div>
        <div style={{ 
          background: 'rgba(52, 152, 219, 0.15)', 
          padding: '16px', 
          borderRadius: '12px',
          border: '1px solid rgba(52, 152, 219, 0.3)',
        }}>
          <h4 style={{ color: '#3498db', margin: '0 0 8px 0' }}>⚔️ Shields Out Mode</h4>
          <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0 }}>
            No defense cards! Tin Cans are removed from the deck. 
            Pure aggression - you can't block anything!
          </p>
        </div>
        <div style={{ 
          background: 'rgba(155, 89, 182, 0.15)', 
          padding: '16px', 
          borderRadius: '12px',
          border: '1px solid rgba(155, 89, 182, 0.3)',
        }}>
          <h4 style={{ color: '#9b59b6', margin: '0 0 8px 0' }}>🔧 Custom Mode</h4>
          <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0 }}>
            Full control! Adjust starting beans, hand size, actions per turn, 
            Ghost Mode toggle, and individual card counts.
          </p>
        </div>
      </div>
    </Section>

    <Section title="📊 Deck Composition (Normal Mode)">
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '12px',
      }}>
        {[
          { type: 'Attack', count: 16, color: '#e74c3c' },
          { type: 'Steal', count: 4, color: '#f39c12' },
          { type: 'Healing', count: 14, color: '#27ae60' },
          { type: 'Defense', count: 6, color: '#3498db' },
          { type: 'Special', count: 11, color: '#9b59b6' },
          { type: 'Wildcard', count: 4, color: '#e91e63' },
        ].map(cat => (
          <div key={cat.type} style={{
            background: `${cat.color}22`,
            padding: '12px',
            borderRadius: '10px',
            textAlign: 'center',
            border: `1px solid ${cat.color}44`,
          }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: cat.color }}>
              {cat.count}
            </div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>
              {cat.type}
            </div>
          </div>
        ))}
      </div>
      <p style={{ 
        color: 'rgba(255,255,255,0.5)', 
        fontSize: '13px', 
        marginTop: '16px',
        marginBottom: 0,
        textAlign: 'center',
      }}>
        Total: 55 cards in standard deck
      </p>
    </Section>

    <Section title="🌐 Online Multiplayer">
      <ul style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 2, paddingLeft: '20px', margin: 0 }}>
        <li><strong>Create or Join:</strong> Host creates a game and shares the 6-digit code</li>
        <li><strong>2-5 Players:</strong> Wait for friends to join using your game code</li>
        <li><strong>Add CPU:</strong> Fill empty slots with computer opponents</li>
        <li><strong>Real-time:</strong> All actions sync instantly between players</li>
        <li><strong>Accounts:</strong> Sign up to track your stats and play online</li>
      </ul>
    </Section>

    <Section title="🤖 CPU Opponents">
      <p style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.7, margin: 0 }}>
        CPU players make random but valid moves. They will:
      </p>
      <ul style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 2, paddingLeft: '20px', marginBottom: 0 }}>
        <li>Draw cards during draw phase</li>
        <li>Play random valid cards during action phase</li>
        <li>Target random opponents for attacks</li>
        <li>Attempt to defend with Tin Can when attacked</li>
        <li>Follow Ghost Mode rules when applicable</li>
      </ul>
    </Section>

    <Section title="🔧 Technical Info">
      <div style={{ 
        background: 'rgba(0, 0, 0, 0.3)', 
        padding: '16px', 
        borderRadius: '10px',
        fontFamily: 'monospace',
        fontSize: '13px',
        color: 'rgba(255,255,255,0.7)',
        lineHeight: 1.8,
      }}>
        <div><span style={{ color: '#3498db' }}>Frontend:</span> React 18 + TypeScript + Vite</div>
        <div><span style={{ color: '#27ae60' }}>Backend:</span> Express.js + TypeScript</div>
        <div><span style={{ color: '#f39c12' }}>Database:</span> PostgreSQL + Drizzle ORM</div>
        <div><span style={{ color: '#9b59b6' }}>Real-time:</span> WebSocket for multiplayer sync</div>
        <div><span style={{ color: '#e74c3c' }}>Auth:</span> Custom email/password with sessions</div>
      </div>
    </Section>
  </div>
);
