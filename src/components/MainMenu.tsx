import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { playMusic, playSound, isMusicPlaying } from '../hooks/useSound';
import { Shop } from './Shop';
import Forge from './Forge';
import CardCreator from './CardCreator';
import AdminReview from './AdminReview';
import { Leaderboard } from './Leaderboard';

interface MainMenuProps {
  onPlayOffline: () => void;
  onCreateGame: () => void;
  onJoinGame: (code: string) => Promise<{ success: boolean; error?: string }>;
  onHowToPlay: () => void;
}

export function MainMenu({ onPlayOffline, onCreateGame, onJoinGame, onHowToPlay }: MainMenuProps) {
  const { user, logout } = useAuth();
  const [showJoinInput, setShowJoinInput] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');
  const [showShop, setShowShop] = useState(false);
  const [showForge, setShowForge] = useState(false);
  const [showCardCreator, setShowCardCreator] = useState(false);
  const [showAdminReview, setShowAdminReview] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const musicStartedRef = useRef(false);

  useEffect(() => {
    const startMusicOnInteraction = () => {
      if (!musicStartedRef.current) {
        musicStartedRef.current = true;
        playMusic('mainMenu');
        document.removeEventListener('click', startMusicOnInteraction);
        document.removeEventListener('keydown', startMusicOnInteraction);
      }
    };

    if (!isMusicPlaying()) {
      document.addEventListener('click', startMusicOnInteraction);
      document.addEventListener('keydown', startMusicOnInteraction);
    } else {
      musicStartedRef.current = true;
    }

    return () => {
      document.removeEventListener('click', startMusicOnInteraction);
      document.removeEventListener('keydown', startMusicOnInteraction);
    };
  }, []);

  const [joining, setJoining] = useState(false);

  const handleJoin = async () => {
    if (joinCode.length !== 6) {
      setError('Game code must be 6 characters');
      return;
    }
    setJoining(true);
    setError('');
    try {
      const result = await onJoinGame(joinCode.toUpperCase());
      if (!result.success) {
        setError(result.error || 'Failed to join game');
      }
    } catch (e) {
      setError('Failed to join game');
    } finally {
      setJoining(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
      padding: '40px 20px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <img 
        src="/thesvgicon.svg" 
        alt="" 
        style={{
          position: 'absolute',
          top: '5%',
          left: '10%',
          width: '100px',
          height: '100px',
          opacity: 0.08,
          transform: 'rotate(-10deg)',
        }} 
      />
      <img 
        src="/thesvgicon.svg" 
        alt="" 
        style={{
          position: 'absolute',
          bottom: '10%',
          right: '5%',
          width: '120px',
          height: '120px',
          opacity: 0.08,
          transform: 'rotate(15deg)',
        }} 
      />

      {user && (
        <div style={{
          position: 'absolute',
          top: '24px',
          right: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          background: 'rgba(255,255,255,0.05)',
          padding: '12px 20px',
          borderRadius: '50px',
          border: '1px solid rgba(255,255,255,0.1)',
        }}>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '4px 12px',
            borderRadius: '12px',
            background: `linear-gradient(135deg, ${user.rankColor || '#c0c0c0'}22, ${user.rankColor || '#c0c0c0'}44)`,
            border: `1px solid ${user.rankColor || '#c0c0c0'}66`,
          }}>
            <span style={{ 
              color: user.rankColor || '#c0c0c0', 
              fontWeight: 'bold', 
              fontSize: '13px',
              textShadow: `0 0 10px ${user.rankColor || '#c0c0c0'}88`,
            }}>
              {user.rank || 'Silver'}
            </span>
            <span style={{ 
              color: user.rankColor || '#c0c0c0', 
              fontSize: '11px',
              opacity: 0.9,
            }}>
              {user.elo ?? 1000} ELO
            </span>
          </div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(255, 215, 0, 0.15)',
            padding: '6px 12px',
            borderRadius: '20px',
            border: '1px solid rgba(255, 215, 0, 0.3)',
          }}>
            <span style={{ fontSize: '14px' }}>🪙</span>
            <span style={{ color: '#ffd700', fontWeight: 'bold', fontSize: '13px' }}>
              {user.coins ?? 0}
            </span>
          </div>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #ff6b35, #e55a2b)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
          }}>
            {user.avatar || '👤'}
          </div>
          <div>
            <div style={{ color: 'white', fontWeight: '600', fontSize: '13px' }}>
              {user.displayName || user.username}
            </div>
            <div style={{ color: '#888', fontSize: '11px', display: 'flex', gap: '6px' }}>
              <span>🏆 {user.gamesWon ?? 0}</span>
              <span>🎮 {user.gamesPlayed ?? 0}</span>
            </div>
          </div>
          <button
            onClick={logout}
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: 'none',
              color: '#aaa',
              padding: '6px 12px',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '12px',
              marginLeft: '4px',
            }}
          >
            Logout
          </button>
        </div>
      )}

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        marginTop: '60px',
        marginBottom: '48px',
      }}>
        <span style={{ fontSize: '72px' }}>🫘</span>
        <div>
          <h1 style={{
            fontSize: '64px',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #ff6b35, #f7c59f)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0,
            letterSpacing: '-2px',
          }}>
            Bean Blast
          </h1>
          <p style={{
            color: '#666',
            fontSize: '16px',
            margin: '8px 0 0 4px',
            letterSpacing: '2px',
          }}>
            BATTLE ROYALE CARD GAME
          </p>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gap: '16px',
        maxWidth: '500px',
        width: '100%',
      }}>
        <button
          onClick={onCreateGame}
          style={{
            padding: '24px 32px',
            borderRadius: '20px',
            border: 'none',
            background: 'linear-gradient(135deg, #ff6b35, #e55a2b)',
            color: 'white',
            fontSize: '18px',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            boxShadow: '0 10px 40px rgba(255, 107, 53, 0.3)',
            transition: 'all 0.3s ease',
          }}
        >
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'rgba(255,255,255,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '28px',
          }}>
            🎮
          </div>
          <div style={{ textAlign: 'left' }}>
            <div>Create Online Game</div>
            <div style={{ fontSize: '13px', opacity: 0.8, fontWeight: '400', marginTop: '4px' }}>
              Host a game for friends to join
            </div>
          </div>
        </button>

        {!showJoinInput ? (
          <button
            onClick={() => setShowJoinInput(true)}
            style={{
              padding: '24px 32px',
              borderRadius: '20px',
              border: '1px solid rgba(255,255,255,0.15)',
              background: 'rgba(255,255,255,0.05)',
              backdropFilter: 'blur(10px)',
              color: 'white',
              fontSize: '18px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              transition: 'all 0.3s ease',
            }}
          >
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              background: 'rgba(255,255,255,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
            }}>
              🔗
            </div>
            <div style={{ textAlign: 'left' }}>
              <div>Join with Code</div>
              <div style={{ fontSize: '13px', opacity: 0.6, fontWeight: '400', marginTop: '4px' }}>
                Enter a friend's game code
              </div>
            </div>
          </button>
        ) : (
          <div style={{
            padding: '24px',
            borderRadius: '20px',
            border: '1px solid rgba(255,255,255,0.15)',
            background: 'rgba(255,255,255,0.05)',
            backdropFilter: 'blur(10px)',
          }}>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
              <input
                type="text"
                placeholder="ABCD12"
                value={joinCode}
                onChange={(e) => {
                  setJoinCode(e.target.value.toUpperCase().slice(0, 6));
                  setError('');
                }}
                style={{
                  flex: 1,
                  padding: '16px 20px',
                  borderRadius: '12px',
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: 'rgba(0,0,0,0.3)',
                  fontSize: '24px',
                  textAlign: 'center',
                  letterSpacing: '8px',
                  fontWeight: 'bold',
                  color: 'white',
                  outline: 'none',
                }}
                maxLength={6}
                autoFocus
              />
              <button
                onClick={handleJoin}
                disabled={joining}
                style={{
                  padding: '16px 28px',
                  borderRadius: '12px',
                  border: 'none',
                  background: joining ? 'rgba(255,107,53,0.5)' : 'linear-gradient(135deg, #ff6b35, #e55a2b)',
                  color: 'white',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: joining ? 'not-allowed' : 'pointer',
                }}
              >
                {joining ? '...' : 'Join'}
              </button>
            </div>
            {error && (
              <p style={{ color: '#ff6b6b', textAlign: 'center', margin: '8px 0 0', fontSize: '14px' }}>{error}</p>
            )}
            <button
              onClick={() => { setShowJoinInput(false); setJoinCode(''); setError(''); }}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#888',
                cursor: 'pointer',
                width: '100%',
                padding: '12px',
                fontSize: '14px',
                marginTop: '8px',
              }}
            >
              Cancel
            </button>
          </div>
        )}

        <div style={{
          height: '1px',
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)',
          margin: '8px 0',
        }} />

        <button
          onClick={onPlayOffline}
          style={{
            padding: '24px 32px',
            borderRadius: '20px',
            border: '1px solid rgba(255,255,255,0.08)',
            background: 'rgba(255,255,255,0.02)',
            color: '#aaa',
            fontSize: '18px',
            fontWeight: '600',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            transition: 'all 0.3s ease',
          }}
        >
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'rgba(255,255,255,0.05)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '28px',
          }}>
            🤖
          </div>
          <div style={{ textAlign: 'left' }}>
            <div>Play Offline</div>
            <div style={{ fontSize: '13px', opacity: 0.6, fontWeight: '400', marginTop: '4px' }}>
              Practice against CPU opponents
            </div>
          </div>
        </button>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: '12px',
        }}>
          <button
            onClick={() => { playSound('buttonClick'); setShowShop(true); }}
            style={{
              padding: '16px 12px',
              borderRadius: '20px',
              border: '1px solid rgba(251, 191, 36, 0.3)',
              background: 'rgba(251, 191, 36, 0.1)',
              color: '#fbbf24',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.3s ease',
            }}
          >
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: 'rgba(251, 191, 36, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '22px',
            }}>
              🛒
            </div>
            <div style={{ textAlign: 'center' }}>
              <div>Shop</div>
              <div style={{ fontSize: '10px', opacity: 0.6, fontWeight: '400', marginTop: '2px' }}>
                Card skins
              </div>
            </div>
          </button>

          <button
            onClick={() => { playSound('buttonClick'); setShowForge(true); }}
            style={{
              padding: '16px 12px',
              borderRadius: '20px',
              border: '1px solid rgba(243, 156, 18, 0.3)',
              background: 'rgba(243, 156, 18, 0.1)',
              color: '#f39c12',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.3s ease',
            }}
          >
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: 'rgba(243, 156, 18, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '22px',
            }}>
              🔥
            </div>
            <div style={{ textAlign: 'center' }}>
              <div>Forge</div>
              <div style={{ fontSize: '10px', opacity: 0.6, fontWeight: '400', marginTop: '2px' }}>
                Upgrade cards
              </div>
            </div>
          </button>

          <button
            onClick={onHowToPlay}
            style={{
              padding: '16px 12px',
              borderRadius: '20px',
              border: '1px solid rgba(52, 152, 219, 0.3)',
              background: 'rgba(52, 152, 219, 0.1)',
              color: '#3498db',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.3s ease',
            }}
          >
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: 'rgba(52, 152, 219, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '22px',
            }}>
              📖
            </div>
            <div style={{ textAlign: 'center' }}>
              <div>How to Play</div>
              <div style={{ fontSize: '10px', opacity: 0.6, fontWeight: '400', marginTop: '2px' }}>
                Rules & tips
              </div>
            </div>
          </button>
        </div>

        {user && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
            marginTop: '12px',
          }}>
            <button
              onClick={() => { playSound('buttonClick'); setShowCardCreator(true); }}
              style={{
                padding: '20px 24px',
                borderRadius: '20px',
                border: '1px solid rgba(155, 89, 182, 0.3)',
                background: 'rgba(155, 89, 182, 0.1)',
                color: '#9b59b6',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                transition: 'all 0.3s ease',
              }}
            >
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '14px',
                background: 'rgba(155, 89, 182, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
              }}>
                🎨
              </div>
              <div style={{ textAlign: 'left' }}>
                <div>Card Creator</div>
                <div style={{ fontSize: '11px', opacity: 0.6, fontWeight: '400', marginTop: '2px' }}>
                  Make custom cards
                </div>
              </div>
            </button>

            <button
              onClick={() => { playSound('buttonClick'); setShowLeaderboard(true); }}
              style={{
                padding: '20px 24px',
                borderRadius: '20px',
                border: '1px solid rgba(241, 196, 15, 0.3)',
                background: 'rgba(241, 196, 15, 0.1)',
                color: '#f1c40f',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                transition: 'all 0.3s ease',
              }}
            >
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '14px',
                background: 'rgba(241, 196, 15, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
              }}>
                🏆
              </div>
              <div style={{ textAlign: 'left' }}>
                <div>Leaderboard</div>
                <div style={{ fontSize: '11px', opacity: 0.6, fontWeight: '400', marginTop: '2px' }}>
                  ELO rankings
                </div>
              </div>
            </button>

          </div>
        )}

        <button
          onClick={() => { playSound('buttonClick'); setShowAdminReview(true); }}
          style={{
            marginTop: '12px',
            padding: '12px 20px',
            borderRadius: '12px',
            border: '1px solid rgba(231, 76, 60, 0.3)',
            background: 'rgba(231, 76, 60, 0.1)',
            color: '#e74c3c',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
          }}
        >
          Admin Review Panel
        </button>
      </div>

      {showShop && <Shop onClose={() => setShowShop(false)} />}
      {showForge && <Forge onClose={() => setShowForge(false)} />}
      {showCardCreator && <CardCreator onClose={() => setShowCardCreator(false)} />}
      {showAdminReview && <AdminReview onClose={() => setShowAdminReview(false)} />}
      {showLeaderboard && <Leaderboard onClose={() => setShowLeaderboard(false)} currentUserId={user?.id} />}

      <div style={{
        marginTop: '48px',
        display: 'flex',
        gap: '32px',
        color: '#555',
        fontSize: '13px',
      }}>
        <span>2-5 Players</span>
        <span>•</span>
        <span>Battle Royale</span>
        <span>•</span>
        <span>Cards</span>
      </div>
    </div>
  );
}
