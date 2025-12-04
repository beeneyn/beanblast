import { Card as CardType } from '../types/game';

interface CardProps {
  card: CardType;
  onClick?: () => void;
  disabled?: boolean;
  isBack?: boolean;
  isFlipped?: boolean;
  isSelected?: boolean;
  rotation?: number;
  index?: number;
  totalCards?: number;
}

const getArcParams = (totalCards: number) => {
  if (totalCards <= 4) {
    return { maxAngle: 12, radius: 400, cardScale: 1 };
  } else if (totalCards <= 7) {
    return { maxAngle: 18, radius: 380, cardScale: 1 };
  } else if (totalCards <= 12) {
    return { maxAngle: 25, radius: 350, cardScale: 0.95 };
  } else if (totalCards <= 18) {
    return { maxAngle: 30, radius: 320, cardScale: 0.88 };
  } else {
    return { maxAngle: 35, radius: 300, cardScale: 0.82 };
  }
};

export const Card = ({ card, onClick, disabled, isBack, isFlipped = true, isSelected = false, rotation = 0, index = 0, totalCards = 1 }: CardProps) => {
  const typeColors: Record<string, { bg: string; border: string; glow: string }> = {
    attack: { bg: 'linear-gradient(145deg, #e74c3c, #c0392b)', border: '#ff6b6b', glow: 'rgba(231, 76, 60, 0.5)' },
    steal: { bg: 'linear-gradient(145deg, #f39c12, #d68910)', border: '#ffd93d', glow: 'rgba(243, 156, 18, 0.5)' },
    healing: { bg: 'linear-gradient(145deg, #27ae60, #1e8449)', border: '#6bcf7f', glow: 'rgba(39, 174, 96, 0.5)' },
    defense: { bg: 'linear-gradient(145deg, #3498db, #2980b9)', border: '#74b9ff', glow: 'rgba(52, 152, 219, 0.5)' },
    special: { bg: 'linear-gradient(145deg, #9b59b6, #8e44ad)', border: '#c39bd3', glow: 'rgba(155, 89, 182, 0.5)' },
    wildcard: { 
      bg: 'linear-gradient(135deg, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #4b0082, #9400d3)', 
      border: '#fff', 
      glow: 'rgba(255, 255, 255, 0.6)' 
    },
  };

  const colors = typeColors[card.type] || typeColors.attack;
  const isWildcard = card.type === 'wildcard';
  
  const { maxAngle, radius, cardScale } = getArcParams(totalCards);
  
  const angleStep = totalCards > 1 ? (maxAngle * 2) / (totalCards - 1) : 0;
  const cardAngle = totalCards > 1 ? -maxAngle + (index * angleStep) : 0;
  const angleRad = (cardAngle * Math.PI) / 180;
  
  const x = radius * Math.sin(angleRad);
  const y = radius * (1 - Math.cos(angleRad));
  
  const baseWidth = 90 * cardScale;
  const baseHeight = 130 * cardScale;

  const canClick = !disabled && isFlipped;
  
  const selectedAngle = cardAngle * 0.3;
  const selectedY = y - 40;

  if (isBack) {
    return (
      <div
        style={{
          width: `${baseWidth * 0.75}px`,
          height: `${baseHeight * 0.75}px`,
          background: 'linear-gradient(145deg, #2c3e50, #1a252f)',
          borderRadius: '10px',
          border: '2px solid #4a6278',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 8px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
          transform: `translateX(${x}px) translateY(${y}px) rotate(${cardAngle}deg)`,
          transformOrigin: 'center 200%',
          transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
          position: 'absolute',
          left: '50%',
          marginLeft: `${-baseWidth * 0.375}px`,
          zIndex: index,
        }}
      >
        <div style={{ fontSize: `${22 * cardScale}px`, filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}>🫘</div>
      </div>
    );
  }

  return (
    <div
      onClick={canClick ? onClick : undefined}
      style={{
        position: 'absolute',
        left: '50%',
        marginLeft: `${-baseWidth / 2}px`,
        width: `${baseWidth}px`,
        height: `${baseHeight}px`,
        transform: isSelected
          ? `translateX(${x}px) translateY(${selectedY}px) rotate(${selectedAngle}deg) scale(1.18)`
          : `translateX(${x}px) translateY(${y}px) rotate(${cardAngle}deg) scale(1)`,
        transformOrigin: 'center 200%',
        transition: 'transform 0.25s ease-out, z-index 0s',
        zIndex: isSelected ? 100 : index + 1,
        perspective: '1000px',
        cursor: canClick ? 'pointer' : 'default',
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          transformStyle: 'preserve-3d',
          transition: 'transform 0.6s cubic-bezier(0.4, 0.0, 0.2, 1)',
          transform: isFlipped ? 'rotateY(0deg)' : 'rotateY(180deg)',
        }}
      >
        <div
          className={isWildcard ? 'wildcard-card' : ''}
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            backfaceVisibility: 'hidden',
            background: isWildcard 
              ? 'linear-gradient(135deg, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #4b0082, #9400d3, #ff0000)'
              : colors.bg,
            backgroundSize: isWildcard ? '400% 400%' : undefined,
            animation: isWildcard ? 'rainbowShift 3s ease infinite, rainbowGlow 2s ease infinite' : undefined,
            borderRadius: '12px',
            border: isSelected ? `3px solid #fff` : `2px solid ${isWildcard ? '#fff' : colors.border}`,
            display: 'flex',
            flexDirection: 'column',
            padding: `${8 * cardScale}px`,
            opacity: disabled ? 0.5 : 1,
            boxShadow: isSelected 
              ? `0 15px 35px rgba(0,0,0,0.5), 0 0 30px ${colors.glow}, 0 0 0 2px rgba(255,255,255,0.3)`
              : isWildcard && !disabled
                ? undefined
                : `0 4px 12px rgba(0,0,0,0.4), 0 0 15px ${disabled ? 'transparent' : colors.glow}`,
            color: 'white',
            filter: disabled ? 'grayscale(30%)' : 'none',
            transition: 'box-shadow 0.25s ease-out, border 0.25s ease-out',
          }}
        >
          <div style={{ 
            fontSize: `${24 * cardScale}px`, 
            textAlign: 'center',
            filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.3))',
          }}>{card.emoji}</div>
          <div style={{ 
            fontSize: `${10 * cardScale}px`, 
            fontWeight: 'bold', 
            textAlign: 'center',
            marginTop: '2px',
            textShadow: '0 1px 2px rgba(0,0,0,0.5)',
            letterSpacing: '0.3px',
          }}>
            {card.name}
          </div>
          <div style={{ 
            fontSize: `${8 * cardScale}px`, 
            textAlign: 'center',
            marginTop: 'auto',
            opacity: 0.9,
            lineHeight: 1.3,
            textShadow: '0 1px 1px rgba(0,0,0,0.3)',
          }}>
            {card.description}
          </div>
          <div style={{
            position: 'absolute',
            top: `${4 * cardScale}px`,
            right: `${5 * cardScale}px`,
            fontSize: `${9 * cardScale}px`,
            fontWeight: 'bold',
            background: 'rgba(0,0,0,0.4)',
            borderRadius: '6px',
            padding: `${2 * cardScale}px ${5 * cardScale}px`,
            backdropFilter: 'blur(4px)',
          }}>
            {card.actionCost}⚡
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            background: 'linear-gradient(145deg, #2c3e50, #1a252f)',
            borderRadius: '12px',
            border: '2px solid #4a6278',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
          }}
        >
          <div style={{ 
            fontSize: `${28 * cardScale}px`, 
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
            marginBottom: '4px',
          }}>🫘</div>
          <div style={{
            width: '60%',
            height: '2px',
            background: 'linear-gradient(90deg, transparent, #4a6278, transparent)',
            margin: '8px 0',
          }} />
          <div style={{
            fontSize: `${7 * cardScale}px`,
            color: '#4a6278',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            fontWeight: 'bold',
          }}>
            Bean Blast
          </div>
        </div>
      </div>
    </div>
  );
};

export const CardBack = ({ rotation = 0, index = 0, totalCards = 1, size = 'small' }: { rotation?: number; index?: number; totalCards?: number; size?: 'small' | 'medium' }) => {
  const fanAngle = totalCards > 1 ? (index - (totalCards - 1) / 2) * 5 : 0;
  const finalRotation = rotation + fanAngle;
  
  const sizeStyles = {
    small: { width: 45, height: 65, fontSize: 18, borderRadius: 6, marginLeft: -22 },
    medium: { width: 55, height: 80, fontSize: 22, borderRadius: 7, marginLeft: -28 },
  };
  const s = sizeStyles[size];
  
  return (
    <div
      style={{
        width: `${s.width}px`,
        height: `${s.height}px`,
        background: 'linear-gradient(145deg, #34495e, #2c3e50)',
        borderRadius: `${s.borderRadius}px`,
        border: '2px solid #4a6278',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 3px 6px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
        transform: `rotate(${finalRotation}deg)`,
        transition: 'transform 0.2s',
        marginLeft: index > 0 ? `${s.marginLeft}px` : '0',
      }}
    >
      <div style={{ fontSize: `${s.fontSize}px`, opacity: 0.8 }}>🫘</div>
    </div>
  );
};
