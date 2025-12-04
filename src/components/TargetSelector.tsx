import { Player, Card } from '../types/game';

interface TargetSelectorProps {
  card: Card;
  validTargets: Player[];
  onSelect: (targetId: string) => void;
  onCancel: () => void;
}

export const TargetSelector = ({ card, validTargets, onSelect, onCancel }: TargetSelectorProps) => {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.85)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 500,
    }}>
      <div style={{
        background: 'linear-gradient(180deg, rgba(26, 26, 46, 0.95), rgba(15, 52, 96, 0.95))',
        borderRadius: '20px',
        padding: '28px 36px',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        maxWidth: '450px',
        textAlign: 'center',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
      }}>
        <div style={{ fontSize: '32px', marginBottom: '12px' }}>{card.emoji}</div>
        <div style={{ 
          fontSize: '20px', 
          fontWeight: 'bold', 
          color: '#ff6b35',
          marginBottom: '8px',
        }}>
          Select a Target
        </div>
        <div style={{ 
          fontSize: '14px', 
          color: 'rgba(255, 255, 255, 0.6)',
          marginBottom: '24px',
        }}>
          Choose who to hit with {card.name}
        </div>
        
        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {validTargets.map(target => (
            <button
              key={target.id}
              onClick={() => onSelect(target.id)}
              style={{
                background: 'rgba(231, 76, 60, 0.2)',
                border: '2px solid rgba(231, 76, 60, 0.5)',
                borderRadius: '14px',
                padding: '14px 20px',
                color: 'white',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s ease',
                minWidth: '100px',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.background = 'rgba(231, 76, 60, 0.4)';
                e.currentTarget.style.borderColor = 'rgba(231, 76, 60, 0.8)';
                e.currentTarget.style.boxShadow = '0 8px 20px rgba(231, 76, 60, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.background = 'rgba(231, 76, 60, 0.2)';
                e.currentTarget.style.borderColor = 'rgba(231, 76, 60, 0.5)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <span style={{ fontSize: '36px' }}>{target.avatar}</span>
              <span style={{ fontSize: '13px' }}>{target.name}</span>
              <span style={{ 
                fontSize: '11px', 
                color: '#ff6b35',
                background: 'rgba(255, 107, 53, 0.2)',
                padding: '2px 8px',
                borderRadius: '8px',
              }}>
                {target.beans} beans
              </span>
            </button>
          ))}
        </div>

        <button
          onClick={onCancel}
          style={{
            marginTop: '24px',
            background: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '10px',
            padding: '10px 28px',
            color: 'rgba(255, 255, 255, 0.7)',
            cursor: 'pointer',
            fontSize: '14px',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
