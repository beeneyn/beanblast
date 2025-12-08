import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { generateEffectDescription, EffectAction } from '../data/effectDsl';

interface PendingCard {
  id: string;
  name: string;
  description: string;
  cardType: string;
  actionCost: number;
  effectDsl: EffectAction[];
  effectCode: string | null;
  useAdvancedCode: boolean;
  creatorId: string;
  createdAt: string;
}

interface AdminReviewProps {
  onClose: () => void;
}

const CARD_TYPES: Record<string, { label: string; color: string }> = {
  attack: { label: 'Attack', color: '#e74c3c' },
  defense: { label: 'Defense', color: '#3498db' },
  healing: { label: 'Healing', color: '#27ae60' },
  steal: { label: 'Steal', color: '#f39c12' },
  special: { label: 'Special', color: '#9b59b6' },
  wildcard: { label: 'Wildcard', color: '#e91e63' },
};

export default function AdminReview({ onClose }: AdminReviewProps) {
  const { user } = useAuth();
  const [pendingCards, setPendingCards] = useState<PendingCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [reviewing, setReviewing] = useState<string | null>(null);

  useEffect(() => {
    fetchPendingCards();
  }, []);

  const fetchPendingCards = async () => {
    try {
      const response = await fetch('/api/custom-cards/pending', { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        setPendingCards(data.cards || []);
      }
    } catch (e) {
      console.error('Failed to fetch pending cards:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (cardId: string, status: 'approved' | 'rejected') => {
    setReviewing(cardId);
    try {
      const response = await fetch(`/api/custom-cards/${cardId}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status, notes: reviewNotes[cardId] || '' }),
      });

      if (response.ok) {
        alert(`Card ${status}!`);
        fetchPendingCards();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to review');
      }
    } catch (e) {
      alert('Network error');
    } finally {
      setReviewing(null);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.9)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
    }}>
      <div style={{
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
        borderRadius: '16px',
        width: '95%',
        maxWidth: '1000px',
        height: '90vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        border: '2px solid #e74c3c',
      }}>
        <div style={{
          padding: '20px',
          borderBottom: '1px solid #3a3a5a',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div>
            <h2 style={{ margin: 0, color: '#e74c3c', fontSize: '24px' }}>Admin Card Review</h2>
            <div style={{ color: '#aaa', fontSize: '14px', marginTop: '5px' }}>
              Review and approve/reject custom cards before they go live
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              padding: '10px 20px',
              background: '#c0392b',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
            }}
          >
            Close
          </button>
        </div>

        <div style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
          {loading ? (
            <div style={{ textAlign: 'center', color: '#aaa', padding: '40px' }}>
              Loading pending cards...
            </div>
          ) : pendingCards.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#aaa', padding: '40px' }}>
              No cards pending review!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {pendingCards.map((card) => {
                const typeInfo = CARD_TYPES[card.cardType];
                
                return (
                  <div
                    key={card.id}
                    style={{
                      background: '#2a2a4a',
                      borderRadius: '12px',
                      padding: '20px',
                      border: `2px solid ${typeInfo?.color || '#3a3a5a'}`,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                      <div>
                        <h3 style={{ margin: 0, color: '#fff', fontSize: '20px' }}>{card.name}</h3>
                        <div style={{ color: typeInfo?.color, fontSize: '14px', marginTop: '5px' }}>
                          {typeInfo?.label} - {card.actionCost} Action{card.actionCost > 1 ? 's' : ''}
                          {card.useAdvancedCode && (
                            <span style={{ color: '#f39c12', marginLeft: '10px' }}>
                              [Advanced Code - Review Carefully!]
                            </span>
                          )}
                        </div>
                      </div>
                      <div style={{ color: '#888', fontSize: '12px' }}>
                        {new Date(card.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    <div style={{ color: '#ccc', fontSize: '14px', marginBottom: '15px' }}>
                      <strong>Description:</strong> {card.description || 'None provided'}
                    </div>

                    <div style={{
                      background: '#1a1a2e',
                      padding: '15px',
                      borderRadius: '8px',
                      marginBottom: '15px',
                    }}>
                      <div style={{ color: '#aaa', fontSize: '12px', marginBottom: '10px' }}>Effect DSL:</div>
                      <pre style={{
                        color: '#4ecdc4',
                        fontSize: '12px',
                        margin: 0,
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                      }}>
                        {JSON.stringify(card.effectDsl, null, 2)}
                      </pre>
                      <div style={{ color: '#fff', marginTop: '10px', fontSize: '14px' }}>
                        <strong>Effect Summary:</strong> {generateEffectDescription(card.effectDsl)}
                      </div>
                    </div>

                    {card.useAdvancedCode && card.effectCode && (
                      <div style={{
                        background: '#2d1f1f',
                        padding: '15px',
                        borderRadius: '8px',
                        marginBottom: '15px',
                        border: '1px solid #e74c3c',
                      }}>
                        <div style={{ color: '#e74c3c', fontSize: '12px', marginBottom: '10px' }}>
                          Raw Code (SECURITY REVIEW REQUIRED):
                        </div>
                        <pre style={{
                          color: '#ff6b6b',
                          fontSize: '12px',
                          margin: 0,
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-word',
                        }}>
                          {card.effectCode}
                        </pre>
                      </div>
                    )}

                    <div style={{ marginBottom: '15px' }}>
                      <label style={{ color: '#aaa', display: 'block', marginBottom: '5px', fontSize: '13px' }}>
                        Review Notes (optional):
                      </label>
                      <textarea
                        value={reviewNotes[card.id] || ''}
                        onChange={(e) => setReviewNotes({ ...reviewNotes, [card.id]: e.target.value })}
                        placeholder="Feedback for the creator..."
                        style={{
                          width: '100%',
                          padding: '10px',
                          background: '#1a1a2e',
                          border: '1px solid #3a3a5a',
                          borderRadius: '8px',
                          color: '#fff',
                          minHeight: '60px',
                          resize: 'vertical',
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button
                        onClick={() => handleReview(card.id, 'approved')}
                        disabled={reviewing === card.id}
                        style={{
                          flex: 1,
                          padding: '12px',
                          background: '#2ecc71',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: reviewing === card.id ? 'not-allowed' : 'pointer',
                          opacity: reviewing === card.id ? 0.5 : 1,
                        }}
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleReview(card.id, 'rejected')}
                        disabled={reviewing === card.id}
                        style={{
                          flex: 1,
                          padding: '12px',
                          background: '#e74c3c',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: reviewing === card.id ? 'not-allowed' : 'pointer',
                          opacity: reviewing === card.id ? 0.5 : 1,
                        }}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
