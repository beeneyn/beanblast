import { useState } from 'react';
import { Card as CardType } from '../types/game';

interface CardProps {
  card: CardType;
  onClick?: () => void;
  disabled?: boolean;
  isBack?: boolean;
  isFlipped?: boolean;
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

export const Card = ({ card, onClick, disabled, isBack, isFlipped = true, rotation = 0, index = 0, totalCards = 1 }: CardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  
  const typeColors: Record<string, { bg: string; border: string; glow: string }> = {
    attack: { bg: 'linear-gradient(145deg, #e74c3c, #c0392b)', border: '#ff6b6b', glow: 'rgba(231, 76, 60, 0.5)' },
    steal: { bg: 'linear-gradient(145deg, #f39c12, #d68910)', border: '#ffd93d', glow: 'rgba(243, 156, 18, 0.5)' },
    healing: { bg: 'linear-gradient(145deg, #27ae60, #1e8449)', border: '#6bcf7f', glow: 'rgba(39, 174, 96, 0.5)' },
    defense: { bg: 'linear-gradient(145deg, #3498db, #2980b9)', border: '#74b9ff', glow: 'rgba(52, 152, 219, 0.5)' },
    special: { bg: 'linear-gradient(145deg, #9b59b6, #8e44ad)', border: '#c39bd3', glow: 'rgba(155, 89, 182, 0.5)' },
  };

  const colors = typeColors[card.type] || typeColors.attack;
  
  const { maxAngle, radius, cardScale } = getArcParams(totalCards);
  
  const angleStep = totalCards > 1 ? (maxAngle * 2) / (totalCards - 1) : 0;
  const cardAngle = totalCards > 1 ? -maxAngle + (index * angleStep) : 0;
  const angleRad = (cardAngle * Math.PI) / 180;
  
  const x = radius * Math.sin(angleRad);
  const y = radius * (1 - Math.cos(angleRad));
  
  const baseWidth = 90 * cardScale;
  const baseHeight = 130 * cardScale;

  const canHover = !disabled && isFlipped;
  const showHover = isHovered && canHover;
  
  const hoverAngle = cardAngle * 0.3;
  const hoverY = y - 35;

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
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        position: 'absolute',
        left: '50%',
        marginLeft: `${-baseWidth / 2}px`,
        width: `${baseWidth}px`,
        height: `${baseHeight}px`,
        transform: showHover
          ? `translateX(${x}px) translateY(${hoverY}px) rotate(${hoverAngle}deg) scale(1.15)`
          : `translateX(${x}px) translateY(${y}px) rotate(${cardAngle}deg) scale(1)`,
        transformOrigin: 'center 200%',
        transition: 'transform 0.2s ease-out, z-index 0s',
        zIndex: showHover ? 100 : index + 1,
        perspective: '1000px',
        cursor: canHover ? 'pointer' : 'default',
      }}
    >
      <div
        onClick={canHover ? onClick : undefined}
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
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            backfaceVisibility: 'hidden',
            background: colors.bg,
            borderRadius: '12px',
            border: `2px solid ${colors.border}`,
            display: 'flex',
            flexDirection: 'column',
            padding: `${8 * cardScale}px`,
            opacity: disabled ? 0.5 : 1,
            boxShadow: showHover 
              ? `0 15px 35px rgba(0,0,0,0.5), 0 0 25px ${colors.glow}`
              : `0 4px 12px rgba(0,0,0,0.4), 0 0 15px ${disabled ? 'transparent' : colors.glow}`,
            color: 'white',
            filter: disabled ? 'grayscale(30%)' : 'none',
            transition: 'box-shadow 0.2s ease-out',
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

export const CardBack = ({ rotation = 0, index = 0, totalCards = 1 }: { rotation?: number; index?: number; totalCards?: number }) => {
  const fanAngle = totalCards > 1 ? (index - (totalCards - 1) / 2) * 5 : 0;
  const finalRotation = rotation + fanAngle;
  
  return (
    <div
      style={{
        width: '45px',
        height: '65px',
        background: 'linear-gradient(145deg, #34495e, #2c3e50)',
        borderRadius: '6px',
        border: '2px solid #4a6278',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 3px 6px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
        transform: `rotate(${finalRotation}deg)`,
        transition: 'transform 0.2s',
        marginLeft: index > 0 ? '-22px' : '0',
      }}
    >
      <div style={{ fontSize: '18px', opacity: 0.8 }}>🫘</div>
    </div>
  );
};
