import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { playSound } from '../hooks/useSound';
import { ShoppingCart, Package, Store, X, Coins, Tag, Sparkles, Gem } from 'lucide-react';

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

interface MarketplaceListing {
  id: string;
  cardId: string;
  sellerId: string;
  price: number;
  salesCount: number;
  card: {
    id: string;
    name: string;
    description: string;
    cardType: string;
    actionCost: number;
    creatorId: string;
  };
  seller: {
    id: string;
    username: string;
    displayName: string;
  };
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

const CARD_TYPES: Record<string, { label: string; color: string }> = {
  attack: { label: 'Attack', color: '#e74c3c' },
  defense: { label: 'Defense', color: '#3498db' },
  healing: { label: 'Healing', color: '#27ae60' },
  steal: { label: 'Steal', color: '#f39c12' },
  special: { label: 'Special', color: '#9b59b6' },
  wildcard: { label: 'Wildcard', color: '#e91e63' },
};

type ShopTab = 'skins' | 'owned' | 'marketplace';

export function Shop({ onClose }: ShopProps) {
  const { user, refreshUser } = useAuth();
  const [skins, setSkins] = useState<CardSkin[]>([]);
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [loadingSkins, setLoadingSkins] = useState(true);
  const [loadingListings, setLoadingListings] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [selectedTab, setSelectedTab] = useState<ShopTab>('skins');
  const [filterType, setFilterType] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'popular'>('popular');

  useEffect(() => {
    fetchSkins();
    fetchListings();
  }, []);

  const fetchSkins = async () => {
    try {
      const response = await fetch('/api/shop/skins', { credentials: 'include' });
      const data = await response.json();
      setSkins(data.skins || []);
    } catch (error) {
      console.error('Failed to fetch skins:', error);
    } finally {
      setLoadingSkins(false);
    }
  };

  const fetchListings = async () => {
    try {
      const response = await fetch('/api/marketplace');
      if (response.ok) {
        const data = await response.json();
        setListings(data.listings || []);
      }
    } catch (e) {
      console.error('Failed to fetch marketplace:', e);
    } finally {
      setLoadingListings(false);
    }
  };

  const handlePurchaseSkin = async (skinId: string) => {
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

  const handlePurchaseCard = async (listingId: string) => {
    if (!user || purchasing) return;
    
    setPurchasing(listingId);
    setMessage(null);
    
    try {
      const response = await fetch('/api/marketplace/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ listingId }),
      });

      if (response.ok) {
        playSound('victoryChime');
        setMessage({ text: 'Card purchased successfully!', type: 'success' });
        refreshUser?.();
        fetchListings();
      } else {
        const error = await response.json();
        setMessage({ text: error.error || 'Failed to purchase', type: 'error' });
      }
    } catch (e) {
      setMessage({ text: 'Network error', type: 'error' });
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

  const filteredListings = listings
    .filter(l => filterType === 'all' || l.card.cardType === filterType)
    .sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      return b.salesCount - a.salesCount;
    });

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
          height: '100px',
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
              width: '50px',
              height: '70px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px',
            }}>
              {skin.skinType === 'card_back' ? '🎴' : '✨'}
            </div>
          )}
        </div>

        <div>
          <h3 style={{
            margin: 0,
            color: '#fff',
            fontSize: '14px',
            fontWeight: 'bold',
          }}>
            {skin.name}
          </h3>
          <p style={{
            margin: '4px 0 0',
            color: 'rgba(255,255,255,0.6)',
            fontSize: '11px',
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
            fontSize: '14px',
          }}>
            <span style={{ fontSize: '12px' }}>🪙</span>
            {skin.price}
          </div>

          {skin.owned ? (
            <button
              onClick={() => handleEquip(skin.id, skin.equipped || false)}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                border: 'none',
                background: skin.equipped ? '#e53e3e' : '#48bb78',
                color: '#fff',
                fontWeight: 'bold',
                cursor: 'pointer',
                fontSize: '12px',
              }}
            >
              {skin.equipped ? 'Unequip' : 'Equip'}
            </button>
          ) : (
            <button
              onClick={() => handlePurchaseSkin(skin.id)}
              disabled={purchasing === skin.id || (user?.coins || 0) < skin.price}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                border: 'none',
                background: (user?.coins || 0) < skin.price 
                  ? '#4a5568' 
                  : 'linear-gradient(135deg, #f6ad55, #ed8936)',
                color: '#fff',
                fontWeight: 'bold',
                cursor: (user?.coins || 0) < skin.price ? 'not-allowed' : 'pointer',
                fontSize: '12px',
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

  const renderMarketplaceCard = (listing: MarketplaceListing) => {
    const typeInfo = CARD_TYPES[listing.card.cardType];
    const isOwn = user?.id === listing.sellerId;
    const canAfford = (user?.coins || 0) >= listing.price;
    
    return (
      <div
        key={listing.id}
        style={{
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '12px',
          padding: '16px',
          border: `2px solid ${typeInfo?.color || '#3a3a5a'}`,
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <h3 style={{ margin: 0, color: '#fff', fontSize: '14px', fontWeight: 'bold' }}>
            {listing.card.name}
          </h3>
          <span style={{
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '12px',
            fontWeight: 'bold',
            background: '#f39c12',
            color: '#000',
          }}>
            {listing.price} 🪙
          </span>
        </div>
        
        <div style={{ 
          color: typeInfo?.color, 
          fontSize: '11px', 
          display: 'flex',
          gap: '8px',
        }}>
          <span>{typeInfo?.label}</span>
          <span style={{ color: '#aaa' }}>|</span>
          <span style={{ color: '#aaa' }}>{listing.card.actionCost} Action</span>
        </div>
        
        <div style={{ color: '#ccc', fontSize: '11px', minHeight: '32px', lineHeight: '1.4' }}>
          {listing.card.description || 'No description'}
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ color: '#888', fontSize: '10px' }}>
            By {listing.seller.displayName || listing.seller.username}
          </div>
          <div style={{ color: '#888', fontSize: '10px' }}>
            {listing.salesCount} sold
          </div>
        </div>
        
        {user && !isOwn && (
          <button
            onClick={() => handlePurchaseCard(listing.id)}
            disabled={!canAfford || purchasing === listing.id}
            style={{
              width: '100%',
              padding: '10px',
              background: canAfford ? '#2ecc71' : '#95a5a6',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: canAfford && purchasing !== listing.id ? 'pointer' : 'not-allowed',
              opacity: purchasing === listing.id ? 0.5 : 1,
              fontWeight: 'bold',
              fontSize: '12px',
            }}
          >
            {purchasing === listing.id ? 'Purchasing...' : 
             !canAfford ? 'Not enough coins' : 'Purchase'}
          </button>
        )}
        
        {isOwn && (
          <div style={{
            width: '100%',
            padding: '10px',
            background: '#3a3a5a',
            color: '#aaa',
            borderRadius: '8px',
            textAlign: 'center',
            fontSize: '12px',
          }}>
            Your listing
          </div>
        )}
      </div>
    );
  };

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'linear-gradient(180deg, rgba(10, 10, 21, 0.97) 0%, rgba(26, 26, 46, 0.98) 100%)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        backdropFilter: 'blur(8px)',
      }}
      onClick={onClose}
    >
      <div style={{
        position: 'absolute',
        top: '15%',
        left: '10%',
        width: '300px',
        height: '300px',
        background: 'radial-gradient(circle, rgba(251, 191, 36, 0.08) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(60px)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        bottom: '15%',
        right: '10%',
        width: '250px',
        height: '250px',
        background: 'radial-gradient(circle, rgba(155, 89, 182, 0.06) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(50px)',
        pointerEvents: 'none',
      }} />
      <div 
        onClick={e => e.stopPropagation()}
        style={{
          background: 'linear-gradient(180deg, rgba(20, 20, 35, 0.95), rgba(15, 15, 30, 0.98))',
          backdropFilter: 'blur(30px)',
          borderRadius: '28px',
          width: '100%',
          maxWidth: '1000px',
          maxHeight: '90vh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 25px 80px rgba(0, 0, 0, 0.5)',
        }}
      >
        <div style={{
          padding: '24px 28px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div>
            <h1 style={{
              margin: 0,
              background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontSize: '26px',
              fontWeight: '700',
            }}>
              <ShoppingCart size={24} style={{ marginRight: '8px' }} /> Bean Shop
            </h1>
            <p style={{
              margin: '6px 0 0',
              color: 'rgba(255,255,255,0.5)',
              fontSize: '13px',
            }}>
              Card skins & custom cards from players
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
              border: '1px solid rgba(251,191,36,0.2)',
            }}>
              <span style={{ fontSize: '16px' }}>🪙</span>
              <span style={{
                color: '#fbbf24',
                fontWeight: 'bold',
                fontSize: '16px',
              }}>
                {user?.coins || 0}
              </span>
            </div>
            
            <button
              onClick={onClose}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.05)',
                color: 'rgba(255,255,255,0.6)',
                fontSize: '20px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s',
              }}
            >
              ×
            </button>
          </div>
        </div>

        <div style={{
          padding: '16px 28px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          display: 'flex',
          gap: '10px',
          flexWrap: 'wrap',
          alignItems: 'center',
        }}>
          <button
            onClick={() => setSelectedTab('skins')}
            style={{
              padding: '10px 20px',
              borderRadius: '10px',
              border: selectedTab === 'skins' ? 'none' : '1px solid rgba(255,255,255,0.08)',
              background: selectedTab === 'skins' ? 'linear-gradient(135deg, #4299e1, #3182ce)' : 'rgba(255,255,255,0.03)',
              color: selectedTab === 'skins' ? '#fff' : 'rgba(255,255,255,0.7)',
              fontWeight: selectedTab === 'skins' ? '600' : '500',
              cursor: 'pointer',
              fontSize: '13px',
              transition: 'all 0.2s',
            }}
          >
            🎴 Card Skins
          </button>
          <button
            onClick={() => setSelectedTab('owned')}
            style={{
              padding: '10px 20px',
              borderRadius: '10px',
              border: selectedTab === 'owned' ? 'none' : '1px solid rgba(255,255,255,0.08)',
              background: selectedTab === 'owned' ? 'linear-gradient(135deg, #48bb78, #38a169)' : 'rgba(255,255,255,0.03)',
              color: selectedTab === 'owned' ? '#fff' : 'rgba(255,255,255,0.7)',
              fontWeight: selectedTab === 'owned' ? '600' : '500',
              cursor: 'pointer',
              fontSize: '13px',
            }}
          >
            ✨ My Collection
          </button>
          <button
            onClick={() => setSelectedTab('marketplace')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: selectedTab === 'marketplace' ? '#9b59b6' : 'rgba(255,255,255,0.1)',
              color: '#fff',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '13px',
            }}
          >
            🛒 Custom Cards
          </button>

          {selectedTab === 'marketplace' && (
            <div style={{ marginLeft: 'auto', display: 'flex', gap: '10px', alignItems: 'center' }}>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                style={{
                  padding: '6px 10px',
                  background: '#2a2a4a',
                  border: '1px solid #3a3a5a',
                  borderRadius: '6px',
                  color: '#fff',
                  fontSize: '12px',
                }}
              >
                <option value="all">All Types</option>
                {Object.entries(CARD_TYPES).map(([value, { label }]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                style={{
                  padding: '6px 10px',
                  background: '#2a2a4a',
                  border: '1px solid #3a3a5a',
                  borderRadius: '6px',
                  color: '#fff',
                  fontSize: '12px',
                }}
              >
                <option value="popular">Popular</option>
                <option value="price_asc">Price ↑</option>
                <option value="price_desc">Price ↓</option>
              </select>
            </div>
          )}
        </div>

        {message && (
          <div style={{
            padding: '10px 24px',
            background: message.type === 'success' ? 'rgba(72,187,120,0.2)' : 'rgba(229,62,62,0.2)',
            color: message.type === 'success' ? '#48bb78' : '#e53e3e',
            fontWeight: 'bold',
            textAlign: 'center',
            fontSize: '13px',
          }}>
            {message.text}
          </div>
        )}

        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '20px',
        }}>
          {selectedTab === 'marketplace' ? (
            loadingListings ? (
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '200px',
                color: 'rgba(255,255,255,0.6)',
              }}>
                Loading custom cards...
              </div>
            ) : filteredListings.length === 0 ? (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                height: '200px',
                color: 'rgba(255,255,255,0.6)',
                textAlign: 'center',
              }}>
                <span style={{ fontSize: '48px', marginBottom: '16px' }}>🛒</span>
                <p style={{ margin: 0 }}>
                  No custom cards available yet.<br />
                  Create your own cards and list them for sale!
                </p>
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                gap: '16px',
              }}>
                {filteredListings.map(renderMarketplaceCard)}
              </div>
            )
          ) : (
            loadingSkins ? (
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
                gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                gap: '16px',
              }}>
                {displayedSkins.map(renderSkinCard)}
              </div>
            )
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
