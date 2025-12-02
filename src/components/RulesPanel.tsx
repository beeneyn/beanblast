import { RulesConfig, DEFAULT_RULES } from '../types/game';

interface RulesPanelProps {
  rules: RulesConfig;
  onChange: (rules: RulesConfig) => void;
  onClose: () => void;
}

export const RulesPanel = ({ rules, onChange, onClose }: RulesPanelProps) => {
  const updateRule = <K extends keyof RulesConfig>(key: K, value: RulesConfig[K]) => {
    onChange({ ...rules, [key]: value });
  };

  const updateCardCount = (cardName: string, count: number) => {
    onChange({
      ...rules,
      cardCounts: { ...rules.cardCounts, [cardName]: Math.max(0, Math.min(10, count)) },
    });
  };

  const resetToDefaults = () => {
    onChange({ ...DEFAULT_RULES });
  };

  const cardGroups = {
    'Attack': ['Flick!', 'Roast', 'Musical Fruit'],
    'Steal': ['Bean Burrito'],
    'Healing': ['Fresh Can', 'Magic Stalk', 'Coffee Bean'],
    'Defense': ['Tin Can'],
    'Special': ['Kick The Can', 'Market Crash', 'The Big Spoon'],
  };

  const cardEmojis: Record<string, string> = {
    'Flick!': '👆',
    'Roast': '🔥',
    'Musical Fruit': '🎵',
    'Bean Burrito': '🌯',
    'Fresh Can': '🥫',
    'Magic Stalk': '🌱',
    'Coffee Bean': '☕',
    'Tin Can': '🛡️',
    'Kick The Can': '🦵',
    'Market Crash': '📉',
    'The Big Spoon': '🥄',
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.9)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px',
    }}>
      <div style={{
        background: 'linear-gradient(180deg, #3d2817, #2c1810)',
        borderRadius: '20px',
        padding: '24px',
        border: '4px solid #8b5a2b',
        maxWidth: '600px',
        width: '100%',
        maxHeight: '80vh',
        overflowY: 'auto',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
        }}>
          <h2 style={{ color: '#f5deb3', margin: 0, fontSize: '24px' }}>
            Customize Rules
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: '#f5deb3',
              fontSize: '24px',
              cursor: 'pointer',
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{
            background: 'rgba(0, 0, 0, 0.3)',
            borderRadius: '12px',
            padding: '16px',
          }}>
            <h3 style={{ color: '#f1c40f', margin: '0 0 12px 0', fontSize: '16px' }}>
              Basic Settings
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ color: '#f5deb3', fontSize: '13px', display: 'block', marginBottom: '4px' }}>
                  Starting Beans
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={rules.startingBeans}
                  onChange={(e) => updateRule('startingBeans', Math.max(1, Math.min(50, parseInt(e.target.value) || 1)))}
                  style={inputStyle}
                />
              </div>
              
              <div>
                <label style={{ color: '#f5deb3', fontSize: '13px', display: 'block', marginBottom: '4px' }}>
                  Starting Hand Size
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={rules.startingHandSize}
                  onChange={(e) => updateRule('startingHandSize', Math.max(1, Math.min(10, parseInt(e.target.value) || 1)))}
                  style={inputStyle}
                />
              </div>
              
              <div>
                <label style={{ color: '#f5deb3', fontSize: '13px', display: 'block', marginBottom: '4px' }}>
                  Actions Per Turn
                </label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={rules.actionsPerTurn}
                  onChange={(e) => updateRule('actionsPerTurn', Math.max(1, Math.min(5, parseInt(e.target.value) || 1)))}
                  style={inputStyle}
                />
              </div>
              
              <div>
                <label style={{ color: '#f5deb3', fontSize: '13px', display: 'block', marginBottom: '4px' }}>
                  The Can (Bank) Beans
                </label>
                <input
                  type="number"
                  min="0"
                  max="200"
                  value={rules.canStartingBeans}
                  onChange={(e) => updateRule('canStartingBeans', Math.max(0, Math.min(200, parseInt(e.target.value) || 0)))}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={{ color: '#f5deb3', fontSize: '13px', display: 'block', marginBottom: '4px' }}>
                  Starting Pot (Jackpot)
                </label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={rules.potStartingBeans}
                  onChange={(e) => updateRule('potStartingBeans', Math.max(0, Math.min(50, parseInt(e.target.value) || 0)))}
                  style={inputStyle}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="checkbox"
                  id="ghostMode"
                  checked={rules.enableGhostMode}
                  onChange={(e) => updateRule('enableGhostMode', e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor="ghostMode" style={{ color: '#f5deb3', fontSize: '13px', cursor: 'pointer' }}>
                  Enable Ghost Mode
                </label>
              </div>
            </div>
          </div>

          <div style={{
            background: 'rgba(0, 0, 0, 0.3)',
            borderRadius: '12px',
            padding: '16px',
          }}>
            <h3 style={{ color: '#f1c40f', margin: '0 0 12px 0', fontSize: '16px' }}>
              Card Counts
            </h3>
            
            {Object.entries(cardGroups).map(([groupName, cards]) => (
              <div key={groupName} style={{ marginBottom: '12px' }}>
                <div style={{ 
                  color: '#d4a574', 
                  fontSize: '12px', 
                  marginBottom: '6px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                }}>
                  {groupName}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {cards.map(cardName => (
                    <div key={cardName} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      background: 'rgba(255, 255, 255, 0.1)',
                      borderRadius: '8px',
                      padding: '6px 10px',
                    }}>
                      <span style={{ fontSize: '16px' }}>{cardEmojis[cardName]}</span>
                      <span style={{ color: '#f5deb3', fontSize: '12px' }}>{cardName}</span>
                      <input
                        type="number"
                        min="0"
                        max="10"
                        value={rules.cardCounts[cardName] ?? DEFAULT_RULES.cardCounts[cardName]}
                        onChange={(e) => updateCardCount(cardName, parseInt(e.target.value) || 0)}
                        style={{
                          ...inputStyle,
                          width: '50px',
                          padding: '4px 6px',
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: '20px',
          gap: '12px',
        }}>
          <button
            onClick={resetToDefaults}
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '8px',
              padding: '10px 20px',
              color: '#f5deb3',
              fontSize: '14px',
              cursor: 'pointer',
            }}
          >
            Reset to Defaults
          </button>
          <button
            onClick={onClose}
            style={{
              background: 'linear-gradient(145deg, #27ae60, #1e8449)',
              border: '3px solid #2ecc71',
              borderRadius: '8px',
              padding: '10px 24px',
              color: 'white',
              fontSize: '14px',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            Save & Close
          </button>
        </div>

        <div style={{
          marginTop: '16px',
          padding: '12px',
          background: 'rgba(241, 196, 15, 0.1)',
          borderRadius: '8px',
          border: '1px solid rgba(241, 196, 15, 0.3)',
        }}>
          <div style={{ color: '#f1c40f', fontSize: '12px', textAlign: 'center' }}>
            {rules.startingBeans} beans | {rules.startingHandSize} cards | {rules.actionsPerTurn} actions | 
            {rules.enableGhostMode ? ' Ghosts ON' : ' Ghosts OFF'} | 
            {' '}{Object.values(rules.cardCounts).reduce((a, b) => a + b, 0)} cards in deck
          </div>
        </div>
      </div>
    </div>
  );
};

const inputStyle: React.CSSProperties = {
  background: 'rgba(0, 0, 0, 0.4)',
  border: '2px solid rgba(255, 255, 255, 0.2)',
  borderRadius: '6px',
  padding: '8px 12px',
  color: '#f5deb3',
  fontSize: '14px',
  width: '100%',
  outline: 'none',
};
