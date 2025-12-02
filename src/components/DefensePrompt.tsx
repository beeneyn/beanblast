import { Player, Card } from '../types/game';
import { Card as CardComponent } from './Card';

interface DefensePromptProps {
  attacker: Player;
  target: Player;
  attackCard: Card;
  defenseCards: Card[];
  onDefend: (card: Card) => void;
  onSkip: () => void;
}

export const DefensePrompt = ({ 
  attacker, 
  target,
  attackCard, 
  defenseCards, 
  onDefend, 
  onSkip 
}: DefensePromptProps) => {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.85)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 600,
    }}>
      <div style={{
        background: 'linear-gradient(180deg, #4a3728, #2c1810)',
        borderRadius: '20px',
        padding: '32px',
        border: '4px solid #8b5a2b',
        maxWidth: '500px',
        textAlign: 'center',
      }}>
        <div style={{ 
          fontSize: '28px', 
          fontWeight: 'bold', 
          color: '#e74c3c',
          marginBottom: '16px',
        }}>
          Incoming Attack!
        </div>
        
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          marginBottom: '24px',
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px' }}>{attacker.avatar}</div>
            <div style={{ color: '#f5deb3', fontSize: '14px' }}>{attacker.name}</div>
          </div>
          <div style={{ fontSize: '32px' }}>➡️</div>
          <div style={{
            padding: '8px',
            background: 'rgba(231, 76, 60, 0.3)',
            borderRadius: '12px',
          }}>
            <CardComponent card={attackCard} disabled />
          </div>
          <div style={{ fontSize: '32px' }}>➡️</div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px' }}>{target.avatar}</div>
            <div style={{ color: '#f5deb3', fontSize: '14px' }}>{target.name}</div>
          </div>
        </div>

        <div style={{ 
          color: '#f5deb3', 
          fontSize: '16px',
          marginBottom: '24px',
        }}>
          You have {defenseCards.length} defense card(s). Play one to block?
        </div>
        
        <div style={{ 
          display: 'flex', 
          gap: '12px', 
          flexWrap: 'wrap', 
          justifyContent: 'center',
          marginBottom: '20px',
        }}>
          {defenseCards.map(card => (
            <div key={card.id} onClick={() => onDefend(card)}>
              <CardComponent card={card} onClick={() => onDefend(card)} />
            </div>
          ))}
        </div>

        <button
          onClick={onSkip}
          style={{
            background: 'rgba(231, 76, 60, 0.3)',
            border: '2px solid #e74c3c',
            borderRadius: '12px',
            padding: '12px 32px',
            color: '#f5deb3',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer',
            transition: 'background 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(231, 76, 60, 0.5)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(231, 76, 60, 0.3)';
          }}
        >
          Take the Hit ({attackCard.effect.damage} damage)
        </button>
      </div>
    </div>
  );
};
