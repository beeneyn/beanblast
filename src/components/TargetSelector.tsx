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
      background: 'rgba(0, 0, 0, 0.8)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 500,
    }}>
      <div style={{
        background: 'linear-gradient(180deg, #4a3728, #2c1810)',
        borderRadius: '20px',
        padding: '24px',
        border: '4px solid #8b5a2b',
        maxWidth: '400px',
        textAlign: 'center',
      }}>
        <div style={{ fontSize: '24px', marginBottom: '8px' }}>{card.emoji}</div>
        <div style={{ 
          fontSize: '18px', 
          fontWeight: 'bold', 
          color: '#f5deb3',
          marginBottom: '16px',
        }}>
          Select a Target for {card.name}
        </div>
        
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {validTargets.map(target => (
            <button
              key={target.id}
              onClick={() => onSelect(target.id)}
              style={{
                background: 'linear-gradient(145deg, #e74c3c, #c0392b)',
                border: 'none',
                borderRadius: '12px',
                padding: '12px 20px',
                color: 'white',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                transition: 'transform 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              <span style={{ fontSize: '32px' }}>{target.avatar}</span>
              <span>{target.name}</span>
              <span style={{ fontSize: '12px', opacity: 0.8 }}>{target.beans} beans</span>
            </button>
          ))}
        </div>

        <button
          onClick={onCancel}
          style={{
            marginTop: '20px',
            background: 'rgba(255, 255, 255, 0.1)',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            borderRadius: '8px',
            padding: '8px 24px',
            color: '#f5deb3',
            cursor: 'pointer',
            fontSize: '14px',
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
