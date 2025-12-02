import { Player, FloatingText } from '../types/game';
import { BeanContainer, BeanDisplay } from './BeanContainer';
import { CardBack } from './Card';

interface PlayerAreaProps {
  player: Player;
  isCurrentPlayer: boolean;
  floatingTexts: FloatingText[];
  onClick?: () => void;
  isSelectable?: boolean;
}

export const PlayerArea = ({ 
  player, 
  isCurrentPlayer, 
  floatingTexts,
  onClick,
  isSelectable,
}: PlayerAreaProps) => {
  const playerFloats = floatingTexts.filter(f => f.playerId === player.id);

  const statusColors = {
    alive: '#27ae60',
    ghost: '#9b59b6',
    eliminated: '#7f8c8d',
  };

  const statusEmoji = {
    alive: '',
    ghost: ' 👻',
    eliminated: ' ☠️',
  };

  return (
    <div
      onClick={isSelectable ? onClick : undefined}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '12px',
        background: isCurrentPlayer 
          ? 'rgba(241, 196, 15, 0.2)' 
          : 'rgba(0, 0, 0, 0.2)',
        borderRadius: '16px',
        border: isCurrentPlayer 
          ? '3px solid #f1c40f' 
          : isSelectable 
            ? '3px solid #e74c3c'
            : '2px solid rgba(255, 255, 255, 0.1)',
        position: 'relative',
        minWidth: '140px',
        cursor: isSelectable ? 'pointer' : 'default',
        transition: 'transform 0.2s, border-color 0.2s',
        opacity: player.status === 'eliminated' ? 0.5 : 1,
        filter: player.status === 'ghost' ? 'grayscale(0.3)' : 'none',
      }}
      onMouseEnter={(e) => {
        if (isSelectable) {
          e.currentTarget.style.transform = 'scale(1.05)';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
      }}
    >
      {playerFloats.map(float => (
        <div
          key={float.id}
          style={{
            position: 'absolute',
            top: '-20px',
            left: '50%',
            transform: 'translateX(-50%)',
            fontSize: '24px',
            fontWeight: 'bold',
            color: float.color,
            textShadow: '0 2px 4px rgba(0,0,0,0.8)',
            animation: 'floatUp 1.5s ease-out forwards',
            pointerEvents: 'none',
          }}
        >
          {float.text}
        </div>
      ))}

      <div style={{ 
        fontSize: '40px',
        filter: player.status === 'eliminated' ? 'grayscale(1)' : 
               player.status === 'ghost' ? 'opacity(0.6)' : 'none',
      }}>
        {player.avatar}
      </div>

      <div style={{ 
        fontSize: '14px', 
        fontWeight: 'bold',
        color: '#f5deb3',
        marginTop: '4px',
      }}>
        {player.name}{statusEmoji[player.status]}
      </div>

      <div style={{
        fontSize: '10px',
        color: statusColors[player.status],
        fontWeight: 'bold',
        textTransform: 'uppercase',
      }}>
        {player.status}
      </div>

      <div style={{ marginTop: '8px' }}>
        <BeanContainer 
          type="plate" 
          beans={player.beans} 
          label="Stash" 
          size="small" 
        />
      </div>

      {!player.isHuman && player.hand.length > 0 && (
        <div style={{ 
          display: 'flex', 
          marginTop: '8px',
          justifyContent: 'center',
        }}>
          {player.hand.slice(0, 5).map((_, i) => (
            <CardBack 
              key={i} 
              index={i} 
              totalCards={Math.min(player.hand.length, 5)} 
            />
          ))}
          {player.hand.length > 5 && (
            <span style={{ 
              fontSize: '12px', 
              color: '#f5deb3',
              marginLeft: '8px',
              alignSelf: 'center',
            }}>
              +{player.hand.length - 5}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
