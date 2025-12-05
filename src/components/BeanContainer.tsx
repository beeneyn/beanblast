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
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
        <div style={{
          position: 'relative',
          width: width,
          height: height,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <div style={{
            position: 'absolute',
            top: 0,
            left: '10%',
            right: '10%',
            height: '15%',
            background: 'linear-gradient(180deg, #8B7355 0%, #6B5344 100%)',
            borderRadius: '4px 4px 0 0',
            border: '2px solid #5D4736',
            borderBottom: 'none',
          }} />
          
          <div style={{
            position: 'absolute',
            top: '12%',
            left: 0,
            right: 0,
            bottom: 0,
            background: 'linear-gradient(180deg, #CD853F 0%, #8B6914 50%, #654321 100%)',
            borderRadius: '15% 15% 45% 45% / 10% 10% 50% 50%',
            border: '3px solid #5D4736',
            boxShadow: 'inset 0 10px 20px rgba(255,255,255,0.2), inset 0 -15px 30px rgba(0,0,0,0.4), 0 8px 20px rgba(0,0,0,0.4), 0 0 40px rgba(255, 193, 7, 0.3)',
          }}>
            <div style={{
              position: 'absolute',
              top: '8%',
              left: '15%',
              right: '60%',
              height: '25%',
              background: 'linear-gradient(180deg, rgba(255,255,255,0.4) 0%, transparent 100%)',
              borderRadius: '50%',
            }} />
          </div>
          
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            zIndex: 1,
          }}>
            <div style={{ 
              fontSize: font, 
              fontWeight: 'bold', 
              color: 'white',
              textShadow: '0 2px 8px rgba(0,0,0,0.8), 0 0 20px rgba(255, 217, 61, 0.6)',
              letterSpacing: '0.5px',
            }}>
              {beans}
            </div>
            <div style={{
              fontSize: font * 0.4,
              marginTop: '2px',
            }}>🫘</div>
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
  }

  if (type === 'can') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
        <div style={{
          position: 'relative',
          width: width,
          height: height,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <div style={{
            position: 'absolute',
            top: 0,
            left: '5%',
            right: '5%',
            height: '12%',
            background: 'linear-gradient(180deg, #C0C0C0 0%, #A0A0A0 50%, #808080 100%)',
            borderRadius: '3px 3px 0 0',
            border: '2px solid #606060',
            borderBottom: 'none',
            boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.5)',
          }} />
          
          <div style={{
            position: 'absolute',
            top: '10%',
            left: 0,
            right: 0,
            bottom: 0,
            background: 'linear-gradient(90deg, #708090 0%, #A8A8A8 20%, #B8B8B8 50%, #A8A8A8 80%, #708090 100%)',
            borderRadius: '8px',
            border: '2px solid #505050',
            boxShadow: 'inset 0 5px 15px rgba(255,255,255,0.3), inset 0 -10px 20px rgba(0,0,0,0.3), 0 6px 15px rgba(0,0,0,0.4)',
            overflow: 'hidden',
          }}>
            <div style={{
              position: 'absolute',
              top: '15%',
              left: '10%',
              right: '10%',
              height: '70%',
              background: 'linear-gradient(180deg, #4A6741 0%, #3D5A35 50%, #2F4A28 100%)',
              borderRadius: '4px',
              border: '1px solid #2A3F24',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <div style={{
                color: '#90EE90',
                fontSize: font * 0.35,
                fontWeight: 'bold',
                textShadow: '0 1px 2px rgba(0,0,0,0.5)',
                textTransform: 'uppercase',
                letterSpacing: '1px',
              }}>
                BEANS
              </div>
            </div>
            
            <div style={{
              position: 'absolute',
              top: '5%',
              left: '5%',
              width: '15%',
              height: '90%',
              background: 'linear-gradient(90deg, rgba(255,255,255,0.3) 0%, transparent 100%)',
              borderRadius: '4px 0 0 4px',
            }} />
          </div>
          
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            zIndex: 1,
          }}>
            <div style={{ 
              fontSize: font, 
              fontWeight: 'bold', 
              color: 'white',
              textShadow: '0 2px 8px rgba(0,0,0,0.8), 0 0 15px rgba(148, 163, 184, 0.5)',
              letterSpacing: '0.5px',
            }}>
              {beans}
            </div>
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
