import { CSSProperties } from 'react';

interface BeanContainerProps {
  type: 'plate' | 'pot' | 'can';
  beans: number;
  label: string;
  size?: 'small' | 'medium' | 'large';
}

export const BeanContainer = ({ type, beans, label, size = 'medium' }: BeanContainerProps) => {
  const sizes = {
    small: { container: 55, font: 15, labelFont: 9, emoji: 14 },
    medium: { container: 85, font: 22, labelFont: 11, emoji: 20 },
    large: { container: 110, font: 28, labelFont: 13, emoji: 26 },
  };

  const { container, font, labelFont, emoji } = sizes[size];

  const styles: Record<string, CSSProperties> = {
    plate: {
      background: 'linear-gradient(145deg, rgba(255, 107, 53, 0.3), rgba(255, 107, 53, 0.15))',
      borderRadius: '50%',
      border: '2px solid rgba(255, 107, 53, 0.4)',
      boxShadow: 'inset 0 -8px 16px rgba(0,0,0,0.2), 0 4px 12px rgba(0,0,0,0.2), 0 0 20px rgba(255, 107, 53, 0.1)',
      backdropFilter: 'blur(8px)',
    },
    pot: {
      background: 'linear-gradient(180deg, rgba(255, 217, 61, 0.25), rgba(255, 193, 7, 0.15))',
      borderRadius: '10px 10px 28px 28px',
      border: '2px solid rgba(255, 217, 61, 0.4)',
      boxShadow: 'inset 0 -10px 20px rgba(0,0,0,0.2), 0 4px 12px rgba(0,0,0,0.2), 0 0 30px rgba(255, 217, 61, 0.15)',
      backdropFilter: 'blur(8px)',
    },
    can: {
      background: 'linear-gradient(180deg, rgba(148, 163, 184, 0.25), rgba(100, 116, 139, 0.15))',
      borderRadius: '8px',
      border: '2px solid rgba(148, 163, 184, 0.4)',
      boxShadow: 'inset 0 -8px 16px rgba(0,0,0,0.2), 0 4px 12px rgba(0,0,0,0.2)',
      backdropFilter: 'blur(8px)',
    },
  };

  const emojis = {
    plate: '🍽️',
    pot: '🍯',
    can: '🥫',
  };

  const glowColors = {
    plate: 'rgba(255, 107, 53, 0.5)',
    pot: 'rgba(255, 217, 61, 0.5)',
    can: 'rgba(148, 163, 184, 0.3)',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
      <div
        style={{
          ...styles[type],
          width: container,
          height: container,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.3s ease',
          position: 'relative',
        }}
      >
        <div style={{ 
          fontSize: emoji,
          filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
        }}>{emojis[type]}</div>
        <div style={{ 
          fontSize: font, 
          fontWeight: 'bold', 
          color: 'white',
          textShadow: `0 2px 8px rgba(0,0,0,0.5), 0 0 20px ${glowColors[type]}`,
          letterSpacing: '0.5px',
        }}>
          {beans}
        </div>
      </div>
      <div style={{ 
        fontSize: labelFont, 
        fontWeight: '600', 
        color: 'rgba(255, 255, 255, 0.7)',
        textTransform: 'uppercase',
        letterSpacing: '1.5px',
      }}>
        {label}
      </div>
    </div>
  );
};

interface BeanDisplayProps {
  beans: number;
  isGhost?: boolean;
}

export const BeanDisplay = ({ beans, isGhost }: BeanDisplayProps) => {
  const beanEmojis = Array.from({ length: Math.min(beans, 10) }, (_, i) => (
    <span 
      key={i} 
      style={{ 
        fontSize: '14px',
        filter: isGhost ? 'grayscale(1) opacity(0.5)' : 'none',
      }}
    >
      🫘
    </span>
  ));

  return (
    <div style={{ 
      display: 'flex', 
      flexWrap: 'wrap', 
      gap: '2px',
      justifyContent: 'center',
      maxWidth: '100px',
    }}>
      {beanEmojis}
      {beans > 10 && (
        <span style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.7)' }}>+{beans - 10}</span>
      )}
    </div>
  );
};
