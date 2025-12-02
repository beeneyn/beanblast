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
  const typeColors: Record<string, { bg: string; border: string }> = {
    attack: { bg: 'linear-gradient(145deg, #e74c3c, #c0392b)', border: '#c0392b' },
    steal: { bg: 'linear-gradient(145deg, #f39c12, #d68910)', border: '#d68910' },
    healing: { bg: 'linear-gradient(145deg, #27ae60, #1e8449)', border: '#1e8449' },
    defense: { bg: 'linear-gradient(145deg, #3498db, #2980b9)', border: '#2980b9' },
    special: { bg: 'linear-gradient(145deg, #9b59b6, #8e44ad)', border: '#8e44ad' },
  };

  const colors = typeColors[card.type] || typeColors.attack;
  const fanAngle = totalCards > 1 ? (index - (totalCards - 1) / 2) * 8 : 0;
  const finalRotation = rotation + fanAngle;
  const yOffset = Math.abs(fanAngle) * 0.5;

  if (isBack) {
    return (
      <div
        style={{
          width: '80px',
          height: '120px',
          background: 'linear-gradient(145deg, #2c3e50, #1a252f)',
          borderRadius: '10px',
          border: '3px solid #34495e',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 8px rgba(0,0,0,0.3)',
          transform: `rotate(${finalRotation}deg) translateY(${yOffset}px)`,
          transition: 'transform 0.2s',
        }}
      >
        <div style={{ fontSize: '32px' }}>🫘</div>
      </div>
    );
  }

  return (
    <div
      onClick={disabled ? undefined : onClick}
      style={{
        width: '100px',
        height: '140px',
        background: colors.bg,
        borderRadius: '12px',
        border: `3px solid ${colors.border}`,
        display: 'flex',
        flexDirection: 'column',
        padding: '8px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
        transform: `rotate(${finalRotation}deg) translateY(${yOffset}px)`,
        transition: 'transform 0.2s, box-shadow 0.2s',
        color: 'white',
        position: 'relative',
        flexShrink: 0,
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = `rotate(${finalRotation}deg) translateY(${yOffset - 10}px) scale(1.1)`;
          e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.5)';
          e.currentTarget.style.zIndex = '100';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = `rotate(${finalRotation}deg) translateY(${yOffset}px)`;
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.4)';
        e.currentTarget.style.zIndex = '1';
      }}
    >
      <div style={{ fontSize: '28px', textAlign: 'center' }}>{card.emoji}</div>
      <div style={{ 
        fontSize: '11px', 
        fontWeight: 'bold', 
        textAlign: 'center',
        marginTop: '4px',
        textShadow: '0 1px 2px rgba(0,0,0,0.5)',
      }}>
        {card.name}
      </div>
      <div style={{ 
        fontSize: '9px', 
        textAlign: 'center',
        marginTop: 'auto',
        opacity: 0.9,
        lineHeight: 1.2,
      }}>
        {card.description}
      </div>
      <div style={{
        position: 'absolute',
        top: '4px',
        right: '6px',
        fontSize: '10px',
        background: 'rgba(0,0,0,0.3)',
        borderRadius: '4px',
        padding: '2px 4px',
      }}>
        {card.actionCost}⚡
      </div>
    </div>
  );
};

export const CardBack = ({ rotation = 0, index = 0, totalCards = 1 }: { rotation?: number; index?: number; totalCards?: number }) => {
  const fanAngle = totalCards > 1 ? (index - (totalCards - 1) / 2) * 6 : 0;
  const finalRotation = rotation + fanAngle;
  
  return (
    <div
      style={{
        width: '60px',
        height: '85px',
        background: 'linear-gradient(145deg, #2c3e50, #1a252f)',
        borderRadius: '8px',
        border: '2px solid #34495e',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 3px 6px rgba(0,0,0,0.3)',
        transform: `rotate(${finalRotation}deg)`,
        transition: 'transform 0.2s',
        marginLeft: index > 0 ? '-30px' : '0',
      }}
    >
      <div style={{ fontSize: '24px' }}>🫘</div>
    </div>
  );
};
