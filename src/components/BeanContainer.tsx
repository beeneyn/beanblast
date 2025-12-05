import { CSSProperties } from 'react';

interface BeanContainerProps {
  type: 'plate' | 'pot' | 'can';
  beans: number;
  label: string;
  size?: 'small' | 'medium' | 'large';
}

export const BeanContainer = ({ type, beans, label, size = 'medium' }: BeanContainerProps) => {
  const sizes = {
    small: { width: 60, height: 55, font: 16, labelFont: 9 },
    medium: { width: 95, height: 90, font: 24, labelFont: 11 },
    large: { width: 130, height: 120, font: 32, labelFont: 13 },
  };

  const { width, height, font, labelFont } = sizes[size];

  if (type === 'pot') {
    const maxVisibleBeans = 12;
    const visibleBeanCount = Math.min(beans, maxVisibleBeans);
    
    const beanPositions = Array.from({ length: visibleBeanCount }, (_, i) => {
      const seed = i * 137.5;
      const angle = (seed % 360) * (Math.PI / 180);
      const radius = 20 + (i % 3) * 8;
      const x = 50 + Math.cos(angle) * radius * 0.6;
      const y = 35 + Math.sin(angle) * radius * 0.3 + (i % 4) * 5;
      const rotation = (seed * 2.3) % 360;
      const scale = 0.7 + (i % 3) * 0.15;
      const floatDelay = (i * 0.2) % 1;
      return { x, y, rotation, scale, floatDelay };
    });

    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
        <div style={{
          position: 'relative',
          width: width,
          height: height,
        }}>
          <div style={{
            position: 'absolute',
            top: 0,
            left: '5%',
            right: '5%',
            height: '20%',
            background: 'linear-gradient(180deg, #A0522D 0%, #8B4513 100%)',
            borderRadius: '50% 50% 0 0 / 100% 100% 0 0',
            border: '3px solid #654321',
            borderBottom: 'none',
            boxShadow: 'inset 0 5px 10px rgba(255,255,255,0.2)',
            zIndex: 3,
          }} />
          
          <div style={{
            position: 'absolute',
            top: '8%',
            left: '12%',
            right: '12%',
            height: '18%',
            background: 'radial-gradient(ellipse at center, #2D1B0E 0%, #1A0F08 100%)',
            borderRadius: '50%',
            boxShadow: 'inset 0 3px 10px rgba(0,0,0,0.8)',
            zIndex: 2,
            overflow: 'hidden',
          }}>
            {beanPositions.map((pos, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: `${pos.x - 50 + 50}%`,
                  top: `${pos.y}%`,
                  transform: `rotate(${pos.rotation}deg) scale(${pos.scale})`,
                  fontSize: size === 'small' ? '8px' : size === 'medium' ? '11px' : '14px',
                  filter: 'brightness(0.9)',
                  animation: `float ${1.5 + pos.floatDelay}s ease-in-out infinite`,
                  animationDelay: `${pos.floatDelay}s`,
                  zIndex: 2,
                }}
              >
                🫘
              </div>
            ))}
          </div>
          
          <div style={{
            position: 'absolute',
            top: '15%',
            left: 0,
            right: 0,
            bottom: 0,
            background: 'linear-gradient(180deg, #CD853F 0%, #A0522D 30%, #8B4513 70%, #654321 100%)',
            borderRadius: '20% 20% 45% 45% / 5% 5% 40% 40%',
            border: '3px solid #5D4736',
            boxShadow: 'inset 4px 0 15px rgba(255,255,255,0.15), inset -4px 0 15px rgba(0,0,0,0.2), inset 0 -15px 30px rgba(0,0,0,0.4), 0 8px 20px rgba(0,0,0,0.4), 0 0 40px rgba(255, 193, 7, 0.2)',
            zIndex: 1,
          }}>
            <div style={{
              position: 'absolute',
              top: '15%',
              left: '8%',
              width: '20%',
              height: '50%',
              background: 'linear-gradient(180deg, rgba(255,255,255,0.25) 0%, transparent 100%)',
              borderRadius: '50%',
            }} />
          </div>

          {beans > maxVisibleBeans && (
            <div style={{
              position: 'absolute',
              top: '12%',
              right: '15%',
              background: 'rgba(255, 193, 7, 0.9)',
              borderRadius: '50%',
              width: size === 'small' ? '16px' : '22px',
              height: size === 'small' ? '16px' : '22px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: size === 'small' ? '8px' : '10px',
              fontWeight: 'bold',
              color: '#654321',
              boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
              zIndex: 4,
            }}>
              +{beans - maxVisibleBeans}
            </div>
          )}
        </div>
        
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '2px',
        }}>
          <div style={{ 
            fontSize: font, 
            fontWeight: 'bold', 
            color: '#FFD700',
            textShadow: '0 2px 8px rgba(0,0,0,0.8), 0 0 20px rgba(255, 217, 61, 0.6)',
            letterSpacing: '0.5px',
          }}>
            {beans}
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
      </div>
    );
  }

  if (type === 'can') {
    const canSizes = {
      small: { width: 60, height: 80, labelTop: 10, labelHeight: 30, emoji: 28, labelFontSize: 6 },
      medium: { width: 96, height: 128, labelTop: 16, labelHeight: 48, emoji: 48, labelFontSize: 10 },
      large: { width: 112, height: 144, labelTop: 20, labelHeight: 56, emoji: 56, labelFontSize: 12 },
    };
    const canSize = canSizes[size];

    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center',
        cursor: 'pointer',
        transition: 'transform 0.2s',
      }}>
        <div style={{
          width: canSize.width,
          height: canSize.height,
          background: 'linear-gradient(to bottom, #e5e7eb, #9ca3af)',
          borderRadius: '12px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          borderBottom: '8px solid #4b5563',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: canSize.labelTop,
            height: canSize.labelHeight,
            background: '#dc2626',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
          }}>
            <span style={{
              color: 'white',
              fontWeight: 'bold',
              fontSize: canSize.labelFontSize,
              letterSpacing: '0.2em',
            }}>
              BEANS
            </span>
          </div>
          <div style={{
            marginTop: canSize.labelHeight * 0.7,
            fontSize: canSize.emoji,
            filter: 'drop-shadow(0 4px 3px rgba(0,0,0,0.07)) drop-shadow(0 2px 2px rgba(0,0,0,0.06))',
          }}>
            🥫
          </div>
        </div>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginTop: '12px',
          gap: '2px',
        }}>
          <div style={{ 
            fontSize: font, 
            fontWeight: 'bold', 
            color: '#94a3b8',
            textShadow: '0 2px 8px rgba(0,0,0,0.5)',
            letterSpacing: '0.5px',
          }}>
            {beans}
          </div>
          <div style={{ 
            fontWeight: 'bold',
            color: 'rgba(255, 255, 255, 0.5)',
            fontSize: labelFont,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}>
            {label}
          </div>
        </div>
      </div>
    );
  }

  const plateStyles: CSSProperties = {
    background: 'linear-gradient(145deg, rgba(255, 107, 53, 0.4), rgba(255, 107, 53, 0.2))',
    borderRadius: '50%',
    border: '3px solid rgba(255, 107, 53, 0.5)',
    boxShadow: 'inset 0 -8px 16px rgba(0,0,0,0.2), 0 4px 12px rgba(0,0,0,0.2), 0 0 25px rgba(255, 107, 53, 0.2)',
    backdropFilter: 'blur(8px)',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
      <div
        style={{
          ...plateStyles,
          width: width,
          height: width,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.3s ease',
          position: 'relative',
        }}
      >
        <div style={{ 
          fontSize: font, 
          fontWeight: 'bold', 
          color: 'white',
          textShadow: '0 2px 8px rgba(0,0,0,0.5), 0 0 20px rgba(255, 107, 53, 0.5)',
          letterSpacing: '0.5px',
        }}>
          {beans}
        </div>
        <div style={{
          fontSize: font * 0.5,
          marginTop: '2px',
        }}>🫘</div>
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
