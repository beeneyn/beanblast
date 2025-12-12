import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Flame, Coins, X, Zap, Sparkles, ArrowUpCircle } from 'lucide-react';

interface CardUpgrade {
  id: string;
  baseCardName: string;
  upgradedName: string;
  upgradeLevel: number;
  description: string;
  price: number;
  effect: Record<string, unknown>;
  emoji: string;
  owned: boolean;
}

interface ForgeProps {
  onClose: () => void;
}

const CARD_TYPE_COLORS: Record<string, string> = {
  'Flick!': '#e74c3c',
  'Roast': '#c0392b',
  'Fresh Can': '#27ae60',
  'Bean Burrito': '#f39c12',
  'Magic Stalk': '#2ecc71',
  'Coffee Bean': '#8b4513',
  'Tin Can': '#3498db',
  'Bean Bomb': '#e74c3c',
  'Musical Fruit': '#9b59b6',
  'Kick The Can': '#e67e22',
  'The Big Spoon': '#f1c40f',
  'Pickpocket': '#f39c12',
  'Bean Heist': '#e74c3c',
  'Pot Raid': '#9b59b6',
  'Time Out': '#e67e22',
  'Market Crash': '#8e44ad',
};

const getEffectDescription = (effect: Record<string, unknown>): string => {
  const parts: string[] = [];
  if (effect.damage) parts.push(`Deal ${effect.damage} damage`);
  if (effect.heal) parts.push(`Heal ${effect.heal} beans`);
  if (effect.steal) parts.push(`Steal ${effect.steal} beans`);
  if (effect.draw) parts.push(`Draw ${effect.draw} cards`);
  if (effect.damageAll) parts.push(`Deal ${effect.damageAll} to all opponents`);
  if (effect.burnDamage) parts.push(`+${effect.burnDamage} burn for ${effect.burnTurns || 1} turn(s)`);
  if (effect.extraActions) parts.push(`+${effect.extraActions} actions`);
  if (effect.blockAttack) parts.push(`Block attacks`);
  if (effect.deflectAttack) parts.push(`Deflect attacks`);
  if (effect.addToPot) parts.push(`Add ${effect.addToPot} to pot`);
  if (effect.takeJackpot) parts.push(`Take jackpot`);
  if (effect.discardRandom) parts.push(`Discard ${effect.discardRandom} cards`);
  if (effect.dumpCan) parts.push(`Take all from can`);
  return parts.join(' + ');
};

export default function Forge({ onClose }: ForgeProps) {
  const { user } = useAuth();
  const [upgrades, setUpgrades] = useState<CardUpgrade[]>([]);
  const [coins, setCoins] = useState(0);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [filter, setFilter] = useState<'all' | 'owned' | 'available'>('all');
  const [forgingUpgrade, setForgingUpgrade] = useState<CardUpgrade | null>(null);

  useEffect(() => {
    fetchUpgrades();
  }, []);

  const fetchUpgrades = async () => {
    try {
      const res = await fetch('/api/forge/upgrades');
      const data = await res.json();
      setUpgrades(data.upgrades || []);
      setCoins(data.coins || 0);
    } catch (error) {
      console.error('Failed to fetch upgrades:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (upgradeId: string) => {
    if (!user) {
      setMessage({ text: 'Please log in to purchase upgrades', type: 'error' });
      return;
    }

    const upgrade = upgrades.find(u => u.id === upgradeId);
    if (!upgrade) return;

    setPurchasing(upgradeId);
    setMessage(null);
    setForgingUpgrade(upgrade);

    try {
      const res = await fetch('/api/forge/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ upgradeId }),
      });
      const data = await res.json();

      await new Promise(resolve => setTimeout(resolve, 2500));

      if (data.success) {
        setMessage({ text: 'Upgrade unlocked!', type: 'success' });
        setCoins(data.coins);
        setUpgrades(prev => prev.map(u => 
          u.id === upgradeId ? { ...u, owned: true } : u
        ));
      } else {
        setMessage({ text: data.error || 'Failed to purchase', type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Failed to purchase upgrade', type: 'error' });
    } finally {
      setPurchasing(null);
      setForgingUpgrade(null);
    }
  };

  const filteredUpgrades = upgrades.filter(upgrade => {
    if (filter === 'owned') return upgrade.owned;
    if (filter === 'available') return !upgrade.owned;
    return true;
  });

  const groupedUpgrades = filteredUpgrades.reduce((acc, upgrade) => {
    if (!acc[upgrade.baseCardName]) {
      acc[upgrade.baseCardName] = [];
    }
    acc[upgrade.baseCardName].push(upgrade);
    return acc;
  }, {} as Record<string, CardUpgrade[]>);

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'linear-gradient(180deg, rgba(10, 10, 21, 0.97) 0%, rgba(26, 26, 46, 0.98) 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        backdropFilter: 'blur(8px)',
      }}
      onClick={onClose}
    >
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '5%',
        width: '300px',
        height: '300px',
        background: 'radial-gradient(circle, rgba(243, 156, 18, 0.1) 0%, transparent 70%)',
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
        background: 'radial-gradient(circle, rgba(230, 126, 34, 0.08) 0%, transparent 70%)',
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
          width: '95%',
          maxWidth: '1200px',
          height: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          border: '1px solid rgba(243, 156, 18, 0.25)',
          boxShadow: '0 25px 80px rgba(0, 0, 0, 0.5), 0 0 60px rgba(243, 156, 18, 0.15)',
        }}
      >
        <div style={{
          padding: '24px 28px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'linear-gradient(90deg, rgba(243,156,18,0.08) 0%, rgba(230,126,34,0.08) 100%)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <span style={{ fontSize: '36px' }}>🔥</span>
            <h2 style={{ 
              margin: 0, 
              background: 'linear-gradient(135deg, #f39c12, #e67e22)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontSize: '28px', 
              fontWeight: '700',
            }}>
              The Forge
            </h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{
              background: 'rgba(241, 196, 15, 0.1)',
              padding: '10px 20px',
              borderRadius: '24px',
              border: '1px solid rgba(241, 196, 15, 0.25)',
              color: '#f1c40f',
              fontWeight: 'bold',
              fontSize: '15px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}>
              <span>🪙</span> {coins}
            </div>
            <button
              onClick={onClose}
              style={{
                padding: '10px 22px',
                background: 'rgba(255, 255, 255, 0.08)',
                color: 'rgba(255, 255, 255, 0.7)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '12px',
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '14px',
                transition: 'all 0.2s',
              }}
            >
              Close
            </button>
          </div>
        </div>

        <div style={{ padding: '16px 28px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px' }}>Filter:</span>
            {(['all', 'available', 'owned'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  padding: '10px 20px',
                  background: filter === f ? 'linear-gradient(135deg, #f39c12, #e67e22)' : 'rgba(255, 255, 255, 0.05)',
                  color: filter === f ? '#fff' : 'rgba(255,255,255,0.7)',
                  border: filter === f ? 'none' : '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                  fontWeight: filter === f ? '600' : '500',
                  fontSize: '13px',
                  transition: 'all 0.2s',
                }}
              >
                {f}
              </button>
            ))}
          </div>
          {message && (
            <div style={{
              marginTop: '10px',
              padding: '10px 15px',
              borderRadius: '8px',
              background: message.type === 'success' ? 'rgba(39, 174, 96, 0.2)' : 'rgba(192, 57, 43, 0.2)',
              border: `1px solid ${message.type === 'success' ? '#27ae60' : '#c0392b'}`,
              color: message.type === 'success' ? '#2ecc71' : '#e74c3c',
            }}>
              {message.text}
            </div>
          )}
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', color: '#aaa', padding: '40px' }}>
              Loading upgrades...
            </div>
          ) : Object.keys(groupedUpgrades).length === 0 ? (
            <div style={{ textAlign: 'center', color: '#aaa', padding: '40px' }}>
              No upgrades found
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
              {Object.entries(groupedUpgrades).map(([baseCard, cardUpgrades]) => (
                <div key={baseCard}>
                  <h3 style={{ 
                    color: CARD_TYPE_COLORS[baseCard] || '#fff', 
                    marginBottom: '15px',
                    fontSize: '18px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                  }}>
                    <span style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: CARD_TYPE_COLORS[baseCard] || '#fff',
                    }} />
                    {baseCard} Upgrades
                  </h3>
                  <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                    {cardUpgrades.sort((a, b) => a.upgradeLevel - b.upgradeLevel).map(upgrade => (
                      <div
                        key={upgrade.id}
                        style={{
                          width: '280px',
                          background: upgrade.owned 
                            ? 'linear-gradient(135deg, rgba(39, 174, 96, 0.2) 0%, rgba(46, 204, 113, 0.1) 100%)'
                            : 'linear-gradient(135deg, #2a2a4a 0%, #1a1a3a 100%)',
                          borderRadius: '12px',
                          border: `2px solid ${upgrade.owned ? '#27ae60' : CARD_TYPE_COLORS[upgrade.baseCardName] || '#3a3a5a'}`,
                          overflow: 'hidden',
                          transition: 'transform 0.2s, box-shadow 0.2s',
                        }}
                      >
                        <div style={{
                          padding: '15px',
                          background: `linear-gradient(135deg, ${CARD_TYPE_COLORS[upgrade.baseCardName] || '#3a3a5a'}33 0%, transparent 100%)`,
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <span style={{ fontSize: '24px' }}>{upgrade.emoji}</span>
                              <div>
                                <div style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px' }}>
                                  {upgrade.upgradedName}
                                </div>
                                <div style={{ color: '#888', fontSize: '12px' }}>
                                  Level {upgrade.upgradeLevel}
                                </div>
                              </div>
                            </div>
                            {upgrade.owned && (
                              <span style={{
                                background: '#27ae60',
                                color: '#fff',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '11px',
                                fontWeight: 'bold',
                              }}>
                                OWNED
                              </span>
                            )}
                          </div>
                        </div>
                        
                        <div style={{ padding: '15px' }}>
                          <p style={{ color: '#ccc', fontSize: '13px', marginBottom: '10px', lineHeight: '1.4' }}>
                            {upgrade.description}
                          </p>
                          <div style={{
                            background: 'rgba(0,0,0,0.3)',
                            padding: '8px 10px',
                            borderRadius: '6px',
                            marginBottom: '15px',
                          }}>
                            <div style={{ color: '#888', fontSize: '11px', marginBottom: '4px' }}>Effect:</div>
                            <div style={{ color: '#f39c12', fontSize: '12px', fontWeight: 'bold' }}>
                              {getEffectDescription(upgrade.effect)}
                            </div>
                          </div>
                          
                          {!upgrade.owned && (
                            <button
                              onClick={() => handlePurchase(upgrade.id)}
                              disabled={purchasing === upgrade.id || coins < upgrade.price}
                              style={{
                                width: '100%',
                                padding: '12px',
                                background: coins < upgrade.price 
                                  ? '#555' 
                                  : 'linear-gradient(135deg, #f39c12 0%, #e67e22 100%)',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: coins < upgrade.price ? 'not-allowed' : 'pointer',
                                fontWeight: 'bold',
                                fontSize: '14px',
                                opacity: purchasing === upgrade.id ? 0.7 : 1,
                              }}
                            >
                              {purchasing === upgrade.id 
                                ? 'Purchasing...' 
                                : coins < upgrade.price 
                                  ? `Need ${upgrade.price - coins} more coins`
                                  : `Forge for ${upgrade.price} Coins`}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{
          padding: '15px 20px',
          borderTop: '1px solid #3a3a5a',
          background: 'rgba(0,0,0,0.3)',
          color: '#888',
          fontSize: '13px',
          textAlign: 'center',
        }}>
          Forge upgrades to enhance your cards. Upgraded cards replace base versions in your deck during games.
        </div>
      </div>

      {forgingUpgrade && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.95)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2000,
        }}>
          <style>
            {`
              @keyframes forgeGlow {
                0%, 100% { box-shadow: 0 0 20px #f39c12, 0 0 40px #e67e22, 0 0 60px #d35400; }
                50% { box-shadow: 0 0 40px #f39c12, 0 0 80px #e67e22, 0 0 120px #d35400; }
              }
              @keyframes forgeSpin {
                0% { transform: rotate(0deg) scale(1); }
                25% { transform: rotate(90deg) scale(1.1); }
                50% { transform: rotate(180deg) scale(1.2); }
                75% { transform: rotate(270deg) scale(1.1); }
                100% { transform: rotate(360deg) scale(1); }
              }
              @keyframes forgeParticles {
                0% { opacity: 0; transform: translateY(0) scale(0); }
                50% { opacity: 1; transform: translateY(-50px) scale(1); }
                100% { opacity: 0; transform: translateY(-100px) scale(0.5); }
              }
              @keyframes forgeFlash {
                0%, 90% { opacity: 0; }
                95% { opacity: 1; }
                100% { opacity: 0; }
              }
              @keyframes forgeText {
                0%, 100% { opacity: 0.5; transform: scale(0.95); }
                50% { opacity: 1; transform: scale(1.05); }
              }
              @keyframes forgeEmoji {
                0% { transform: scale(1); }
                50% { transform: scale(1.3); }
                100% { transform: scale(1); }
              }
            `}
          </style>
          
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '30px',
          }}>
            <div style={{
              fontSize: '24px',
              color: '#f39c12',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              letterSpacing: '4px',
              animation: 'forgeText 1s ease-in-out infinite',
              textShadow: '0 0 20px #f39c12',
            }}>
              Forging...
            </div>

            <div style={{ position: 'relative' }}>
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: '50%',
                    bottom: '100%',
                    marginLeft: `${(i - 4) * 20}px`,
                    fontSize: '24px',
                    animation: `forgeParticles 1s ease-out infinite`,
                    animationDelay: `${i * 0.1}s`,
                  }}
                >
                  {['🔥', '✨', '⚡', '💫', '🌟', '⭐', '🔥', '✨'][i]}
                </div>
              ))}
              
              <div style={{
                width: '180px',
                height: '250px',
                background: `linear-gradient(135deg, ${CARD_TYPE_COLORS[forgingUpgrade.baseCardName] || '#f39c12'}44 0%, ${CARD_TYPE_COLORS[forgingUpgrade.baseCardName] || '#f39c12'}22 100%)`,
                borderRadius: '16px',
                border: `3px solid ${CARD_TYPE_COLORS[forgingUpgrade.baseCardName] || '#f39c12'}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                animation: 'forgeGlow 1s ease-in-out infinite, forgeSpin 2.5s ease-in-out',
                position: 'relative',
                overflow: 'hidden',
              }}>
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'radial-gradient(circle at center, #fff 0%, transparent 70%)',
                  animation: 'forgeFlash 2.5s ease-in-out',
                  pointerEvents: 'none',
                }} />
                
                <div style={{
                  fontSize: '64px',
                  animation: 'forgeEmoji 0.5s ease-in-out infinite',
                  textShadow: '0 0 30px rgba(255,255,255,0.8)',
                }}>
                  {forgingUpgrade.emoji}
                </div>
                
                <div style={{
                  marginTop: '15px',
                  color: '#fff',
                  fontWeight: 'bold',
                  fontSize: '18px',
                  textAlign: 'center',
                  textShadow: '0 0 10px rgba(0,0,0,0.8)',
                  padding: '0 10px',
                }}>
                  {forgingUpgrade.upgradedName}
                </div>
                
                <div style={{
                  marginTop: '8px',
                  color: '#f39c12',
                  fontSize: '14px',
                  fontWeight: 'bold',
                }}>
                  Level {forgingUpgrade.upgradeLevel}
                </div>
              </div>
            </div>

            <div style={{
              display: 'flex',
              gap: '10px',
              alignItems: 'center',
            }}>
              <div style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                background: '#f39c12',
                animation: 'forgeText 0.3s ease-in-out infinite',
              }} />
              <div style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                background: '#f39c12',
                animation: 'forgeText 0.3s ease-in-out infinite',
                animationDelay: '0.1s',
              }} />
              <div style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                background: '#f39c12',
                animation: 'forgeText 0.3s ease-in-out infinite',
                animationDelay: '0.2s',
              }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
