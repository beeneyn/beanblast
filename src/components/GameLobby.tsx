import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';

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
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
        color: 'white',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🫘</div>
          <div style={{ fontSize: '18px', opacity: 0.7 }}>Loading lobby...</div>
        </div>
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
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
        color: 'white',
      }}>
        <div style={{ fontSize: '64px', marginBottom: '24px' }}>😕</div>
        <p style={{ fontSize: '24px', marginBottom: '24px' }}>Game not found</p>
        <button
          onClick={onLeave}
          style={{
            padding: '14px 32px',
            borderRadius: '12px',
            border: '1px solid rgba(255,255,255,0.2)',
            background: 'transparent',
            color: 'white',
            fontSize: '16px',
            cursor: 'pointer',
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
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
      padding: '40px 20px',
      position: 'relative',
    }}>
      <button
        onClick={onLeave}
        style={{
          position: 'absolute',
          top: '24px',
          left: '24px',
          padding: '12px 20px',
          borderRadius: '12px',
          border: '1px solid rgba(255,255,255,0.1)',
          background: 'rgba(255,255,255,0.05)',
          color: '#aaa',
          fontSize: '14px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        ← Leave
      </button>

      <div style={{ marginTop: '40px', textAlign: 'center', marginBottom: '32px' }}>
        <h1 style={{
          fontSize: '36px',
          fontWeight: '700',
          color: 'white',
          margin: '0 0 8px',
        }}>
          Game Lobby
        </h1>
        <p style={{ color: '#888', fontSize: '14px' }}>
          Share this code with friends to join
        </p>
      </div>

      <div
        onClick={copyCode}
        style={{
          background: 'linear-gradient(135deg, rgba(255,107,53,0.2), rgba(255,107,53,0.1))',
          border: '2px solid rgba(255,107,53,0.3)',
          borderRadius: '20px',
          padding: '24px 48px',
          marginBottom: '40px',
          cursor: 'pointer',
          transition: 'all 0.3s ease',
          textAlign: 'center',
        }}
      >
        <div style={{
          fontSize: '48px',
          fontWeight: '800',
          letterSpacing: '12px',
          color: '#ff6b35',
          fontFamily: 'monospace',
        }}>
          {game.joinCode}
        </div>
        <div style={{
          color: copied ? '#2ecc71' : '#888',
          fontSize: '13px',
          marginTop: '8px',
        }}>
          {copied ? '✓ Copied!' : 'Click to copy'}
        </div>
      </div>

      <div style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '24px',
        padding: '32px',
        maxWidth: '480px',
        width: '100%',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px',
        }}>
          <h3 style={{ color: 'white', margin: 0, fontSize: '18px' }}>
            Players
          </h3>
          <span style={{
            background: 'rgba(255,255,255,0.1)',
            padding: '6px 14px',
            borderRadius: '20px',
            color: '#888',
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
                  borderRadius: '16px',
                  background: player ? 'rgba(46, 204, 113, 0.1)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${player ? 'rgba(46, 204, 113, 0.2)' : 'rgba(255,255,255,0.05)'}`,
                }}
              >
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '14px',
                  background: player 
                    ? 'linear-gradient(135deg, #2ecc71, #27ae60)'
                    : 'rgba(255,255,255,0.05)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px',
                }}>
                  {player ? (player.avatar || '👤') : '?'}
                </div>
                <div style={{ flex: 1 }}>
                  {player ? (
                    <>
                      <div style={{ color: 'white', fontWeight: '600', fontSize: '15px' }}>
                        {player.playerName}
                        {player.isHost && (
                          <span style={{
                            marginLeft: '8px',
                            background: 'rgba(255,107,53,0.2)',
                            color: '#ff6b35',
                            padding: '2px 8px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: '500',
                          }}>
                            HOST
                          </span>
                        )}
                      </div>
                      {player.isCpu && (
                        <div style={{ color: '#888', fontSize: '12px', marginTop: '2px' }}>
                          CPU Player
                        </div>
                      )}
                    </>
                  ) : (
                    <div style={{ color: '#555', fontSize: '14px' }}>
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
                    boxShadow: '0 0 10px rgba(46, 204, 113, 0.5)',
                  }} />
                )}
              </div>
            );
          })}
        </div>

        {error && (
          <div style={{
            background: 'rgba(231, 76, 60, 0.15)',
            border: '1px solid rgba(231, 76, 60, 0.3)',
            color: '#ff6b6b',
            padding: '14px 16px',
            borderRadius: '12px',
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
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: 'rgba(255,255,255,0.05)',
                  color: 'white',
                  fontSize: '15px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                }}
              >
                <span>🤖</span> Add CPU Player
              </button>
            )}

            <button
              onClick={startGame}
              disabled={!canStart || starting}
              style={{
                width: '100%',
                padding: '18px',
                borderRadius: '14px',
                border: 'none',
                background: canStart 
                  ? 'linear-gradient(135deg, #ff6b35, #e55a2b)'
                  : 'rgba(255,255,255,0.1)',
                color: 'white',
                fontSize: '17px',
                fontWeight: '700',
                cursor: canStart ? 'pointer' : 'not-allowed',
                opacity: canStart ? 1 : 0.5,
                boxShadow: canStart ? '0 8px 30px rgba(255, 107, 53, 0.3)' : 'none',
              }}
            >
              {starting ? 'Starting...' : (canStart ? '🚀 Start Game' : 'Need at least 2 players')}
            </button>
          </div>
        )}

        {!isHost && (
          <div style={{
            marginTop: '24px',
            padding: '20px',
            borderRadius: '14px',
            background: 'rgba(255,255,255,0.03)',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '32px', marginBottom: '12px' }}>⏳</div>
            <p style={{ color: '#888', margin: 0, fontSize: '14px' }}>
              Waiting for host to start the game...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
