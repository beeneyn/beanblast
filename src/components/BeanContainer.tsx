import { CSSProperties } from 'react';

interface BeanContainerProps {
  type: 'plate' | 'pot' | 'can';
  beans: number;
  label: string;
  size?: 'small' | 'medium' | 'large';
}

export const BeanContainer = ({ type, beans, label, size = 'medium' }: BeanContainerProps) => {
  const sizes = {
    small: { container: 60, font: 16, labelFont: 10 },
    medium: { container: 90, font: 24, labelFont: 12 },
    large: { container: 120, font: 32, labelFont: 14 },
  };

  const { container, font, labelFont } = sizes[size];

  const styles: Record<string, CSSProperties> = {
    plate: {
      background: 'radial-gradient(ellipse at 30% 30%, #dda15e, #bc6c25)',
      borderRadius: '50%',
      border: '4px solid #9c5c20',
      boxShadow: 'inset 0 -10px 20px rgba(0,0,0,0.2), 0 4px 8px rgba(0,0,0,0.3)',
    },
    pot: {
      background: 'linear-gradient(180deg, #4a4a4a, #2d2d2d)',
      borderRadius: '10px 10px 30px 30px',
      border: '4px solid #3d3d3d',
      boxShadow: 'inset 0 -10px 20px rgba(0,0,0,0.3), 0 4px 8px rgba(0,0,0,0.3)',
    },
    can: {
      background: 'linear-gradient(180deg, #b0b0b0, #808080)',
      borderRadius: '8px',
      border: '4px solid #606060',
      boxShadow: 'inset 0 -10px 20px rgba(0,0,0,0.2), 0 4px 8px rgba(0,0,0,0.3)',
    },
  };

  const emojis = {
    plate: '🍽️',
    pot: '🍯',
    can: '🥫',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
      <div
        style={{
          ...styles[type],
          width: container,
          height: container,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ fontSize: font * 0.8 }}>{emojis[type]}</div>
        <div style={{ 
          fontSize: font, 
          fontWeight: 'bold', 
          color: type === 'plate' ? '#2c1810' : 'white',
          textShadow: type === 'plate' ? 'none' : '0 2px 4px rgba(0,0,0,0.5)',
        }}>
          {beans}
        </div>
      </div>
      <div style={{ 
        fontSize: labelFont, 
        fontWeight: 'bold', 
        color: '#f5deb3',
        textShadow: '0 1px 2px rgba(0,0,0,0.8)',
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
        <span style={{ fontSize: '12px', color: '#f5deb3' }}>+{beans - 10}</span>
      )}
    </div>
  );
};
