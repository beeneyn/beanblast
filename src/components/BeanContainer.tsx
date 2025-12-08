import { CSSProperties } from 'react';

interface BeanContainerProps {
  type: 'plate' | 'pot' | 'can';
  beans: number;
  label: string;
  size?: 'small' | 'medium' | 'large';
  shake?: boolean;
}

export const BeanContainer = ({ type, beans, label, size = 'medium', shake = false }: BeanContainerProps) => {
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
      const radius = 25 + (i % 3) * 10;
      const x = 50 + Math.cos(angle) * radius;
      const y = 50 + Math.sin(angle) * radius;
      const rotation = (seed * 2.3) % 360;
      const scale = 0.6 + (i % 3) * 0.2;
      const floatDelay = (i * 0.15) % 1;
      return { x, y, rotation, scale, floatDelay };
    });

    const potSize = size === 'small' ? 70 : size === 'medium' ? 100 : 130;
    const rimWidth = size === 'small' ? 8 : size === 'medium' ? 12 : 16;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
        <div style={{
          position: 'relative',
          width: potSize,
          height: potSize,
        }}>
          <div style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            background: 'conic-gradient(from 180deg, #8B4513, #CD853F, #DEB887, #CD853F, #8B4513)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.4), 0 0 40px rgba(255, 193, 7, 0.2), inset 0 2px 4px rgba(255,255,255,0.3)',
          }} />
          
          <div style={{
            position: 'absolute',
            inset: rimWidth / 2,
            borderRadius: '50%',
            background: 'conic-gradient(from 0deg, #A0522D, #CD853F, #DEB887, #CD853F, #A0522D)',
            boxShadow: 'inset 0 4px 8px rgba(0,0,0,0.3)',
          }} />
          
          <div style={{
            position: 'absolute',
            inset: rimWidth,
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at 30% 30%, #3D2817 0%, #1A0F08 60%, #0D0705 100%)',
            boxShadow: 'inset 0 8px 20px rgba(0,0,0,0.8)',
            overflow: 'hidden',
          }}>
            {beanPositions.map((pos, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: `${pos.x}%`,
                  top: `${pos.y}%`,
                  transform: `translate(-50%, -50%) rotate(${pos.rotation}deg) scale(${pos.scale})`,
                  fontSize: size === 'small' ? '10px' : size === 'medium' ? '14px' : '18px',
                  filter: 'brightness(0.85)',
                  animation: `float ${1.5 + pos.floatDelay}s ease-in-out infinite`,
                  animationDelay: `${pos.floatDelay}s`,
                }}
              >
                🫘
              </div>
            ))}
            
            <div style={{
              position: 'absolute',
              top: '10%',
              left: '15%',
              width: '25%',
              height: '20%',
              background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.15) 0%, transparent 70%)',
              borderRadius: '50%',
            }} />
          </div>

          {beans > maxVisibleBeans && (
            <div style={{
              position: 'absolute',
              top: 0,
              right: 0,
              background: 'linear-gradient(135deg, #FFD700, #FFA500)',
              borderRadius: '50%',
              width: size === 'small' ? '18px' : '24px',
              height: size === 'small' ? '18px' : '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: size === 'small' ? '9px' : '11px',
              fontWeight: 'bold',
              color: '#654321',
              boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
              border: '2px solid #8B4513',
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
        animation: shake ? 'shake 0.5s ease-in-out' : 'none',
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
