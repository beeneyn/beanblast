import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { playSound } from '../hooks/useSound';

interface CardSkin {
  id: string;
  name: string;
  description: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'ultra';
  price: number;
  skinType: 'card_back' | 'card_type' | 'card_name';
  targetCards: string[];
  cssStyle: Record<string, any>;
  previewImage: string | null;
  owned?: boolean;
  equipped?: boolean;
}

interface ShopProps {
  onClose: () => void;
}

const RARITY_COLORS: Record<string, { bg: string; border: string; glow: string }> = {
  common: { bg: '#4a5568', border: '#718096', glow: 'none' },
  rare: { bg: '#2b6cb0', border: '#4299e1', glow: '0 0 15px #4299e1' },
  epic: { bg: '#805ad5', border: '#9f7aea', glow: '0 0 20px #9f7aea' },
  legendary: { bg: '#d69e2e', border: '#ecc94b', glow: '0 0 25px #ecc94b' },
  ultra: { 
    bg: 'linear-gradient(135deg, #ff6b6b, #feca57, #48dbfb, #ff9ff3, #54a0ff)', 
    border: '#fff', 
    glow: '0 0 30px rgba(255,255,255,0.5)' 
  },
};

const RARITY_LABELS: Record<string, string> = {
  common: 'Common',
  rare: 'Rare',
  epic: 'Epic',
  legendary: 'Legendary',
  ultra: 'Ultra Rare',
};

export function Shop({ onClose }: ShopProps) {
  const { user, refreshUser } = useAuth();
  const [skins, setSkins] = useState<CardSkin[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [selectedTab, setSelectedTab] = useState<'all' | 'owned'>('all');

  useEffect(() => {
    fetchSkins();
  }, []);

  const fetchSkins = async () => {
    try {
      const response = await fetch('/api/shop/skins', { credentials: 'include' });
      const data = await response.json();
      setSkins(data.skins || []);
    } catch (error) {
      console.error('Failed to fetch skins:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (skinId: string) => {
    if (purchasing) return;
    
    setPurchasing(skinId);
    setMessage(null);
    
    try {
      const response = await fetch('/api/shop/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ skinId }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        playSound('victoryChime');
        setMessage({ text: data.message, type: 'success' });
        refreshUser();
        fetchSkins();
      } else {
        setMessage({ text: data.message, type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Failed to purchase skin', type: 'error' });
    } finally {
      setPurchasing(null);
    }
  };

  const handleEquip = async (skinId: string, isEquipped: boolean) => {
    try {
      const response = await fetch('/api/user/skins/equip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ skinId: isEquipped ? null : skinId }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        playSound('buttonClick');
        fetchSkins();
      }
    } catch (error) {
      console.error('Failed to equip skin:', error);
    }
  };

  const displayedSkins = selectedTab === 'owned' 
    ? skins.filter(s => s.owned) 
    : skins;

  const renderSkinCard = (skin: CardSkin) => {
    const rarityStyle = RARITY_COLORS[skin.rarity];
    const isUltra = skin.rarity === 'ultra';
    
    return (
      <div
        key={skin.id}
        style={{
          background: isUltra 
            ? 'linear-gradient(135deg, #1a1a2e, #16213e)' 
            : 'rgba(255,255,255,0.05)',
          border: `2px solid ${rarityStyle.border}`,
          borderRadius: '16px',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          boxShadow: rarityStyle.glow,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {isUltra && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '3px',
            background: 'linear-gradient(90deg, #ff6b6b, #feca57, #48dbfb, #ff9ff3, #54a0ff, #ff6b6b)',
            backgroundSize: '200% 100%',
            animation: 'shimmer 2s infinite linear',
          }} />
        )}
        
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}>
          <div style={{
            padding: '4px 10px',
            borderRadius: '12px',
            background: isUltra ? rarityStyle.bg : `${rarityStyle.bg}88`,
            color: '#fff',
            fontSize: '11px',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
          }}>
            {RARITY_LABELS[skin.rarity]}
          </div>
          
          {skin.owned && (
            <div style={{
              padding: '4px 10px',
              borderRadius: '12px',
              background: skin.equipped ? '#48bb78' : 'rgba(255,255,255,0.1)',
              color: '#fff',
              fontSize: '11px',
              fontWeight: 'bold',
            }}>
              {skin.equipped ? 'EQUIPPED' : 'OWNED'}
            </div>
          )}
        </div>

        <div style={{
          width: '100%',
          height: '120px',
          borderRadius: '12px',
          background: skin.previewImage 
            ? `url(${skin.previewImage}) center/cover` 
            : `linear-gradient(135deg, ${rarityStyle.border}44, ${rarityStyle.bg})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: `1px solid ${rarityStyle.border}44`,
        }}>
          {!skin.previewImage && (
            <div style={{
              ...skin.cssStyle,
              width: '60px',
              height: '80px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
            }}>
              {skin.skinType === 'card_back' ? '🎴' : '✨'}
            </div>
          )}
        </div>

        <div>
          <h3 style={{
            margin: 0,
            color: '#fff',
            fontSize: '16px',
            fontWeight: 'bold',
          }}>
            {skin.name}
          </h3>
          <p style={{
            margin: '4px 0 0',
            color: 'rgba(255,255,255,0.6)',
            fontSize: '12px',
            lineHeight: '1.4',
          }}>
            {skin.description}
          </p>
        </div>

        <div style={{
          marginTop: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            color: '#fbbf24',
            fontWeight: 'bold',
            fontSize: '16px',
          }}>
            <span style={{ fontSize: '14px' }}>🪙</span>
            {skin.price}
          </div>

          {skin.owned ? (
            <button
              onClick={() => handleEquip(skin.id, skin.equipped || false)}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: 'none',
                background: skin.equipped ? '#e53e3e' : '#48bb78',
                color: '#fff',
                fontWeight: 'bold',
                cursor: 'pointer',
                fontSize: '13px',
              }}
            >
              {skin.equipped ? 'Unequip' : 'Equip'}
            </button>
          ) : (
            <button
              onClick={() => handlePurchase(skin.id)}
              disabled={purchasing === skin.id || (user?.coins || 0) < skin.price}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: 'none',
                background: (user?.coins || 0) < skin.price 
                  ? '#4a5568' 
                  : 'linear-gradient(135deg, #f6ad55, #ed8936)',
                color: '#fff',
                fontWeight: 'bold',
                cursor: (user?.coins || 0) < skin.price ? 'not-allowed' : 'pointer',
                fontSize: '13px',
                opacity: purchasing === skin.id ? 0.7 : 1,
              }}
            >
              {purchasing === skin.id ? 'Buying...' : 'Buy'}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.85)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
    }}>
      <div style={{
        background: 'linear-gradient(135deg, #1a1a2e, #16213e)',
        borderRadius: '20px',
        width: '100%',
        maxWidth: '900px',
        maxHeight: '90vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        border: '1px solid rgba(255,255,255,0.1)',
      }}>
        <div style={{
          padding: '24px',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div>
            <h1 style={{
              margin: 0,
              color: '#fff',
              fontSize: '28px',
              fontWeight: 'bold',
            }}>
              Bean Shop
            </h1>
            <p style={{
              margin: '4px 0 0',
              color: 'rgba(255,255,255,0.6)',
              fontSize: '14px',
            }}>
              Customize your cards with unique skins
            </p>
          </div>
          
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 18px',
              background: 'rgba(251,191,36,0.1)',
              borderRadius: '50px',
              border: '1px solid rgba(251,191,36,0.3)',
            }}>
              <span style={{ fontSize: '18px' }}>🪙</span>
              <span style={{
                color: '#fbbf24',
                fontWeight: 'bold',
                fontSize: '18px',
              }}>
                {user?.coins || 0}
              </span>
            </div>
            
            <button
              onClick={onClose}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: 'none',
                background: 'rgba(255,255,255,0.1)',
                color: '#fff',
                fontSize: '20px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              ×
            </button>
          </div>
        </div>

        <div style={{
          padding: '16px 24px',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          display: 'flex',
          gap: '8px',
        }}>
          <button
            onClick={() => setSelectedTab('all')}
            style={{
              padding: '8px 20px',
              borderRadius: '8px',
              border: 'none',
              background: selectedTab === 'all' ? '#4299e1' : 'rgba(255,255,255,0.1)',
              color: '#fff',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            All Skins
          </button>
          <button
            onClick={() => setSelectedTab('owned')}
            style={{
              padding: '8px 20px',
              borderRadius: '8px',
              border: 'none',
              background: selectedTab === 'owned' ? '#48bb78' : 'rgba(255,255,255,0.1)',
              color: '#fff',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            My Collection
          </button>
        </div>

        {message && (
          <div style={{
            padding: '12px 24px',
            background: message.type === 'success' ? 'rgba(72,187,120,0.2)' : 'rgba(229,62,62,0.2)',
            color: message.type === 'success' ? '#48bb78' : '#e53e3e',
            fontWeight: 'bold',
            textAlign: 'center',
          }}>
            {message.text}
          </div>
        )}

        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '24px',
        }}>
          {loading ? (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '200px',
              color: 'rgba(255,255,255,0.6)',
            }}>
              Loading skins...
            </div>
          ) : displayedSkins.length === 0 ? (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              height: '200px',
              color: 'rgba(255,255,255,0.6)',
              textAlign: 'center',
            }}>
              <span style={{ fontSize: '48px', marginBottom: '16px' }}>🎴</span>
              <p style={{ margin: 0 }}>
                {selectedTab === 'owned' 
                  ? "You don't own any skins yet. Browse the shop to find your first!"
                  : "No skins available right now. Check back later!"}
              </p>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '20px',
            }}>
              {displayedSkins.map(renderSkinCard)}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes shimmer {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
      `}</style>
    </div>
  );
}
