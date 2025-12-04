import { Card as CardType } from '../types/game';

interface CardProps {
  card: CardType;
  onClick?: () => void;
  disabled?: boolean;
  isBack?: boolean;
  rotation?: number;
  index?: number;
  totalCards?: number;
}

export const Card = ({ card, onClick, disabled, isBack, rotation = 0, index = 0, totalCards = 1 }: CardProps) => {
  const typeColors: Record<string, { bg: string; border: string; glow: string }> = {
    attack: { bg: 'linear-gradient(145deg, #e74c3c, #c0392b)', border: '#ff6b6b', glow: 'rgba(231, 76, 60, 0.4)' },
    steal: { bg: 'linear-gradient(145deg, #f39c12, #d68910)', border: '#ffd93d', glow: 'rgba(243, 156, 18, 0.4)' },
    healing: { bg: 'linear-gradient(145deg, #27ae60, #1e8449)', border: '#6bcf7f', glow: 'rgba(39, 174, 96, 0.4)' },
    defense: { bg: 'linear-gradient(145deg, #3498db, #2980b9)', border: '#74b9ff', glow: 'rgba(52, 152, 219, 0.4)' },
    special: { bg: 'linear-gradient(145deg, #9b59b6, #8e44ad)', border: '#c39bd3', glow: 'rgba(155, 89, 182, 0.4)' },
  };

  const colors = typeColors[card.type] || typeColors.attack;
  
  const centerIndex = (totalCards - 1) / 2;
  const offset = index - centerIndex;
  const maxAngle = Math.min(totalCards * 3, 30);
  const fanAngle = totalCards > 1 ? offset * (maxAngle / Math.max(totalCards - 1, 1)) : 0;
  const finalRotation = rotation + fanAngle;
  
  const curveHeight = Math.pow(Math.abs(offset), 1.5) * 8;
  const horizontalSpread = offset * (totalCards > 10 ? 45 : 55);

  if (isBack) {
    return (
      <div
        style={{
          width: '70px',
          height: '100px',
          background: 'linear-gradient(145deg, #2c3e50, #1a252f)',
          borderRadius: '10px',
          border: '2px solid #4a6278',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 8px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
          transform: `rotate(${finalRotation}deg) translateY(${curveHeight}px)`,
          transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      >
        <div style={{ fontSize: '28px', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}>🫘</div>
      </div>
    );
  }

  return (
    <div
      onClick={disabled ? undefined : onClick}
      style={{
        width: '90px',
        height: '130px',
        background: colors.bg,
        borderRadius: '12px',
        border: `2px solid ${colors.border}`,
        display: 'flex',
        flexDirection: 'column',
        padding: '8px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        boxShadow: `0 4px 12px rgba(0,0,0,0.4), 0 0 20px ${disabled ? 'transparent' : colors.glow}`,
        transform: `translateX(${horizontalSpread}px) rotate(${finalRotation}deg) translateY(${curveHeight}px)`,
        transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
        color: 'white',
        position: 'absolute',
        left: '50%',
        marginLeft: '-45px',
        zIndex: index + 1,
        transformOrigin: 'center bottom',
        filter: disabled ? 'grayscale(30%)' : 'none',
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = `translateX(${horizontalSpread}px) rotate(0deg) translateY(-30px) scale(1.15)`;
          e.currentTarget.style.boxShadow = `0 12px 30px rgba(0,0,0,0.5), 0 0 30px ${colors.glow}`;
          e.currentTarget.style.zIndex = '100';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = `translateX(${horizontalSpread}px) rotate(${finalRotation}deg) translateY(${curveHeight}px)`;
        e.currentTarget.style.boxShadow = `0 4px 12px rgba(0,0,0,0.4), 0 0 20px ${disabled ? 'transparent' : colors.glow}`;
        e.currentTarget.style.zIndex = String(index + 1);
      }}
    >
      <div style={{ 
        fontSize: '26px', 
        textAlign: 'center',
        filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.3))',
      }}>{card.emoji}</div>
      <div style={{ 
        fontSize: '10px', 
        fontWeight: 'bold', 
        textAlign: 'center',
        marginTop: '2px',
        textShadow: '0 1px 2px rgba(0,0,0,0.5)',
        letterSpacing: '0.3px',
      }}>
        {card.name}
      </div>
      <div style={{ 
        fontSize: '8px', 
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
        top: '4px',
        right: '5px',
        fontSize: '9px',
        fontWeight: 'bold',
        background: 'rgba(0,0,0,0.4)',
        borderRadius: '6px',
        padding: '2px 5px',
        backdropFilter: 'blur(4px)',
      }}>
        {card.actionCost}⚡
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
        width: '50px',
        height: '72px',
        background: 'linear-gradient(145deg, #34495e, #2c3e50)',
        borderRadius: '6px',
        border: '2px solid #4a6278',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 3px 6px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
        transform: `rotate(${finalRotation}deg)`,
        transition: 'transform 0.2s',
        marginLeft: index > 0 ? '-25px' : '0',
      }}
    >
      <div style={{ fontSize: '20px', opacity: 0.8 }}>🫘</div>
    </div>
  );
};
