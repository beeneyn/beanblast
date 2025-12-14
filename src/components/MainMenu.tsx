import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { playMusic, playSound, isMusicPlaying } from '../hooks/useSound';
import { useIsMobile } from '../hooks/useIsMobile';
import { Shop } from './Shop';
import Forge from './Forge';
import CardCreator from './CardCreator';
import AdminReview from './AdminReview';
import { Leaderboard } from './Leaderboard';
import DevCardRenderer from './DevCardRenderer';
import { 
  Gamepad2, 
  Globe, 
  Users, 
  Bot, 
  ShoppingCart, 
  Flame, 
  BookOpen, 
  Palette, 
  Trophy, 
  Shield,
  LogOut,
  Coins,
  Search,
  Sparkles
} from 'lucide-react';

interface MainMenuProps {
  onPlayOffline: () => void;
  onCreateGame: () => void;
  onJoinGame: (code: string) => Promise<{ success: boolean; error?: string }>;
  onHowToPlay: () => void;
  onFindMatch?: () => void;
}

export function MainMenu({ onPlayOffline, onCreateGame, onJoinGame, onHowToPlay, onFindMatch }: MainMenuProps) {
  const { user, logout } = useAuth();
  const isMobile = useIsMobile();
  
  const isDevEnvironment = typeof window !== 'undefined' && (
    window.location.hostname.includes('replit.dev') ||
    window.location.hostname.includes('.repl.co') ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname.startsWith('192.168.') ||
    window.location.hostname.startsWith('10.') ||
    window.location.hostname.startsWith('172.')
  );
  const [showJoinInput, setShowJoinInput] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');
  const [showShop, setShowShop] = useState(false);
  const [showForge, setShowForge] = useState(false);
  const [showCardCreator, setShowCardCreator] = useState(false);
  const [showAdminReview, setShowAdminReview] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showDevCardRenderer, setShowDevCardRenderer] = useState(false);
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
      background: 'linear-gradient(180deg, #0a0a15 0%, #1a1a2e 30%, #16213e 60%, #0f3460 100%)',
      padding: isMobile ? '70px 12px 20px' : '40px 20px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute',
        top: '15%',
        left: '10%',
        width: '250px',
        height: '250px',
        background: 'radial-gradient(circle, rgba(255, 107, 53, 0.12) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(50px)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        bottom: '20%',
        right: '5%',
        width: '300px',
        height: '300px',
        background: 'radial-gradient(circle, rgba(155, 89, 182, 0.1) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(60px)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        top: '60%',
        left: '5%',
        width: '200px',
        height: '200px',
        background: 'radial-gradient(circle, rgba(52, 152, 219, 0.08) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(40px)',
        pointerEvents: 'none',
      }} />

      {user && (
        <div style={{
          position: 'fixed',
          top: isMobile ? '8px' : '24px',
          right: isMobile ? '8px' : '24px',
          left: isMobile ? '8px' : 'auto',
          display: 'flex',
          alignItems: 'center',
          gap: isMobile ? '6px' : '12px',
          background: 'rgba(0, 0, 0, 0.4)',
          backdropFilter: 'blur(20px)',
          padding: isMobile ? '8px 10px' : '12px 20px',
          borderRadius: '50px',
          border: '1px solid rgba(255,255,255,0.08)',
          zIndex: 100,
          justifyContent: isMobile ? 'space-between' : 'flex-start',
        }}>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '4px 12px',
            borderRadius: '12px',
            background: `linear-gradient(135deg, ${user.rankColor || '#c0c0c0'}15, ${user.rankColor || '#c0c0c0'}30)`,
            border: `1px solid ${user.rankColor || '#c0c0c0'}44`,
          }}>
            <span style={{ 
              color: user.rankColor || '#c0c0c0', 
              fontWeight: 'bold', 
              fontSize: '13px',
              textShadow: `0 0 10px ${user.rankColor || '#c0c0c0'}66`,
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
            background: 'rgba(255, 215, 0, 0.1)',
            padding: '6px 12px',
            borderRadius: '20px',
            border: '1px solid rgba(255, 215, 0, 0.2)',
          }}>
            <Coins size={14} color="#ffd700" />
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
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px', display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}><Trophy size={11} /> {user.gamesWon ?? 0}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}><Gamepad2 size={11} /> {user.gamesPlayed ?? 0}</span>
            </div>
          </div>
          <button
            onClick={logout}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: 'none',
              color: 'rgba(255,255,255,0.6)',
              padding: '6px 12px',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '12px',
              marginLeft: '4px',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.15)';
              e.currentTarget.style.color = 'white';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
              e.currentTarget.style.color = 'rgba(255,255,255,0.6)';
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
        animation: 'fadeInDown 0.6s ease-out',
      }}>
        <img 
          src="/favicon.svg" 
          alt="Bean Blast" 
          style={{ 
            width: '80px', 
            height: '80px',
            filter: 'drop-shadow(0 0 30px rgba(255, 107, 53, 0.5))',
          }} 
        />
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h1 style={{
              fontSize: '56px',
              fontWeight: '800',
              background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              margin: 0,
              letterSpacing: '-2px',
            }}>
              Bean Blast
            </h1>
            {isDevEnvironment && (
              <span style={{
                background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                color: 'white',
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: '700',
                letterSpacing: '1px',
                textTransform: 'uppercase',
                boxShadow: '0 4px 12px rgba(139, 92, 246, 0.4)',
                animation: 'pulse 2s ease-in-out infinite',
              }}>
                BETA
              </span>
            )}
          </div>
          <p style={{
            color: 'rgba(255,255,255,0.4)',
            fontSize: '14px',
            margin: '8px 0 0 4px',
            letterSpacing: '3px',
            textTransform: 'uppercase',
          }}>
            Battle Royale Card Game
          </p>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gap: isMobile ? '10px' : '16px',
        maxWidth: '500px',
        width: '100%',
        animation: 'fadeInUp 0.6s ease-out 0.1s both',
      }}>
        <button
          onClick={onCreateGame}
          style={{
            padding: isMobile ? '14px 16px' : '24px 32px',
            borderRadius: isMobile ? '16px' : '20px',
            border: 'none',
            background: 'linear-gradient(135deg, #ff6b35, #e55a2b)',
            color: 'white',
            fontSize: isMobile ? '15px' : '18px',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: isMobile ? '12px' : '16px',
            boxShadow: '0 10px 40px rgba(255, 107, 53, 0.35)',
            transition: 'all 0.3s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.boxShadow = '0 15px 50px rgba(255, 107, 53, 0.45)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 10px 40px rgba(255, 107, 53, 0.35)';
          }}
        >
          <div style={{
            width: isMobile ? '40px' : '56px',
            height: isMobile ? '40px' : '56px',
            minWidth: isMobile ? '40px' : '56px',
            borderRadius: isMobile ? '12px' : '16px',
            background: 'rgba(255,255,255,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Globe size={isMobile ? 20 : 28} />
          </div>
          <div style={{ textAlign: 'left', flex: 1 }}>
            <div>Create Private Game</div>
            <div style={{ fontSize: isMobile ? '11px' : '13px', opacity: 0.8, fontWeight: '400', marginTop: '2px' }}>
              Host a game for friends to join
            </div>
          </div>
        </button>

        {onFindMatch && (
          <button
            onClick={onFindMatch}
            style={{
              padding: isMobile ? '14px 16px' : '24px 32px',
              borderRadius: isMobile ? '16px' : '20px',
              border: 'none',
              background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
              color: 'white',
              fontSize: isMobile ? '15px' : '18px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: isMobile ? '12px' : '16px',
              boxShadow: '0 10px 40px rgba(139, 92, 246, 0.35)',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px)';
              e.currentTarget.style.boxShadow = '0 15px 50px rgba(139, 92, 246, 0.45)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 10px 40px rgba(139, 92, 246, 0.35)';
            }}
          >
            <div style={{
              width: isMobile ? '40px' : '56px',
              height: isMobile ? '40px' : '56px',
              minWidth: isMobile ? '40px' : '56px',
              borderRadius: isMobile ? '12px' : '16px',
              background: 'rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Search size={isMobile ? 20 : 28} />
            </div>
            <div style={{ textAlign: 'left', flex: 1 }}>
              <div>Find Match</div>
              <div style={{ fontSize: isMobile ? '11px' : '13px', opacity: 0.8, fontWeight: '400', marginTop: '2px' }}>
                Play ranked with random players
              </div>
            </div>
          </button>
        )}

        {!showJoinInput ? (
          <button
            onClick={() => setShowJoinInput(true)}
            style={{
              padding: isMobile ? '14px 16px' : '24px 32px',
              borderRadius: isMobile ? '16px' : '20px',
              border: '1px solid rgba(255,255,255,0.1)',
              background: 'rgba(255,255,255,0.03)',
              backdropFilter: 'blur(10px)',
              color: 'white',
              fontSize: isMobile ? '15px' : '18px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: isMobile ? '12px' : '16px',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
            }}
          >
            <div style={{
              width: isMobile ? '40px' : '56px',
              height: isMobile ? '40px' : '56px',
              minWidth: isMobile ? '40px' : '56px',
              borderRadius: isMobile ? '12px' : '16px',
              background: 'rgba(255,255,255,0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Users size={isMobile ? 20 : 28} />
            </div>
            <div style={{ textAlign: 'left', flex: 1 }}>
              <div>Join with Code</div>
              <div style={{ fontSize: isMobile ? '11px' : '13px', opacity: 0.5, fontWeight: '400', marginTop: '2px' }}>
                Enter a friend's game code
              </div>
            </div>
          </button>
        ) : (
          <div style={{
            padding: isMobile ? '16px' : '24px',
            borderRadius: isMobile ? '16px' : '20px',
            border: '1px solid rgba(255,255,255,0.1)',
            background: 'rgba(255,255,255,0.03)',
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
                color: 'rgba(255,255,255,0.5)',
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
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)',
          margin: '8px 0',
        }} />

        <button
          onClick={onPlayOffline}
          style={{
            padding: isMobile ? '14px 16px' : '24px 32px',
            borderRadius: isMobile ? '16px' : '20px',
            border: '1px solid rgba(255,255,255,0.06)',
            background: 'rgba(255,255,255,0.02)',
            color: 'rgba(255,255,255,0.7)',
            fontSize: isMobile ? '15px' : '18px',
            fontWeight: '600',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: isMobile ? '12px' : '16px',
            transition: 'all 0.3s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
            e.currentTarget.style.color = 'white';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
            e.currentTarget.style.color = 'rgba(255,255,255,0.7)';
          }}
        >
          <div style={{
            width: isMobile ? '40px' : '56px',
            height: isMobile ? '40px' : '56px',
            minWidth: isMobile ? '40px' : '56px',
            borderRadius: isMobile ? '12px' : '16px',
            background: 'rgba(255,255,255,0.05)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Bot size={isMobile ? 20 : 28} />
          </div>
          <div style={{ textAlign: 'left', flex: 1 }}>
            <div>Play Offline</div>
            <div style={{ fontSize: isMobile ? '11px' : '13px', opacity: 0.5, fontWeight: '400', marginTop: '2px' }}>
              Practice against CPU opponents
            </div>
          </div>
        </button>

        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr 1fr' : '1fr 1fr 1fr',
          gap: isMobile ? '8px' : '12px',
        }}>
          {[
            { label: 'Shop', sublabel: 'Card skins', icon: <ShoppingCart size={22} />, color: '#fbbf24', onClick: () => { playSound('buttonClick'); setShowShop(true); } },
            { label: 'Forge', sublabel: 'Upgrade cards', icon: <Flame size={22} />, color: '#f39c12', onClick: () => { playSound('buttonClick'); setShowForge(true); } },
            { label: 'How to Play', sublabel: 'Rules & tips', icon: <BookOpen size={22} />, color: '#3498db', onClick: onHowToPlay },
          ].map((item, i) => (
            <button
              key={i}
              onClick={item.onClick}
              style={{
                padding: '16px 12px',
                borderRadius: '20px',
                border: `1px solid ${item.color}25`,
                background: `${item.color}10`,
                color: item.color,
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = `${item.color}20`;
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = `${item.color}10`;
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: `${item.color}15`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '22px',
              }}>
                {item.icon}
              </div>
              <div style={{ textAlign: 'center' }}>
                <div>{item.label}</div>
                <div style={{ fontSize: '10px', opacity: 0.6, fontWeight: '400', marginTop: '2px' }}>
                  {item.sublabel}
                </div>
              </div>
            </button>
          ))}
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
                border: '1px solid rgba(155, 89, 182, 0.25)',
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
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(155, 89, 182, 0.2)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(155, 89, 182, 0.1)';
                e.currentTarget.style.transform = 'translateY(0)';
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
              }}>
                <Palette size={24} />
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
                border: '1px solid rgba(241, 196, 15, 0.25)',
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
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(241, 196, 15, 0.2)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(241, 196, 15, 0.1)';
                e.currentTarget.style.transform = 'translateY(0)';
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
              }}>
                <Trophy size={24} />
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
            border: '1px solid rgba(231, 76, 60, 0.2)',
            background: 'rgba(231, 76, 60, 0.08)',
            color: '#e74c3c',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(231, 76, 60, 0.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(231, 76, 60, 0.08)';
          }}
        >
          Admin Review Panel
        </button>

        {isDevEnvironment && (
          <button
            onClick={() => { playSound('buttonClick'); setShowDevCardRenderer(true); }}
            style={{
              marginTop: '12px',
              padding: '12px 20px',
              borderRadius: '12px',
              border: '1px solid rgba(139, 92, 246, 0.3)',
              background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(124, 58, 237, 0.15))',
              color: '#a78bfa',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'linear-gradient(135deg, rgba(139, 92, 246, 0.25), rgba(124, 58, 237, 0.25))';
              e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(124, 58, 237, 0.15))';
              e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.3)';
            }}
          >
            <Sparkles size={16} />
            Dev Card Renderer
            <span style={{
              background: 'rgba(139, 92, 246, 0.3)',
              padding: '2px 6px',
              borderRadius: '4px',
              fontSize: '9px',
              fontWeight: 'bold',
            }}>
              DEV
            </span>
          </button>
        )}
      </div>

      {showShop && <Shop onClose={() => setShowShop(false)} />}
      {showForge && <Forge onClose={() => setShowForge(false)} />}
      {showCardCreator && <CardCreator onClose={() => setShowCardCreator(false)} />}
      {showAdminReview && <AdminReview onClose={() => setShowAdminReview(false)} />}
      {showLeaderboard && <Leaderboard onClose={() => setShowLeaderboard(false)} currentUserId={user?.id} />}
      {showDevCardRenderer && <DevCardRenderer onClose={() => setShowDevCardRenderer(false)} />}

      <div style={{
        marginTop: '48px',
        display: 'flex',
        gap: '24px',
        color: 'rgba(255,255,255,0.3)',
        fontSize: '13px',
      }}>
        <span>2-5 Players</span>
        <span style={{ opacity: 0.5 }}>•</span>
        <span>Battle Royale</span>
        <span style={{ opacity: 0.5 }}>•</span>
        <span>Cards</span>
      </div>

      <style>{`
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
