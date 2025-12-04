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
      background: 'rgba(0, 0, 0, 0.9)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 600,
    }}>
      <div style={{
        background: 'linear-gradient(180deg, rgba(26, 26, 46, 0.98), rgba(15, 52, 96, 0.98))',
        borderRadius: '24px',
        padding: '32px 40px',
        border: '2px solid rgba(231, 76, 60, 0.4)',
        maxWidth: '550px',
        textAlign: 'center',
        boxShadow: '0 0 60px rgba(231, 76, 60, 0.2), 0 20px 60px rgba(0, 0, 0, 0.5)',
      }}>
        <div style={{ 
          fontSize: '26px', 
          fontWeight: 'bold', 
          color: '#e74c3c',
          marginBottom: '8px',
          textShadow: '0 0 20px rgba(231, 76, 60, 0.5)',
        }}>
          ⚠️ Incoming Attack!
        </div>
        <div style={{ 
          fontSize: '13px', 
          color: 'rgba(255, 255, 255, 0.5)',
          marginBottom: '24px',
        }}>
          You're under attack! Defend or take the damage.
        </div>
        
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '20px',
          marginBottom: '28px',
          padding: '16px',
          background: 'rgba(0, 0, 0, 0.3)',
          borderRadius: '16px',
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '44px', marginBottom: '4px' }}>{attacker.avatar}</div>
            <div style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '12px', fontWeight: '600' }}>{attacker.name}</div>
          </div>
          <div style={{ 
            fontSize: '20px',
            color: '#e74c3c',
          }}>→</div>
          <div style={{
            padding: '8px',
            background: 'rgba(231, 76, 60, 0.15)',
            borderRadius: '12px',
            border: '1px solid rgba(231, 76, 60, 0.3)',
            position: 'relative',
          }}>
            <CardComponent card={attackCard} disabled />
          </div>
          <div style={{ 
            fontSize: '20px',
            color: '#e74c3c',
          }}>→</div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '44px', marginBottom: '4px' }}>{target.avatar}</div>
            <div style={{ color: '#ff6b35', fontSize: '12px', fontWeight: '600' }}>{target.name}</div>
          </div>
        </div>

        <div style={{ 
          color: 'rgba(255, 255, 255, 0.7)', 
          fontSize: '14px',
          marginBottom: '20px',
        }}>
          You have <span style={{ color: '#3498db', fontWeight: 'bold' }}>{defenseCards.length}</span> defense card(s). Play one to block?
        </div>
        
        <div style={{ 
          display: 'flex', 
          gap: '14px', 
          flexWrap: 'wrap', 
          justifyContent: 'center',
          marginBottom: '24px',
          position: 'relative',
          minHeight: defenseCards.length > 0 ? '160px' : '0',
        }}>
          {defenseCards.map((card, index) => (
            <div 
              key={card.id} 
              style={{
                position: 'relative',
                cursor: 'pointer',
                transition: 'transform 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-10px) scale(1.05)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0) scale(1)';
              }}
            >
              <CardComponent card={card} onClick={() => onDefend(card)} />
            </div>
          ))}
        </div>

        <button
          onClick={onSkip}
          style={{
            background: 'linear-gradient(145deg, rgba(231, 76, 60, 0.3), rgba(192, 57, 43, 0.3))',
            border: '2px solid rgba(231, 76, 60, 0.6)',
            borderRadius: '12px',
            padding: '14px 36px',
            color: 'white',
            fontSize: '15px',
            fontWeight: 'bold',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'linear-gradient(145deg, rgba(231, 76, 60, 0.5), rgba(192, 57, 43, 0.5))';
            e.currentTarget.style.boxShadow = '0 0 20px rgba(231, 76, 60, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'linear-gradient(145deg, rgba(231, 76, 60, 0.3), rgba(192, 57, 43, 0.3))';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          Take the Hit ({attackCard.effect.damage || 0} damage)
        </button>
      </div>
    </div>
  );
};
