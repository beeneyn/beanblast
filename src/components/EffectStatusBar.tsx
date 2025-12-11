import { ActiveEffect } from '../types/game';

interface EffectStatusBarProps {
  activeEffects: ActiveEffect[];
}

const effectInfo: Record<string, { icon: string; label: string; color: string }> = {
  jumbleLetters: { icon: '🌀', label: 'Scrambled', color: '#9b59b6' },
  hideCards: { icon: '🙈', label: 'Blinded', color: '#8e44ad' },
};

export const EffectStatusBar = ({ activeEffects }: EffectStatusBarProps) => {
  if (!activeEffects || activeEffects.length === 0) {
    return null;
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      gap: '8px',
      zIndex: 100,
    }}>
      {activeEffects.map((effect, index) => {
        const info = effectInfo[effect.type] || { icon: '❓', label: effect.type, color: '#666' };
        return (
          <div
            key={`${effect.type}-${index}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 16px',
              background: `linear-gradient(135deg, ${info.color}dd, ${info.color}88)`,
              borderRadius: '12px',
              border: `2px solid ${info.color}`,
              boxShadow: `0 4px 15px ${info.color}44`,
              animation: 'pulse 2s ease-in-out infinite',
            }}
          >
            <span style={{ fontSize: '24px' }}>{info.icon}</span>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{
                color: 'white',
                fontWeight: 'bold',
                fontSize: '14px',
                textShadow: '0 1px 3px rgba(0,0,0,0.4)',
              }}>
                {info.label}
              </span>
              <span style={{
                color: 'rgba(255,255,255,0.8)',
                fontSize: '12px',
              }}>
                {effect.turnsRemaining} turn{effect.turnsRemaining !== 1 ? 's' : ''} remaining
              </span>
            </div>
          </div>
        );
      })}
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.02); }
        }
      `}</style>
    </div>
  );
};
