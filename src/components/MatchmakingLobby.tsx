import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useIsMobile } from '../hooks/useIsMobile';
import { Users, Clock, X, Loader2 } from 'lucide-react';

interface MatchmakingPlayer {
  odId: string;
  displayName: string;
  avatar?: string;
  elo: number;
}

interface MatchmakingLobbyProps {
  onGameReady: (gameId: string) => void;
  onCancel: () => void;
}

export function MatchmakingLobby({ onGameReady, onCancel }: MatchmakingLobbyProps) {
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const [players, setPlayers] = useState<MatchmakingPlayer[]>([]);
  const [timeRemaining, setTimeRemaining] = useState(5 * 60 * 1000);
  const [error, setError] = useState('');
  const [joining, setJoining] = useState(true);
  const wsRef = useRef<WebSocket | null>(null);
  const lobbyIdRef = useRef<string | null>(null);
  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!user) return;

    async function joinMatchmaking() {
      try {
        const response = await fetch('/api/matchmaking/join', {
          method: 'POST',
          credentials: 'include',
        });

        if (!response.ok) {
          const data = await response.json();
          setError(data.message || 'Failed to join matchmaking');
          setJoining(false);
          return;
        }

        const data = await response.json();
        lobbyIdRef.current = data.lobbyId;
        setPlayers(data.players || []);
        setTimeRemaining(data.timeRemaining || 5 * 60 * 1000);
        setJoining(false);

        pollIntervalRef.current = setInterval(async () => {
          try {
            const statusRes = await fetch('/api/matchmaking/status', {
              credentials: 'include',
            });
            if (statusRes.ok) {
              const statusData = await statusRes.json();
              if (statusData.gameReady && statusData.gameId) {
                onGameReady(statusData.gameId);
                return;
              }
              if (statusData.inQueue) {
                setPlayers(statusData.players || []);
                setTimeRemaining(statusData.timeRemaining || 0);
              }
            }
          } catch (e) {
            console.error('Status poll error:', e);
          }
        }, 2000);

      } catch (e) {
        console.error('Join matchmaking error:', e);
        setError('Failed to join matchmaking');
        setJoining(false);
      }
    }

    joinMatchmaking();

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [user, onGameReady]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining(prev => Math.max(0, prev - 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  async function handleCancel() {
    try {
      await fetch('/api/matchmaking/leave', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (e) {
      console.error('Leave matchmaking error:', e);
    }
    onCancel();
  }

  const minutes = Math.floor(timeRemaining / 60000);
  const seconds = Math.floor((timeRemaining % 60000) / 1000);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(180deg, #0a0a15 0%, #1a1a2e 50%, #16213e 100%)',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute',
        top: '20%',
        left: '15%',
        width: '300px',
        height: '300px',
        background: 'radial-gradient(circle, rgba(99, 102, 241, 0.1) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(60px)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        bottom: '20%',
        right: '15%',
        width: '250px',
        height: '250px',
        background: 'radial-gradient(circle, rgba(255, 107, 53, 0.1) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(50px)',
        pointerEvents: 'none',
      }} />

      <div style={{
        background: 'rgba(0, 0, 0, 0.4)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: isMobile ? '20px' : '32px',
        padding: isMobile ? '24px 16px' : '48px',
        maxWidth: '500px',
        width: '100%',
        textAlign: 'center',
        zIndex: 1,
      }}>
        <div style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(139, 92, 246, 0.2))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 24px',
          animation: 'pulse 2s ease-in-out infinite',
        }}>
          {joining ? (
            <Loader2 size={36} color="#8b5cf6" style={{ animation: 'spin 1s linear infinite' }} />
          ) : (
            <Users size={36} color="#8b5cf6" />
          )}
        </div>

        <h1 style={{
          fontSize: '32px',
          fontWeight: '700',
          background: 'linear-gradient(135deg, #fff, rgba(255,255,255,0.8))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          margin: '0 0 8px',
        }}>
          {joining ? 'Joining Queue...' : 'Finding Match'}
        </h1>
        
        <p style={{
          color: 'rgba(255,255,255,0.5)',
          fontSize: '15px',
          margin: '0 0 32px',
        }}>
          {joining ? 'Please wait...' : 'Looking for other players'}
        </p>

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '24px',
            color: '#ef4444',
          }}>
            {error}
          </div>
        )}

        {!joining && !error && (
          <>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              marginBottom: '32px',
              padding: '16px 24px',
              background: 'rgba(255,255,255,0.03)',
              borderRadius: '16px',
              border: '1px solid rgba(255,255,255,0.06)',
            }}>
              <Clock size={20} color="rgba(255,255,255,0.5)" />
              <span style={{
                fontSize: '28px',
                fontWeight: '600',
                fontFamily: 'monospace',
                color: timeRemaining < 60000 ? '#ef4444' : 'white',
              }}>
                {minutes}:{seconds.toString().padStart(2, '0')}
              </span>
            </div>

            <div style={{ marginBottom: '32px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '16px',
              }}>
                <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px' }}>
                  Players in Queue
                </span>
                <span style={{
                  background: 'rgba(99, 102, 241, 0.2)',
                  color: '#8b5cf6',
                  padding: '4px 12px',
                  borderRadius: '12px',
                  fontSize: '13px',
                  fontWeight: '600',
                }}>
                  {players.length} / 4
                </span>
              </div>

              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}>
                {players.map((player, index) => (
                  <div
                    key={player.odId}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '14px 18px',
                      background: player.odId === user?.id
                        ? 'rgba(99, 102, 241, 0.1)'
                        : 'rgba(255,255,255,0.03)',
                      border: `1px solid ${player.odId === user?.id ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255,255,255,0.05)'}`,
                      borderRadius: '14px',
                      animation: `fadeIn 0.3s ease ${index * 0.1}s both`,
                    }}
                  >
                    <div style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, #2ecc71, #27ae60)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '20px',
                    }}>
                      {player.avatar || '👤'}
                    </div>
                    <div style={{ flex: 1, textAlign: 'left' }}>
                      <div style={{
                        color: 'white',
                        fontWeight: '600',
                        fontSize: '15px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}>
                        {player.displayName}
                        {player.odId === user?.id && (
                          <span style={{
                            fontSize: '11px',
                            background: 'rgba(99, 102, 241, 0.2)',
                            color: '#8b5cf6',
                            padding: '2px 8px',
                            borderRadius: '6px',
                          }}>
                            YOU
                          </span>
                        )}
                      </div>
                      <div style={{
                        color: 'rgba(255,255,255,0.4)',
                        fontSize: '12px',
                        marginTop: '2px',
                      }}>
                        ELO: {player.elo}
                      </div>
                    </div>
                    <div style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      background: '#2ecc71',
                      boxShadow: '0 0 10px rgba(46, 204, 113, 0.5)',
                    }} />
                  </div>
                ))}

                {Array.from({ length: 4 - players.length }).map((_, i) => (
                  <div
                    key={`empty-${i}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '14px 18px',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px dashed rgba(255,255,255,0.08)',
                      borderRadius: '14px',
                    }}
                  >
                    <div style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '12px',
                      background: 'rgba(255,255,255,0.05)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'rgba(255,255,255,0.2)',
                      fontSize: '20px',
                    }}>
                      ?
                    </div>
                    <div style={{
                      color: 'rgba(255,255,255,0.3)',
                      fontSize: '14px',
                    }}>
                      Waiting for player...
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <p style={{
              color: 'rgba(255,255,255,0.4)',
              fontSize: '13px',
              marginBottom: '24px',
            }}>
              Game starts when 4 players join, or after 5 minutes with CPU players
            </p>
          </>
        )}

        <button
          onClick={handleCancel}
          style={{
            width: '100%',
            padding: '18px',
            borderRadius: '14px',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            background: 'rgba(239, 68, 68, 0.1)',
            color: '#ef4444',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
          }}
        >
          <X size={18} />
          Cancel
        </button>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.05); opacity: 0.8; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
