import { Card as CardType, VisualEffectType } from '../types/game';

export interface CardSkinStyle {
  background?: string;
  backgroundSize?: string;
  animation?: string;
  border?: string;
  boxShadow?: string;
}

interface CardProps {
  card: CardType;
  onClick?: () => void;
  disabled?: boolean;
  isBack?: boolean;
  isFlipped?: boolean;
  isSelected?: boolean;
  isDiscardTarget?: boolean;
  rotation?: number;
  index?: number;
  totalCards?: number;
  skinStyle?: CardSkinStyle | null;
  activeEffects?: VisualEffectType[];
}

const jumbleText = (text: string): string => {
  return text.split('').map(char => {
    if (char === ' ') return ' ';
    if (!/[a-zA-Z]/.test(char)) return char;
    const chars = 'abcdefghijklmnopqrstuvwxyz';
    const isUpper = char === char.toUpperCase();
    const random = chars[Math.floor(Math.random() * chars.length)];
    return isUpper ? random.toUpperCase() : random;
  }).join('');
};

const getArcParams = (totalCards: number) => {
  if (totalCards <= 4) {
    return { maxAngle: 10, radius: 450, cardScale: 1 };
  } else if (totalCards <= 7) {
    return { maxAngle: 15, radius: 420, cardScale: 0.95 };
  } else if (totalCards <= 12) {
    return { maxAngle: 22, radius: 380, cardScale: 0.85 };
  } else if (totalCards <= 18) {
    return { maxAngle: 28, radius: 350, cardScale: 0.75 };
  } else {
    return { maxAngle: 32, radius: 320, cardScale: 0.7 };
  }
};

const getEffectText = (card: CardType): string => {
  const effects: string[] = [];
  const e = card.effect;
  
  if (e.damage) effects.push(`Deals ${e.damage} damage`);
  if (e.heal) effects.push(`Heals ${e.heal} beans`);
  if (e.steal) effects.push(`Steals ${e.steal} bean${e.steal > 1 ? 's' : ''}`);
  if (e.draw) effects.push(`Draw ${e.draw} card${e.draw > 1 ? 's' : ''}`);
  if (e.addToPot) effects.push(`Adds ${e.addToPot} to pot`);
  if (e.halfBeansToPot) effects.push(`Half beans to pot`);
  if (e.takeJackpot) effects.push(`Take the jackpot`);
  if (e.blockAttack) effects.push(`Blocks attacks`);
  if (e.discardRandom) effects.push(`Discards ${e.discardRandom} card`);
  if (e.extraActions) effects.push(`+${e.extraActions} action`);
  if (e.randomAction) effects.push(`Random effect`);
  if (e.instantGhost) effects.push(`Instant ghost`);
  
  return effects.join(' • ') || 'No effect';
};

const getTypeIcon = (type: string): string => {
  switch (type) {
    case 'attack': return '⚔️';
    case 'steal': return '🫳';
    case 'healing': return '💚';
    case 'defense': return '🛡️';
    case 'special': return '✨';
    case 'wildcard': return '🎲';
    default: return '🎴';
  }
};

const getTypeName = (type: string): string => {
  return type.charAt(0).toUpperCase() + type.slice(1);
};

export const Card = ({ card, onClick, disabled, isBack, isFlipped = true, isSelected = false, isDiscardTarget = false, rotation = 0, index = 0, totalCards = 1, skinStyle, activeEffects = [] }: CardProps) => {
  const hasJumble = activeEffects.includes('jumbleLetters');
  const hasHide = activeEffects.includes('hideCards');
  
  const displayName = hasJumble ? jumbleText(card.name) : card.name;
  const displayDescription = hasJumble ? jumbleText(card.description) : card.description;
  
  const effectivelyBack = isBack || hasHide;
  const typeColors: Record<string, { bg: string; border: string; glow: string; accent: string }> = {
    attack: { bg: '#e74c3c', border: '#ff6b6b', glow: 'rgba(231, 76, 60, 0.5)', accent: '#c0392b' },
    steal: { bg: '#f39c12', border: '#ffd93d', glow: 'rgba(243, 156, 18, 0.5)', accent: '#d68910' },
    healing: { bg: '#27ae60', border: '#6bcf7f', glow: 'rgba(39, 174, 96, 0.5)', accent: '#1e8449' },
    defense: { bg: '#3498db', border: '#74b9ff', glow: 'rgba(52, 152, 219, 0.5)', accent: '#2980b9' },
    special: { bg: '#9b59b6', border: '#c39bd3', glow: 'rgba(155, 89, 182, 0.5)', accent: '#8e44ad' },
    wildcard: { bg: '#ff6b6b', border: '#fff', glow: 'rgba(255, 255, 255, 0.6)', accent: '#e74c3c' },
  };

  const colors = typeColors[card.type] || typeColors.attack;
  const isWildcard = card.type === 'wildcard';
  
  const { maxAngle, radius, cardScale } = getArcParams(totalCards);
  
  const angleStep = totalCards > 1 ? (maxAngle * 2) / (totalCards - 1) : 0;
  const cardAngle = totalCards > 1 ? -maxAngle + (index * angleStep) : 0;
  const angleRad = (cardAngle * Math.PI) / 180;
  
  const x = radius * Math.sin(angleRad);
  const y = radius * (1 - Math.cos(angleRad));
  
  const baseWidth = 110 * cardScale;
  const baseHeight = 160 * cardScale;

  const canClick = !disabled && (isFlipped || isDiscardTarget);
  
  const selectedAngle = cardAngle * 0.3;
  const selectedY = y - 50;

  if (effectivelyBack) {
    const defaultBackStyle = {
      background: hasHide ? 'linear-gradient(145deg, #8e44ad, #9b59b6)' : 'linear-gradient(145deg, #2c3e50, #1a252f)',
      border: hasHide ? '3px solid #c39bd3' : '3px solid #4a6278',
      boxShadow: hasHide ? '0 4px 8px rgba(142, 68, 173, 0.5), inset 0 1px 0 rgba(255,255,255,0.2)' : '0 4px 8px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
    };
    
    const backStyle = skinStyle ? {
      background: skinStyle.background || defaultBackStyle.background,
      backgroundSize: skinStyle.backgroundSize,
      animation: skinStyle.animation,
      border: skinStyle.border || defaultBackStyle.border,
      boxShadow: skinStyle.boxShadow || defaultBackStyle.boxShadow,
    } : defaultBackStyle;
    
    return (
      <div
        className={skinStyle?.animation ? 'skin-animated' : ''}
        style={{
          width: `${baseWidth * 0.7}px`,
          height: `${baseHeight * 0.7}px`,
          ...backStyle,
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `translateX(${x}px) translateY(${y}px) rotate(${cardAngle}deg)`,
          transformOrigin: 'center 200%',
          transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
          position: 'absolute',
          left: '50%',
          marginLeft: `${-baseWidth * 0.35}px`,
          zIndex: index,
        }}
      >
        <img src="/favicon.svg" alt="" style={{ width: `${45 * cardScale}px`, height: `${45 * cardScale}px`, filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }} />
      </div>
    );
  }

  return (
    <div
      className={canClick && !isSelected ? 'card-group' : ''}
      onClick={canClick ? onClick : undefined}
      style={{
        position: 'absolute',
        left: '50%',
        marginLeft: `${-baseWidth / 2}px`,
        width: `${baseWidth}px`,
        height: `${baseHeight}px`,
        transform: isSelected
          ? `translateX(${x}px) translateY(${selectedY}px) rotate(${selectedAngle}deg) scale(1.15)`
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
          className={`card-hover-target ${isWildcard ? 'wildcard-card' : ''}`}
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
            borderRadius: '14px',
            border: isSelected ? `3px solid #fff` : `3px solid ${isWildcard ? '#fff' : colors.accent}`,
            display: 'flex',
            flexDirection: 'column',
            padding: `${8 * cardScale}px`,
            opacity: disabled ? 0.5 : 1,
            boxShadow: isDiscardTarget
              ? `0 15px 35px rgba(0,0,0,0.5), 0 0 25px rgba(231, 76, 60, 0.8), 0 0 0 3px #e74c3c`
              : isSelected 
                ? `0 15px 35px rgba(0,0,0,0.5), 0 0 30px ${colors.glow}, 0 0 0 2px rgba(255,255,255,0.3)`
                : isWildcard && !disabled
                  ? undefined
                  : `0 6px 16px rgba(0,0,0,0.4), 0 0 20px ${disabled ? 'transparent' : colors.glow}`,
            color: 'white',
            filter: disabled ? 'grayscale(30%)' : 'none',
            transition: 'transform 0.2s ease-out, box-shadow 0.25s ease-out, border 0.25s ease-out',
            overflow: 'hidden',
          }}
        >
          <div style={{ 
            fontSize: `${11 * cardScale}px`, 
            fontWeight: 'bold',
            textAlign: 'left',
            textShadow: '0 1px 3px rgba(0,0,0,0.4)',
            letterSpacing: '0.5px',
            marginBottom: `${4 * cardScale}px`,
            color: hasJumble ? '#ff69b4' : 'white',
          }}>
            {displayName}
          </div>

          <div style={{
            background: 'rgba(255, 255, 255, 0.15)',
            border: `2px solid ${colors.accent}`,
            borderRadius: `${8 * cardScale}px`,
            flex: '0 0 auto',
            height: `${55 * cardScale}px`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: `${6 * cardScale}px`,
            backdropFilter: 'blur(4px)',
          }}>
            <div style={{ 
              fontSize: `${32 * cardScale}px`,
              filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
            }}>
              {card.emoji}
            </div>
          </div>

          <div style={{ 
            fontSize: `${8 * cardScale}px`, 
            textAlign: 'center',
            opacity: 0.9,
            fontStyle: 'italic',
            marginBottom: `${4 * cardScale}px`,
            lineHeight: 1.2,
            textShadow: '0 1px 2px rgba(0,0,0,0.3)',
            color: hasJumble ? '#ff69b4' : 'white',
          }}>
            {displayDescription}
          </div>

          <div style={{ 
            fontSize: `${7 * cardScale}px`, 
            textAlign: 'center',
            fontWeight: '600',
            background: 'rgba(0,0,0,0.25)',
            borderRadius: `${4 * cardScale}px`,
            padding: `${3 * cardScale}px ${5 * cardScale}px`,
            marginBottom: `${6 * cardScale}px`,
            lineHeight: 1.3,
          }}>
            {getEffectText(card)}
          </div>

          <div style={{
            marginTop: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <div style={{
              fontSize: `${9 * cardScale}px`,
              fontWeight: 'bold',
              textTransform: 'capitalize',
              letterSpacing: '0.5px',
              textShadow: '0 1px 2px rgba(0,0,0,0.4)',
            }}>
              {getTypeName(card.type)}
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: `${4 * cardScale}px`,
            }}>
              <div style={{
                fontSize: `${8 * cardScale}px`,
                fontWeight: 'bold',
                background: 'rgba(0,0,0,0.35)',
                borderRadius: `${4 * cardScale}px`,
                padding: `${2 * cardScale}px ${4 * cardScale}px`,
              }}>
                {card.actionCost}⚡
              </div>
              <div style={{
                fontSize: `${12 * cardScale}px`,
                filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))',
              }}>
                {getTypeIcon(card.type)}
              </div>
            </div>
          </div>
        </div>

        <div
          className={skinStyle?.animation ? 'skin-animated' : ''}
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            background: skinStyle?.background || 'linear-gradient(145deg, #2c3e50, #1a252f)',
            backgroundSize: skinStyle?.backgroundSize,
            borderRadius: '14px',
            border: skinStyle?.border || '3px solid #4a6278',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: skinStyle?.boxShadow || '0 6px 16px rgba(0,0,0,0.4)',
          }}
        >
          <img 
            src="/favicon.svg" 
            alt="" 
            style={{ 
              width: `${55 * cardScale}px`, 
              height: `${55 * cardScale}px`, 
              filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
              marginBottom: '6px',
            }} 
          />
          <div style={{
            width: '60%',
            height: '2px',
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
            margin: '10px 0',
          }} />
          <div style={{
            fontSize: `${8 * cardScale}px`,
            color: 'rgba(255,255,255,0.6)',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            fontWeight: 'bold',
            textShadow: '0 1px 2px rgba(0,0,0,0.5)',
          }}>
            Bean Blast
          </div>
        </div>
      </div>
    </div>
  );
};

interface CardBackProps {
  rotation?: number;
  index?: number;
  totalCards?: number;
  size?: 'small' | 'medium';
  skinStyle?: CardSkinStyle | null;
}

export const CardBack = ({ rotation = 0, index = 0, totalCards = 1, size = 'small', skinStyle }: CardBackProps) => {
  const fanAngle = totalCards > 1 ? (index - (totalCards - 1) / 2) * 5 : 0;
  const finalRotation = rotation + fanAngle;
  
  const sizeStyles = {
    small: { width: 50, height: 75, fontSize: 20, borderRadius: 8, marginLeft: -24 },
    medium: { width: 60, height: 90, fontSize: 24, borderRadius: 9, marginLeft: -30 },
  };
  const s = sizeStyles[size];
  
  const defaultStyle = {
    background: 'linear-gradient(145deg, #34495e, #2c3e50)',
    border: '3px solid #4a6278',
    boxShadow: '0 4px 8px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
  };
  
  return (
    <div
      className={skinStyle?.animation ? 'skin-animated' : ''}
      style={{
        width: `${s.width}px`,
        height: `${s.height}px`,
        background: skinStyle?.background || defaultStyle.background,
        backgroundSize: skinStyle?.backgroundSize,
        borderRadius: `${s.borderRadius}px`,
        border: skinStyle?.border || defaultStyle.border,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: skinStyle?.boxShadow || defaultStyle.boxShadow,
        transform: `rotate(${finalRotation}deg)`,
        transition: 'transform 0.2s',
        marginLeft: index > 0 ? `${s.marginLeft}px` : '0',
      }}
    >
      <img src="/favicon.svg" alt="" style={{ width: `${s.fontSize * 1.8}px`, height: `${s.fontSize * 1.8}px`, opacity: 0.9, filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }} />
    </div>
  );
};
