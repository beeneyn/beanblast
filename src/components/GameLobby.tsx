import { useState, useEffect } from 'react';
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

  useEffect(() => {
    fetchGame();
    const interval = setInterval(fetchGame, 2000);
    return () => clearInterval(interval);
  }, [gameId]);

  async function fetchGame() {
    try {
      const response = await fetch(`/api/games/${gameId}`, { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        setGame(data.game);
        if (data.game.status === 'active' && data.gameState) {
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

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #2d5a27 0%, #1a3518 100%)',
        color: '#f4e4bc',
        fontSize: '24px',
      }}>
        Loading...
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
        background: 'linear-gradient(135deg, #2d5a27 0%, #1a3518 100%)',
        color: '#f4e4bc',
      }}>
        <p style={{ fontSize: '24px', marginBottom: '16px' }}>Game not found</p>
        <button onClick={onLeave} style={backButtonStyle}>Back to Menu</button>
      </div>
    );
  }

  const isHost = game.hostUserId === user?.id;
  const canStart = game.players.length >= 2;

  const containerStyle: React.CSSProperties = {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    background: 'linear-gradient(135deg, #2d5a27 0%, #1a3518 100%)',
    padding: '40px 20px',
  };

  const lobbyBoxStyle: React.CSSProperties = {
    background: 'linear-gradient(145deg, #8B4513, #654321)',
    borderRadius: '16px',
    padding: '32px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 2px 0 rgba(255,255,255,0.1)',
    border: '3px solid #4a3728',
    maxWidth: '500px',
    width: '100%',
  };

  const codeStyle: React.CSSProperties = {
    background: '#f4e4bc',
    padding: '16px 32px',
    borderRadius: '12px',
    fontSize: '32px',
    fontWeight: 'bold',
    letterSpacing: '8px',
    color: '#4a3728',
    marginBottom: '24px',
    textAlign: 'center',
  };

  const playerSlotStyle = (filled: boolean): React.CSSProperties => ({
    background: filled ? 'rgba(46, 204, 113, 0.2)' : 'rgba(255,255,255,0.1)',
    border: `2px solid ${filled ? '#2ecc71' : 'rgba(255,255,255,0.2)'}`,
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  });

  return (
    <div style={containerStyle}>
      <h1 style={{
        fontSize: '48px',
        color: '#f4e4bc',
        textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
        marginBottom: '8px',
        fontFamily: 'serif',
      }}>
        Game Lobby
      </h1>

      <p style={{ color: '#f4e4bc', marginBottom: '24px', opacity: 0.8 }}>
        Share this code with friends:
      </p>

      <div style={lobbyBoxStyle}>
        <div style={codeStyle}>
          {game.joinCode}
        </div>

        <h3 style={{ color: '#f4e4bc', marginBottom: '16px' }}>
          Players ({game.players.length}/{game.maxPlayers})
        </h3>

        {Array.from({ length: game.maxPlayers }).map((_, i) => {
          const player = game.players[i];
          return (
            <div key={i} style={playerSlotStyle(!!player)}>
              <span style={{ fontSize: '28px' }}>
                {player ? (player.avatar || '👤') : '➕'}
              </span>
              <div style={{ flex: 1, color: '#f4e4bc' }}>
                {player ? (
                  <>
                    <div style={{ fontWeight: 'bold' }}>
                      {player.playerName}
                      {player.isCpu && <span style={{ opacity: 0.7 }}> (CPU)</span>}
                      {player.isHost && <span style={{ color: '#f39c12' }}> Host</span>}
                    </div>
                  </>
                ) : (
                  <span style={{ opacity: 0.5 }}>Waiting for player...</span>
                )}
              </div>
            </div>
          );
        })}

        {error && (
          <div style={{
            background: '#e74c3c',
            color: 'white',
            padding: '12px',
            borderRadius: '8px',
            marginTop: '16px',
            textAlign: 'center',
          }}>
            {error}
          </div>
        )}

        {isHost && (
          <div style={{ marginTop: '24px' }}>
            {game.players.length < game.maxPlayers && (
              <button
                onClick={addCpu}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'linear-gradient(145deg, #3498db, #2980b9)',
                  color: 'white',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  marginBottom: '12px',
                  boxShadow: '0 4px 0 #1f618d',
                }}
              >
                Add CPU Player
              </button>
            )}

            <button
              onClick={startGame}
              disabled={!canStart || starting}
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: '8px',
                border: 'none',
                background: canStart 
                  ? 'linear-gradient(145deg, #2ecc71, #27ae60)' 
                  : 'rgba(255,255,255,0.2)',
                color: 'white',
                fontSize: '18px',
                fontWeight: 'bold',
                cursor: canStart ? 'pointer' : 'not-allowed',
                boxShadow: canStart ? '0 4px 0 #1e8449' : 'none',
                opacity: canStart ? 1 : 0.5,
              }}
            >
              {starting ? 'Starting...' : (canStart ? 'Start Game' : 'Need at least 2 players')}
            </button>
          </div>
        )}

        {!isHost && (
          <p style={{
            color: '#f4e4bc',
            textAlign: 'center',
            marginTop: '24px',
            opacity: 0.8,
          }}>
            Waiting for host to start the game...
          </p>
        )}

        <button
          onClick={onLeave}
          style={backButtonStyle}
        >
          Leave Lobby
        </button>
      </div>
    </div>
  );
}

const backButtonStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px',
  borderRadius: '8px',
  border: '2px solid rgba(255,255,255,0.3)',
  background: 'transparent',
  color: '#f4e4bc',
  fontSize: '16px',
  cursor: 'pointer',
  marginTop: '16px',
};
