import { useState } from 'react';
import { X, Sparkles, RefreshCw, Download, Copy, Check } from 'lucide-react';

interface CardRenderConfig {
  name: string;
  type: 'attack' | 'steal' | 'healing' | 'defense' | 'special' | 'wildcard';
  actionCost: number;
  description: string;
  emoji: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  isUpgraded: boolean;
  customColor?: string;
}

const TYPE_COLORS: Record<string, { bg: string; border: string; glow: string; accent: string }> = {
  attack: { bg: '#e74c3c', border: '#ff6b6b', glow: 'rgba(231, 76, 60, 0.5)', accent: '#c0392b' },
  steal: { bg: '#f39c12', border: '#ffd93d', glow: 'rgba(243, 156, 18, 0.5)', accent: '#d68910' },
  healing: { bg: '#27ae60', border: '#6bcf7f', glow: 'rgba(39, 174, 96, 0.5)', accent: '#1e8449' },
  defense: { bg: '#3498db', border: '#74b9ff', glow: 'rgba(52, 152, 219, 0.5)', accent: '#2980b9' },
  special: { bg: '#9b59b6', border: '#c39bd3', glow: 'rgba(155, 89, 182, 0.5)', accent: '#8e44ad' },
  wildcard: { bg: '#ff6b6b', border: '#fff', glow: 'rgba(255, 255, 255, 0.6)', accent: '#e74c3c' },
};

const TYPE_ICONS: Record<string, string> = {
  attack: '⚔️',
  steal: '🫳',
  healing: '💚',
  defense: '🛡️',
  special: '✨',
  wildcard: '🎲',
};

const RARITY_STYLES: Record<string, { border: string; glow: string; badge: string }> = {
  common: { border: 'rgba(255,255,255,0.2)', glow: 'none', badge: '#888' },
  uncommon: { border: '#4ade80', glow: '0 0 15px rgba(74, 222, 128, 0.3)', badge: '#4ade80' },
  rare: { border: '#60a5fa', glow: '0 0 20px rgba(96, 165, 250, 0.4)', badge: '#60a5fa' },
  epic: { border: '#a855f7', glow: '0 0 25px rgba(168, 85, 247, 0.5)', badge: '#a855f7' },
  legendary: { border: '#fbbf24', glow: '0 0 30px rgba(251, 191, 36, 0.6), 0 0 60px rgba(251, 191, 36, 0.3)', badge: '#fbbf24' },
};

const SAMPLE_EMOJIS = ['⚔️', '🔥', '💣', '🌯', '🥫', '🛡️', '✨', '🎲', '💀', '⚡', '🌟', '🎯', '💎', '🦹', '🔮', '🌙', '☀️', '🌊', '🏔️', '🌸'];

interface DevCardRendererProps {
  onClose: () => void;
}

function RenderedCard({ config, scale = 1 }: { config: CardRenderConfig; scale?: number }) {
  const colors = config.customColor 
    ? { bg: config.customColor, border: config.customColor, glow: `${config.customColor}80`, accent: config.customColor }
    : TYPE_COLORS[config.type] || TYPE_COLORS.attack;
  const rarityStyle = RARITY_STYLES[config.rarity] || RARITY_STYLES.common;
  const isWildcard = config.type === 'wildcard';
  
  return (
    <div style={{
      width: `${180 * scale}px`,
      height: `${260 * scale}px`,
      borderRadius: `${16 * scale}px`,
      padding: `${14 * scale}px`,
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      background: isWildcard
        ? 'linear-gradient(135deg, #ff6b6b, #ffd93d, #6bcf7f, #74b9ff, #c39bd3, #ff6b6b)'
        : `linear-gradient(135deg, ${colors.bg} 0%, ${colors.accent} 100%)`,
      backgroundSize: isWildcard ? '300% 300%' : undefined,
      animation: isWildcard ? 'rainbowShift 3s ease infinite' : undefined,
      border: `${4 * scale}px solid ${config.rarity !== 'common' ? rarityStyle.border : colors.border}`,
      boxShadow: `0 ${6 * scale}px ${20 * scale}px ${colors.glow}, ${rarityStyle.glow}, inset 0 ${2 * scale}px 0 rgba(255,255,255,0.2)`,
      transition: 'all 0.3s ease',
    }}>
      {config.isUpgraded && (
        <div style={{
          position: 'absolute',
          top: `${-8 * scale}px`,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
          padding: `${2 * scale}px ${10 * scale}px`,
          borderRadius: `${8 * scale}px`,
          fontSize: `${10 * scale}px`,
          fontWeight: 'bold',
          color: '#000',
          boxShadow: '0 2px 8px rgba(251, 191, 36, 0.5)',
        }}>
          UPGRADED+
        </div>
      )}
      
      {config.rarity !== 'common' && (
        <div style={{
          position: 'absolute',
          top: `${8 * scale}px`,
          left: `${10 * scale}px`,
          background: rarityStyle.badge,
          padding: `${2 * scale}px ${6 * scale}px`,
          borderRadius: `${4 * scale}px`,
          fontSize: `${8 * scale}px`,
          fontWeight: 'bold',
          color: '#000',
          textTransform: 'uppercase',
        }}>
          {config.rarity}
        </div>
      )}
      
      <div style={{
        position: 'absolute',
        top: `${8 * scale}px`,
        right: `${10 * scale}px`,
        background: 'rgba(0,0,0,0.5)',
        borderRadius: `${8 * scale}px`,
        padding: `${3 * scale}px ${8 * scale}px`,
        fontSize: `${12 * scale}px`,
        color: '#fff',
        fontWeight: 'bold',
      }}>
        {config.actionCost}⚡
      </div>
      
      <div style={{
        fontSize: `${42 * scale}px`,
        textAlign: 'center',
        marginTop: `${20 * scale}px`,
        marginBottom: `${8 * scale}px`,
        textShadow: '0 3px 6px rgba(0,0,0,0.3)',
        filter: config.isUpgraded ? 'drop-shadow(0 0 8px gold)' : undefined,
      }}>
        {config.emoji || TYPE_ICONS[config.type]}
      </div>
      
      <div style={{
        fontSize: `${14 * scale}px`,
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#fff',
        textShadow: '0 2px 4px rgba(0,0,0,0.5)',
        marginBottom: `${6 * scale}px`,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}>
        {config.name || 'Card Name'}
      </div>
      
      <div style={{
        fontSize: `${10 * scale}px`,
        color: 'rgba(255,255,255,0.9)',
        textAlign: 'center',
        padding: `${3 * scale}px ${6 * scale}px`,
        background: 'rgba(0,0,0,0.25)',
        borderRadius: `${6 * scale}px`,
        marginBottom: `${8 * scale}px`,
        textTransform: 'capitalize',
      }}>
        {config.type}
      </div>
      
      <div style={{
        flex: 1,
        background: 'rgba(0,0,0,0.3)',
        borderRadius: `${10 * scale}px`,
        padding: `${10 * scale}px`,
        overflow: 'hidden',
      }}>
        <div style={{
          fontSize: `${10 * scale}px`,
          color: 'rgba(255,255,255,0.95)',
          lineHeight: 1.4,
          textAlign: 'center',
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 5,
          WebkitBoxOrient: 'vertical',
        }}>
          {config.description || 'Card description goes here...'}
        </div>
      </div>
    </div>
  );
}

export default function DevCardRenderer({ onClose }: DevCardRendererProps) {
  const [config, setConfig] = useState<CardRenderConfig>({
    name: 'Custom Card',
    type: 'attack',
    actionCost: 1,
    description: 'Deal 2 damage to an opponent.',
    emoji: '⚔️',
    rarity: 'common',
    isUpgraded: false,
    customColor: '',
  });
  
  const [previewScale, setPreviewScale] = useState(1.5);
  const [copied, setCopied] = useState(false);
  const [showGrid, setShowGrid] = useState(false);

  const randomizeCard = () => {
    const types: CardRenderConfig['type'][] = ['attack', 'steal', 'healing', 'defense', 'special', 'wildcard'];
    const rarities: CardRenderConfig['rarity'][] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
    const names = ['Bean Blaster', 'Shadow Strike', 'Healing Wave', 'Iron Guard', 'Mystic Surge', 'Wild Fortune', 'Fire Storm', 'Ice Shield', 'Thunder Bolt', 'Nature\'s Gift'];
    const descriptions = [
      'Deal 3 damage to an opponent.',
      'Steal 2 beans from a random enemy.',
      'Heal 4 beans from the can.',
      'Block the next 2 attacks.',
      'Draw 3 cards and gain 1 action.',
      'Random effect - could be anything!',
      'Deal 1 damage to ALL enemies.',
      'Skip an opponent\'s turn.',
      'Swap beans with an opponent.',
      'Take all beans from the pot.',
    ];
    
    setConfig({
      name: names[Math.floor(Math.random() * names.length)],
      type: types[Math.floor(Math.random() * types.length)],
      actionCost: Math.floor(Math.random() * 3) + 1,
      description: descriptions[Math.floor(Math.random() * descriptions.length)],
      emoji: SAMPLE_EMOJIS[Math.floor(Math.random() * SAMPLE_EMOJIS.length)],
      rarity: rarities[Math.floor(Math.random() * rarities.length)],
      isUpgraded: Math.random() > 0.7,
      customColor: '',
    });
  };

  const copyConfigJSON = () => {
    navigator.clipboard.writeText(JSON.stringify(config, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const allCardTypes: CardRenderConfig['type'][] = ['attack', 'steal', 'healing', 'defense', 'special', 'wildcard'];
  const allRarities: CardRenderConfig['rarity'][] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.9)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 1000,
      overflow: 'auto',
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px 30px',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        background: 'rgba(139, 92, 246, 0.1)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Sparkles size={28} color="#8b5cf6" />
          <div>
            <h2 style={{ color: 'white', margin: 0, fontSize: '24px' }}>Dev Card Renderer</h2>
            <p style={{ color: 'rgba(255,255,255,0.5)', margin: '4px 0 0', fontSize: '12px' }}>
              Development tool for testing card visuals
            </p>
          </div>
          <span style={{
            background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
            color: 'white',
            padding: '4px 10px',
            borderRadius: '6px',
            fontSize: '10px',
            fontWeight: 'bold',
            marginLeft: '8px',
          }}>
            DEV ONLY
          </span>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'rgba(255,255,255,0.1)',
            border: 'none',
            color: 'white',
            padding: '10px',
            borderRadius: '10px',
            cursor: 'pointer',
          }}
        >
          <X size={24} />
        </button>
      </div>

      <div style={{
        flex: 1,
        display: 'grid',
        gridTemplateColumns: '400px 1fr',
        gap: '30px',
        padding: '30px',
        overflow: 'auto',
      }}>
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          borderRadius: '20px',
          padding: '24px',
          border: '1px solid rgba(255,255,255,0.08)',
          overflow: 'auto',
          maxHeight: 'calc(100vh - 180px)',
        }}>
          <h3 style={{ color: 'white', margin: '0 0 20px', fontSize: '18px' }}>Card Configuration</h3>
          
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <button
              onClick={randomizeCard}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                color: 'white',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              <RefreshCw size={16} /> Randomize
            </button>
            <button
              onClick={copyConfigJSON}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '10px',
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'rgba(255,255,255,0.05)',
                color: 'white',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? 'Copied!' : 'Copy JSON'}
            </button>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', display: 'block', marginBottom: '6px' }}>
              Card Name
            </label>
            <input
              type="text"
              value={config.name}
              onChange={(e) => setConfig({ ...config, name: e.target.value })}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '10px',
                border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(0,0,0,0.3)',
                color: 'white',
                fontSize: '14px',
              }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', display: 'block', marginBottom: '6px' }}>
              Card Type
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {allCardTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => setConfig({ ...config, type, emoji: TYPE_ICONS[type] })}
                  style={{
                    padding: '10px',
                    borderRadius: '8px',
                    border: config.type === type ? `2px solid ${TYPE_COLORS[type].border}` : '1px solid rgba(255,255,255,0.1)',
                    background: config.type === type ? `${TYPE_COLORS[type].bg}40` : 'rgba(0,0,0,0.3)',
                    color: 'white',
                    fontSize: '11px',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                  }}
                >
                  {TYPE_ICONS[type]} {type}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', display: 'block', marginBottom: '6px' }}>
              Rarity
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px' }}>
              {allRarities.map((rarity) => (
                <button
                  key={rarity}
                  onClick={() => setConfig({ ...config, rarity })}
                  style={{
                    padding: '8px 4px',
                    borderRadius: '6px',
                    border: config.rarity === rarity ? `2px solid ${RARITY_STYLES[rarity].badge}` : '1px solid rgba(255,255,255,0.1)',
                    background: config.rarity === rarity ? `${RARITY_STYLES[rarity].badge}30` : 'rgba(0,0,0,0.3)',
                    color: RARITY_STYLES[rarity].badge,
                    fontSize: '9px',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    fontWeight: 'bold',
                  }}
                >
                  {rarity}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
            <div>
              <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', display: 'block', marginBottom: '6px' }}>
                Action Cost
              </label>
              <input
                type="number"
                min={1}
                max={5}
                value={config.actionCost}
                onChange={(e) => setConfig({ ...config, actionCost: parseInt(e.target.value) || 1 })}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: 'rgba(0,0,0,0.3)',
                  color: 'white',
                  fontSize: '14px',
                }}
              />
            </div>
            <div>
              <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', display: 'block', marginBottom: '6px' }}>
                Emoji
              </label>
              <input
                type="text"
                value={config.emoji}
                onChange={(e) => setConfig({ ...config, emoji: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: 'rgba(0,0,0,0.3)',
                  color: 'white',
                  fontSize: '14px',
                  textAlign: 'center',
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', display: 'block', marginBottom: '6px' }}>
              Quick Emojis
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {SAMPLE_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => setConfig({ ...config, emoji })}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '6px',
                    border: config.emoji === emoji ? '2px solid #8b5cf6' : '1px solid rgba(255,255,255,0.1)',
                    background: 'rgba(0,0,0,0.3)',
                    fontSize: '16px',
                    cursor: 'pointer',
                  }}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', display: 'block', marginBottom: '6px' }}>
              Description
            </label>
            <textarea
              value={config.description}
              onChange={(e) => setConfig({ ...config, description: e.target.value })}
              rows={3}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '10px',
                border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(0,0,0,0.3)',
                color: 'white',
                fontSize: '14px',
                resize: 'vertical',
              }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', display: 'block', marginBottom: '6px' }}>
              Custom Color (optional)
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="color"
                value={config.customColor || TYPE_COLORS[config.type].bg}
                onChange={(e) => setConfig({ ...config, customColor: e.target.value })}
                style={{
                  width: '50px',
                  height: '40px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                }}
              />
              <input
                type="text"
                value={config.customColor}
                onChange={(e) => setConfig({ ...config, customColor: e.target.value })}
                placeholder="#hexcolor"
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: 'rgba(0,0,0,0.3)',
                  color: 'white',
                  fontSize: '14px',
                }}
              />
              {config.customColor && (
                <button
                  onClick={() => setConfig({ ...config, customColor: '' })}
                  style={{
                    padding: '0 12px',
                    borderRadius: '10px',
                    border: '1px solid rgba(255,255,255,0.2)',
                    background: 'rgba(255,255,255,0.05)',
                    color: 'white',
                    cursor: 'pointer',
                  }}
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
            <label style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px',
              borderRadius: '10px',
              border: config.isUpgraded ? '2px solid #fbbf24' : '1px solid rgba(255,255,255,0.1)',
              background: config.isUpgraded ? 'rgba(251, 191, 36, 0.1)' : 'rgba(0,0,0,0.3)',
              cursor: 'pointer',
            }}>
              <input
                type="checkbox"
                checked={config.isUpgraded}
                onChange={(e) => setConfig({ ...config, isUpgraded: e.target.checked })}
              />
              <span style={{ color: config.isUpgraded ? '#fbbf24' : 'rgba(255,255,255,0.7)', fontSize: '13px' }}>
                Upgraded Card (+)
              </span>
            </label>
          </div>

          <div>
            <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', display: 'block', marginBottom: '6px' }}>
              Preview Scale: {previewScale.toFixed(1)}x
            </label>
            <input
              type="range"
              min={0.5}
              max={2.5}
              step={0.1}
              value={previewScale}
              onChange={(e) => setPreviewScale(parseFloat(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>
        </div>

        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: showGrid 
            ? 'repeating-linear-gradient(0deg, transparent, transparent 19px, rgba(255,255,255,0.05) 19px, rgba(255,255,255,0.05) 20px), repeating-linear-gradient(90deg, transparent, transparent 19px, rgba(255,255,255,0.05) 19px, rgba(255,255,255,0.05) 20px)'
            : 'rgba(255,255,255,0.02)',
          borderRadius: '20px',
          border: '1px solid rgba(255,255,255,0.08)',
          position: 'relative',
        }}>
          <button
            onClick={() => setShowGrid(!showGrid)}
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              padding: '8px 16px',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.2)',
              background: showGrid ? 'rgba(139, 92, 246, 0.3)' : 'rgba(255,255,255,0.05)',
              color: 'white',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            {showGrid ? 'Hide Grid' : 'Show Grid'}
          </button>
          
          <RenderedCard config={config} scale={previewScale} />
          
          <div style={{
            marginTop: '24px',
            padding: '16px 24px',
            background: 'rgba(0,0,0,0.3)',
            borderRadius: '12px',
            color: 'rgba(255,255,255,0.6)',
            fontSize: '12px',
            textAlign: 'center',
          }}>
            Card Size: {Math.round(180 * previewScale)}px × {Math.round(260 * previewScale)}px
          </div>

          <div style={{
            marginTop: '32px',
            padding: '20px',
            background: 'rgba(0,0,0,0.2)',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.05)',
          }}>
            <h4 style={{ color: 'rgba(255,255,255,0.7)', margin: '0 0 16px', fontSize: '14px', textAlign: 'center' }}>
              Multi-Scale Preview
            </h4>
            <div style={{ display: 'flex', gap: '24px', justifyContent: 'center', flexWrap: 'wrap' }}>
              {[0.5, 0.75, 1, 1.25].map((scale) => (
                <div key={scale} style={{ textAlign: 'center' }}>
                  <RenderedCard config={config} scale={scale} />
                  <div style={{ 
                    marginTop: '8px', 
                    color: 'rgba(255,255,255,0.5)', 
                    fontSize: '11px',
                    background: 'rgba(0,0,0,0.3)',
                    padding: '4px 8px',
                    borderRadius: '4px',
                  }}>
                    {scale}x
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes rainbowShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>
    </div>
  );
}
