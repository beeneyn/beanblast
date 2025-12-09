import { Player } from '../types/game';
import { SuddenDeathCard } from '../data/cards';

interface SuddenDeathProps {
  players: Player[];
  localPlayerId?: string;
  suddenDeathHands: { [playerId: string]: SuddenDeathCard[] };
  selectedCard: SuddenDeathCard | null;
  suddenDeathPlays: { [playerId: string]: SuddenDeathCard };
  onSelectCard: (card: SuddenDeathCard) => void;
  onPlayCard: () => void;
  onReveal: () => void;
}

export default function SuddenDeath({
  players,
  localPlayerId,
  suddenDeathHands,
  selectedCard,
  suddenDeathPlays,
  onSelectCard,
  onPlayCard,
  onReveal,
}: SuddenDeathProps) {
  const localPlayer = localPlayerId 
    ? players.find(p => p.id === localPlayerId) 
    : players.find(p => p.isHuman);
  const localHand = localPlayer ? suddenDeathHands[localPlayer.id] || [] : [];
  const localHasPlayed = localPlayer ? !!suddenDeathPlays[localPlayer.id] : false;
  
  // Get cards already played by other players (to disable them)
  const usedValues = new Set(
    Object.entries(suddenDeathPlays)
      .filter(([playerId]) => playerId !== localPlayer?.id)
      .map(([, card]) => card.value)
  );
  
  // Filter available cards (exclude cards with values already played by others)
  const availableCards = localHand.filter(card => !usedValues.has(card.value));
  
  const alivePlayers = players.filter(p => p.status !== 'eliminated');
  const allPlayed = alivePlayers.every(p => suddenDeathPlays[p.id]);
  
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'linear-gradient(135deg, #1a0a0a 0%, #2d1515 50%, #1a0a0a 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px',
    }}>
      <div style={{
        textAlign: 'center',
        marginBottom: '30px',
      }}>
        <h1 style={{
          fontSize: '3rem',
          color: '#ff4444',
          textShadow: '0 0 20px rgba(255, 68, 68, 0.8), 0 0 40px rgba(255, 68, 68, 0.6)',
          fontWeight: 'bold',
          marginBottom: '10px',
          animation: 'pulse 1.5s ease-in-out infinite',
        }}>
          ⚔️ SUDDEN DEATH ⚔️
        </h1>
        <p style={{
          color: '#ff9999',
          fontSize: '1.2rem',
          marginBottom: '5px',
        }}>
          Everyone has 1 bean remaining!
        </p>
        <p style={{
          color: '#ccaaaa',
          fontSize: '1rem',
        }}>
          Pick a number - a random winning number will be drawn!
        </p>
        <p style={{
          color: '#aa8888',
          fontSize: '0.9rem',
          marginTop: '5px',
        }}>
          Each number can only be picked by one player.
        </p>
      </div>

      <div style={{
        display: 'flex',
        gap: '20px',
        marginBottom: '30px',
        flexWrap: 'wrap',
        justifyContent: 'center',
      }}>
        {alivePlayers.map(player => (
          <div key={player.id} style={{
            background: suddenDeathPlays[player.id] ? 'rgba(68, 255, 68, 0.2)' : 'rgba(0, 0, 0, 0.4)',
            border: suddenDeathPlays[player.id] ? '2px solid #44ff44' : '2px solid #444',
            borderRadius: '10px',
            padding: '15px 25px',
            textAlign: 'center',
            minWidth: '120px',
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '5px' }}>{player.avatar}</div>
            <div style={{ color: '#fff', fontWeight: 'bold' }}>{player.name}</div>
            <div style={{
              color: suddenDeathPlays[player.id] ? '#44ff44' : '#888',
              fontSize: '0.9rem',
              marginTop: '5px',
            }}>
              {suddenDeathPlays[player.id] ? '✓ Card Locked' : 'Choosing...'}
            </div>
          </div>
        ))}
      </div>

      {!localHasPlayed && availableCards.length > 0 && (
        <>
          <div style={{
            color: '#fff',
            fontSize: '1.1rem',
            marginBottom: '15px',
          }}>
            Your Cards (click to select):
          </div>
          <div style={{
            display: 'flex',
            gap: '10px',
            flexWrap: 'wrap',
            justifyContent: 'center',
            marginBottom: '20px',
            maxWidth: '600px',
          }}>
            {availableCards.map(card => (
              <button
                key={card.id}
                onClick={() => onSelectCard(card)}
                style={{
                  width: '60px',
                  height: '80px',
                  borderRadius: '8px',
                  border: selectedCard?.id === card.id ? '3px solid #ff4444' : '2px solid #666',
                  background: selectedCard?.id === card.id 
                    ? 'linear-gradient(135deg, #ff4444 0%, #cc2222 100%)'
                    : 'linear-gradient(135deg, #3d3d3d 0%, #2a2a2a 100%)',
                  color: '#fff',
                  fontSize: '1.8rem',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  transform: selectedCard?.id === card.id ? 'scale(1.1)' : 'scale(1)',
                  boxShadow: selectedCard?.id === card.id 
                    ? '0 0 20px rgba(255, 68, 68, 0.6)'
                    : '0 4px 8px rgba(0, 0, 0, 0.3)',
                }}
              >
                {card.value}
              </button>
            ))}
          </div>

          {selectedCard && (
            <button
              onClick={onPlayCard}
              style={{
                background: 'linear-gradient(135deg, #44ff44 0%, #22aa22 100%)',
                color: '#000',
                border: 'none',
                borderRadius: '10px',
                padding: '15px 40px',
                fontSize: '1.2rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                boxShadow: '0 0 20px rgba(68, 255, 68, 0.5)',
              }}
            >
              Lock In Card #{selectedCard.value}
            </button>
          )}
        </>
      )}

      {localHasPlayed && !allPlayed && (
        <div style={{
          color: '#88ff88',
          fontSize: '1.2rem',
          padding: '20px',
          background: 'rgba(68, 255, 68, 0.1)',
          borderRadius: '10px',
          border: '2px solid #44ff44',
        }}>
          ✓ Card locked in! Waiting for other players...
        </div>
      )}

      {allPlayed && (
        <button
          onClick={onReveal}
          style={{
            background: 'linear-gradient(135deg, #ff9900 0%, #ff6600 100%)',
            color: '#fff',
            border: 'none',
            borderRadius: '10px',
            padding: '20px 50px',
            fontSize: '1.5rem',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: '0 0 30px rgba(255, 153, 0, 0.6)',
            animation: 'pulse 1s ease-in-out infinite',
          }}
        >
          🎴 REVEAL ALL CARDS 🎴
        </button>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.02); }
        }
      `}</style>
    </div>
  );
}
