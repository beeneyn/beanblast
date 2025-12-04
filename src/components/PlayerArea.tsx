import { Player, FloatingText } from '../types/game';
import { BeanContainer } from './BeanContainer';
import { CardBack } from './Card';

interface PlayerAreaProps {
  player: Player;
  isCurrentPlayer: boolean;
  floatingTexts: FloatingText[];
  onClick?: () => void;
  isSelectable?: boolean;
  totalPlayers: number;
}

export const PlayerArea = ({ 
  player, 
  isCurrentPlayer, 
  floatingTexts,
  onClick,
  isSelectable,
  totalPlayers,
}: PlayerAreaProps) => {
  const playerFloats = floatingTexts.filter(f => f.playerId === player.id);
  const isTwoPlayerGame = totalPlayers === 2;
  const showCardsOutside = isTwoPlayerGame && player.hand.length > 0;

  const statusColors = {
    alive: '#4ade80',
    ghost: '#a78bfa',
    eliminated: '#6b7280',
  };

  const statusEmoji = {
    alive: '',
    ghost: ' 👻',
    eliminated: ' ☠️',
  };

  const cardPreview = player.hand.length > 0 && (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center',
      alignItems: 'center',
      gap: '2px',
    }}>
      {player.hand.slice(0, isTwoPlayerGame ? 6 : 4).map((_, i) => (
        <CardBack 
          key={i} 
          index={i} 
          totalCards={Math.min(player.hand.length, isTwoPlayerGame ? 6 : 4)} 
          size={isTwoPlayerGame ? 'medium' : 'small'}
        />
      ))}
      {player.hand.length > (isTwoPlayerGame ? 6 : 4) && (
        <span style={{ 
          fontSize: isTwoPlayerGame ? '13px' : '11px', 
          color: 'rgba(255, 255, 255, 0.6)',
          marginLeft: '6px',
          alignSelf: 'center',
          fontWeight: '500',
        }}>
          +{player.hand.length - (isTwoPlayerGame ? 6 : 4)}
        </span>
      )}
    </div>
  );

  const playerBox = (
    <div
      onClick={isSelectable ? onClick : undefined}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '14px 18px',
        background: isCurrentPlayer 
          ? 'rgba(255, 107, 53, 0.15)' 
          : 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(10px)',
        borderRadius: '16px',
        border: isCurrentPlayer 
          ? '2px solid rgba(255, 107, 53, 0.6)' 
          : isSelectable 
            ? '2px solid rgba(231, 76, 60, 0.8)'
            : '1px solid rgba(255, 255, 255, 0.1)',
        position: 'relative',
        minWidth: '130px',
        cursor: isSelectable ? 'pointer' : 'default',
        transition: 'all 0.25s ease',
        opacity: player.status === 'eliminated' ? 0.5 : 1,
        filter: player.status === 'ghost' ? 'saturate(0.7)' : 'none',
        boxShadow: isCurrentPlayer 
          ? '0 0 20px rgba(255, 107, 53, 0.2)' 
          : 'none',
      }}
      onMouseEnter={(e) => {
        if (isSelectable) {
          e.currentTarget.style.transform = 'scale(1.05)';
          e.currentTarget.style.borderColor = 'rgba(231, 76, 60, 1)';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
        if (isSelectable) {
          e.currentTarget.style.borderColor = 'rgba(231, 76, 60, 0.8)';
        }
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
            fontSize: '22px',
            fontWeight: 'bold',
            color: float.color,
            textShadow: '0 2px 8px rgba(0,0,0,0.8)',
            animation: 'floatUp 1.5s ease-out forwards',
            pointerEvents: 'none',
            zIndex: 10,
          }}
        >
          {float.text}
        </div>
      ))}

      <div style={{ 
        fontSize: '36px',
        filter: player.status === 'eliminated' ? 'grayscale(1)' : 
               player.status === 'ghost' ? 'opacity(0.6)' : 'none',
        marginBottom: '4px',
      }}>
        {player.avatar}
      </div>

      <div style={{ 
        fontSize: '13px', 
        fontWeight: '600',
        color: 'rgba(255, 255, 255, 0.9)',
        letterSpacing: '0.5px',
      }}>
        {player.name}{statusEmoji[player.status]}
      </div>

      <div style={{
        fontSize: '9px',
        color: statusColors[player.status],
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        marginTop: '2px',
        padding: '2px 8px',
        background: `${statusColors[player.status]}20`,
        borderRadius: '10px',
      }}>
        {player.status}
      </div>

      <div style={{ marginTop: '10px' }}>
        <BeanContainer 
          type="plate" 
          beans={player.beans} 
          label="Stash" 
          size="small" 
        />
      </div>

      {!isTwoPlayerGame && cardPreview && (
        <div style={{ marginTop: '10px' }}>
          {cardPreview}
        </div>
      )}
    </div>
  );

  if (showCardsOutside) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
      }}>
        {cardPreview}
        {playerBox}
        {cardPreview}
      </div>
    );
  }

  return playerBox;
};
