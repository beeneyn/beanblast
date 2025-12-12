import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Bot, Rocket, Clock } from 'lucide-react';

interface Player {
  id?: string;
  userId?: string;
  playerName: string;
  avatar?: string;
  isCpu: boolean;
  isHost: boolean;
}

interface Game {
  id: string;
  joinCode: string;
  maxPlayers: number;
  currentPlayers: number;
  hostUserId: string;
  players: Player[];
  rulesJson?: any;
}

interface GameLobbyProps {
  gameId: string;
  onStart: (gameState: any) => void;
  onLeave: () => void;
}

export function GameLobby({ gameId, onStart, onLeave }: GameLobbyProps) {
  const { user } = useAuth();
  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [starting, setStarting] = useState(false);
  const [copied, setCopied] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (!user) return;
    
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'authenticate', userId: user.id, gameId }));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'game_started' && data.gameState && !hasStartedRef.current) {
          hasStartedRef.current = true;
          onStart(data.gameState);
        } else if (data.type === 'player_joined') {
          fetchGame();
        }
      } catch (e) {
        console.error('WebSocket message error:', e);
      }
    };

    return () => {
      ws.close();
    };
  }, [user, gameId]);

  useEffect(() => {
    fetchGame();
    const interval = setInterval(fetchGame, 3000);
    return () => clearInterval(interval);
  }, [gameId]);

  async function fetchGame() {
    try {
      const response = await fetch(`/api/games/${gameId}`, { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        setGame(data.game);
        if (data.game.status === 'active' && data.gameState && !hasStartedRef.current) {
          hasStartedRef.current = true;
          onStart(data.gameState);
        }
      } else {
        setError('Game not found');
      }
    } catch (e) {
      setError('Failed to load game');
    } finally {
      setLoading(false);
    }
  }

  async function addCpu() {
    try {
      const response = await fetch(`/api/games/${gameId}/add-cpu`, {
        method: 'POST',
        credentials: 'include',
      });
      if (response.ok) {
        fetchGame();
      }
    } catch (e) {
      console.error('Failed to add CPU:', e);
    }
  }

  async function startGame() {
    setStarting(true);
    try {
      const response = await fetch(`/api/games/${gameId}/start`, {
        method: 'POST',
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        onStart(data.gameState);
      } else {
        const data = await response.json();
        setError(data.message || 'Failed to start game');
      }
    } catch (e) {
      setError('Failed to start game');
    } finally {
      setStarting(false);
    }
  }

  function copyCode() {
    if (game) {
      navigator.clipboard.writeText(game.joinCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(180deg, #0a0a15 0%, #1a1a2e 50%, #16213e 100%)',
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute',
          top: '30%',
          left: '20%',
          width: '200px',
          height: '200px',
          background: 'radial-gradient(circle, rgba(255, 107, 53, 0.1) 0%, transparent 70%)',
          borderRadius: '50%',
          filter: 'blur(40px)',
        }} />
        <div style={{ textAlign: 'center', zIndex: 1 }}>
          <div style={{ 
            fontSize: '64px', 
            marginBottom: '24px',
            animation: 'bounce 1.5s ease-in-out infinite',
          }}>🫘</div>
          <div style={{ fontSize: '18px', color: 'rgba(255,255,255,0.6)' }}>Loading lobby...</div>
        </div>
        <style>{`
          @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-15px); }
          }
        `}</style>
      </div>
    );
  }

  if (!game) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(180deg, #0a0a15 0%, #1a1a2e 50%, #16213e 100%)',
        color: 'white',
      }}>
        <div style={{ fontSize: '64px', marginBottom: '24px' }}>😕</div>
        <p style={{ fontSize: '24px', marginBottom: '24px', color: 'rgba(255,255,255,0.8)' }}>Game not found</p>
        <button
          onClick={onLeave}
          style={{
            padding: '16px 36px',
            borderRadius: '14px',
            border: '1px solid rgba(255,255,255,0.15)',
            background: 'rgba(255,255,255,0.05)',
            color: 'white',
            fontSize: '16px',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
          }}
        >
          Back to Menu
        </button>
      </div>
    );
  }

  const isHost = game.hostUserId === user?.id;
  const canStart = game.players.length >= 2;

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      background: 'linear-gradient(180deg, #0a0a15 0%, #1a1a2e 30%, #16213e 60%, #0f3460 100%)',
      padding: '40px 20px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute',
        top: '20%',
        right: '10%',
        width: '300px',
        height: '300px',
        background: 'radial-gradient(circle, rgba(255, 107, 53, 0.1) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(60px)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        bottom: '20%',
        left: '10%',
        width: '250px',
        height: '250px',
        background: 'radial-gradient(circle, rgba(46, 204, 113, 0.08) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(50px)',
        pointerEvents: 'none',
      }} />

      <button
        onClick={onLeave}
        style={{
          position: 'absolute',
          top: '24px',
          left: '24px',
          padding: '12px 20px',
          borderRadius: '12px',
          border: '1px solid rgba(255,255,255,0.08)',
          background: 'rgba(0,0,0,0.3)',
          backdropFilter: 'blur(10px)',
          color: 'rgba(255,255,255,0.7)',
          fontSize: '14px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          transition: 'all 0.2s',
          zIndex: 10,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
          e.currentTarget.style.color = 'white';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(0,0,0,0.3)';
          e.currentTarget.style.color = 'rgba(255,255,255,0.7)';
        }}
      >
        ← Leave
      </button>

      <div style={{ marginTop: '40px', textAlign: 'center', marginBottom: '32px', zIndex: 1 }}>
        <h1 style={{
          fontSize: '40px',
          fontWeight: '700',
          background: 'linear-gradient(135deg, #fff, rgba(255,255,255,0.8))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          margin: '0 0 8px',
        }}>
          Game Lobby
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '15px' }}>
          Share this code with friends to join
        </p>
      </div>

      <div
        onClick={copyCode}
        style={{
          background: 'linear-gradient(135deg, rgba(255,107,53,0.15), rgba(255,107,53,0.08))',
          border: '2px solid rgba(255,107,53,0.25)',
          borderRadius: '24px',
          padding: '28px 56px',
          marginBottom: '40px',
          cursor: 'pointer',
          transition: 'all 0.3s ease',
          textAlign: 'center',
          zIndex: 1,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.02)';
          e.currentTarget.style.borderColor = 'rgba(255,107,53,0.4)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.borderColor = 'rgba(255,107,53,0.25)';
        }}
      >
        <div style={{
          fontSize: '52px',
          fontWeight: '800',
          letterSpacing: '14px',
          background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontFamily: 'monospace',
          textShadow: '0 0 40px rgba(255, 107, 53, 0.3)',
        }}>
          {game.joinCode}
        </div>
        <div style={{
          color: copied ? '#2ecc71' : 'rgba(255,255,255,0.5)',
          fontSize: '13px',
          marginTop: '10px',
          transition: 'color 0.2s',
        }}>
          {copied ? '✓ Copied to clipboard!' : 'Click to copy'}
        </div>
      </div>

      <div style={{
        background: 'rgba(0, 0, 0, 0.3)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '28px',
        padding: '32px',
        maxWidth: '480px',
        width: '100%',
        zIndex: 1,
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px',
        }}>
          <h3 style={{ color: 'white', margin: 0, fontSize: '18px', fontWeight: '600' }}>
            Players
          </h3>
          <span style={{
            background: 'rgba(255,255,255,0.08)',
            padding: '6px 16px',
            borderRadius: '20px',
            color: 'rgba(255,255,255,0.6)',
            fontSize: '14px',
          }}>
            {game.players.length} / {game.maxPlayers}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {Array.from({ length: game.maxPlayers }).map((_, i) => {
            const player = game.players[i];
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '16px 20px',
                  borderRadius: '18px',
                  background: player ? 'rgba(46, 204, 113, 0.08)' : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${player ? 'rgba(46, 204, 113, 0.15)' : 'rgba(255,255,255,0.04)'}`,
                  transition: 'all 0.3s',
                }}
              >
                <div style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '16px',
                  background: player 
                    ? 'linear-gradient(135deg, #2ecc71, #27ae60)'
                    : 'rgba(255,255,255,0.05)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '26px',
                }}>
                  {player ? (player.avatar || '👤') : '?'}
                </div>
                <div style={{ flex: 1 }}>
                  {player ? (
                    <>
                      <div style={{ color: 'white', fontWeight: '600', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {player.playerName}
                        {player.isHost && (
                          <span style={{
                            background: 'linear-gradient(135deg, rgba(255,107,53,0.2), rgba(255,107,53,0.1))',
                            color: '#ff6b35',
                            padding: '3px 10px',
                            borderRadius: '8px',
                            fontSize: '11px',
                            fontWeight: '600',
                          }}>
                            HOST
                          </span>
                        )}
                      </div>
                      {player.isCpu && (
                        <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', marginTop: '2px' }}>
                          CPU Player
                        </div>
                      )}
                    </>
                  ) : (
                    <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '14px' }}>
                      Waiting for player...
                    </div>
                  )}
                </div>
                {player && (
                  <div style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    background: '#2ecc71',
                    boxShadow: '0 0 12px rgba(46, 204, 113, 0.6)',
                  }} />
                )}
              </div>
            );
          })}
        </div>

        {error && (
          <div style={{
            background: 'rgba(231, 76, 60, 0.1)',
            border: '1px solid rgba(231, 76, 60, 0.2)',
            color: '#ff6b6b',
            padding: '14px 16px',
            borderRadius: '14px',
            marginTop: '20px',
            fontSize: '14px',
            textAlign: 'center',
          }}>
            {error}
          </div>
        )}

        {isHost && (
          <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {game.players.length < game.maxPlayers && (
              <button
                onClick={addCpu}
                style={{
                  width: '100%',
                  padding: '16px',
                  borderRadius: '14px',
                  border: '1px solid rgba(255,255,255,0.08)',
                  background: 'rgba(255,255,255,0.03)',
                  color: 'white',
                  fontSize: '15px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                }}
              >
                <Bot size={18} /> Add CPU Player
              </button>
            )}

            <button
              onClick={startGame}
              disabled={!canStart || starting}
              style={{
                width: '100%',
                padding: '20px',
                borderRadius: '16px',
                border: 'none',
                background: canStart 
                  ? 'linear-gradient(135deg, #ff6b35, #e55a2b)'
                  : 'rgba(255,255,255,0.08)',
                color: 'white',
                fontSize: '17px',
                fontWeight: '700',
                cursor: canStart ? 'pointer' : 'not-allowed',
                opacity: canStart ? 1 : 0.5,
                boxShadow: canStart ? '0 10px 40px rgba(255, 107, 53, 0.35)' : 'none',
                transition: 'all 0.3s',
              }}
            >
              {starting ? 'Starting...' : (canStart ? <><Rocket size={18} /> Start Game</> : 'Need at least 2 players')}
            </button>
          </div>
        )}

        {!isHost && (
          <div style={{
            marginTop: '24px',
            padding: '24px',
            borderRadius: '16px',
            background: 'rgba(255,255,255,0.03)',
            textAlign: 'center',
          }}>
            <div style={{ marginBottom: '12px', animation: 'pulse 2s ease-in-out infinite' }}><Clock size={36} /></div>
            <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: '14px' }}>
              Waiting for host to start the game...
            </p>
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
      `}</style>
    </div>
  );
}
