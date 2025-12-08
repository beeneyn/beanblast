import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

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

interface MarketplaceProps {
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

export default function Marketplace({ onClose }: MarketplaceProps) {
  const { user, refreshUser } = useAuth();
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'popular'>('popular');

  useEffect(() => {
    fetchListings();
  }, []);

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
      setLoading(false);
    }
  };

  const handlePurchase = async (listingId: string) => {
    if (!user) return;
    
    setPurchasing(listingId);
    try {
      const response = await fetch('/api/marketplace/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ listingId }),
      });

      if (response.ok) {
        alert('Card purchased successfully!');
        refreshUser?.();
        fetchListings();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to purchase');
      }
    } catch (e) {
      alert('Network error');
    } finally {
      setPurchasing(null);
    }
  };

  const filteredListings = listings
    .filter(l => filterType === 'all' || l.card.cardType === filterType)
    .sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      return b.salesCount - a.salesCount;
    });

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
        maxWidth: '1200px',
        height: '90vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        border: '2px solid #3a3a5a',
      }}>
        <div style={{
          padding: '20px',
          borderBottom: '1px solid #3a3a5a',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div>
            <h2 style={{ margin: 0, color: '#fff', fontSize: '24px' }}>Card Marketplace</h2>
            <div style={{ color: '#aaa', fontSize: '14px', marginTop: '5px' }}>
              Buy custom cards created by other players
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {user && (
              <div style={{ color: '#f39c12', fontSize: '16px' }}>
                {user.coins || 0} coins
              </div>
            )}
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
        </div>

        <div style={{
          padding: '15px 20px',
          borderBottom: '1px solid #3a3a5a',
          display: 'flex',
          gap: '20px',
          alignItems: 'center',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ color: '#aaa' }}>Type:</span>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              style={{
                padding: '8px 12px',
                background: '#2a2a4a',
                border: '1px solid #3a3a5a',
                borderRadius: '6px',
                color: '#fff',
              }}
            >
              <option value="all">All Types</option>
              {Object.entries(CARD_TYPES).map(([value, { label }]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ color: '#aaa' }}>Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              style={{
                padding: '8px 12px',
                background: '#2a2a4a',
                border: '1px solid #3a3a5a',
                borderRadius: '6px',
                color: '#fff',
              }}
            >
              <option value="popular">Most Popular</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
          {loading ? (
            <div style={{ textAlign: 'center', color: '#aaa', padding: '40px' }}>
              Loading marketplace...
            </div>
          ) : filteredListings.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#aaa', padding: '40px' }}>
              No cards available in the marketplace yet.
              <br />
              Create your own cards and list them for sale!
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
              {filteredListings.map((listing) => {
                const typeInfo = CARD_TYPES[listing.card.cardType];
                const isOwn = user?.id === listing.sellerId;
                const canAfford = (user?.coins || 0) >= listing.price;
                
                return (
                  <div
                    key={listing.id}
                    style={{
                      background: '#2a2a4a',
                      borderRadius: '12px',
                      padding: '20px',
                      border: `2px solid ${typeInfo?.color || '#3a3a5a'}`,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <h3 style={{ margin: 0, color: '#fff', fontSize: '18px' }}>{listing.card.name}</h3>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '4px',
                        fontSize: '14px',
                        fontWeight: 'bold',
                        background: '#f39c12',
                        color: '#000',
                      }}>
                        {listing.price} coins
                      </span>
                    </div>
                    
                    <div style={{ 
                      color: typeInfo?.color, 
                      fontSize: '13px', 
                      marginBottom: '10px',
                      display: 'flex',
                      gap: '10px',
                    }}>
                      <span>{typeInfo?.label}</span>
                      <span style={{ color: '#aaa' }}>|</span>
                      <span style={{ color: '#aaa' }}>{listing.card.actionCost} Action{listing.card.actionCost > 1 ? 's' : ''}</span>
                    </div>
                    
                    <div style={{ color: '#ccc', fontSize: '13px', marginBottom: '15px', minHeight: '40px' }}>
                      {listing.card.description || 'No description'}
                    </div>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                      <div style={{ color: '#888', fontSize: '12px' }}>
                        By {listing.seller.displayName || listing.seller.username}
                      </div>
                      <div style={{ color: '#888', fontSize: '12px' }}>
                        {listing.salesCount} sold
                      </div>
                    </div>
                    
                    {user && !isOwn && (
                      <button
                        onClick={() => handlePurchase(listing.id)}
                        disabled={!canAfford || purchasing === listing.id}
                        style={{
                          width: '100%',
                          padding: '12px',
                          background: canAfford ? '#2ecc71' : '#95a5a6',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: canAfford && purchasing !== listing.id ? 'pointer' : 'not-allowed',
                          opacity: purchasing === listing.id ? 0.5 : 1,
                        }}
                      >
                        {purchasing === listing.id ? 'Purchasing...' : 
                         !canAfford ? 'Not enough coins' : 'Purchase'}
                      </button>
                    )}
                    
                    {isOwn && (
                      <div style={{
                        width: '100%',
                        padding: '12px',
                        background: '#3a3a5a',
                        color: '#aaa',
                        borderRadius: '8px',
                        textAlign: 'center',
                      }}>
                        Your listing
                      </div>
                    )}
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
