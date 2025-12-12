import { useState, useEffect } from 'react';
import { Trophy, Medal, Award, Crown, X } from 'lucide-react';

interface LeaderboardEntry {
  id: string;
  username: string;
  elo: number;
  peakElo: number;
  wins: number;
  gamesPlayed: number;
  rank: number;
  tier: string;
  emoji: string;
  color: string;
}

interface LeaderboardProps {
  onClose: () => void;
  currentUserId?: string;
}

export const Leaderboard = ({ onClose, currentUserId }: LeaderboardProps) => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/leaderboard?limit=50')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch leaderboard');
        return res.json();
      })
      .then(data => {
        setLeaderboard(data.leaderboard || []);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const getWinRate = (wins: number, gamesPlayed: number) => {
    if (gamesPlayed === 0) return 0;
    return Math.round((wins / gamesPlayed) * 100);
  };

  const getRankMedal = (rank: number) => {
    if (rank === 1) return <Crown size={18} color="#FFD700" />;
    if (rank === 2) return <Medal size={18} color="#C0C0C0" />;
    if (rank === 3) return <Award size={18} color="#CD7F32" />;
    return `#${rank}`;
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
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '20px',
        backdropFilter: 'blur(8px)',
      }}
      onClick={onClose}
    >
      <div style={{
        position: 'absolute',
        top: '20%',
        left: '10%',
        width: '300px',
        height: '300px',
        background: 'radial-gradient(circle, rgba(241, 196, 15, 0.08) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(50px)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        bottom: '20%',
        right: '10%',
        width: '250px',
        height: '250px',
        background: 'radial-gradient(circle, rgba(255, 107, 53, 0.06) 0%, transparent 70%)',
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
          padding: '32px',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          maxWidth: '800px',
          width: '100%',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 80px rgba(0, 0, 0, 0.5)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '24px',
          }}
        >
          <h2
            style={{
              background: 'linear-gradient(135deg, #f1c40f, #f39c12)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              margin: 0,
              fontSize: '28px',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <Trophy size={28} color="#f1c40f" style={{ marginRight: '10px' }} /> ELO Leaderboard
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              color: 'rgba(255, 255, 255, 0.7)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '12px',
              padding: '10px 20px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s',
            }}
          >
            Close
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '8px',
            marginBottom: '20px',
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          {[
            { tier: 'Legend', emoji: '🏆', elo: '2000+', color: '#ffd700' },
            { tier: 'Diamond', emoji: '💎', elo: '1800+', color: '#b9f2ff' },
            { tier: 'Platinum', emoji: '🔷', elo: '1600+', color: '#e5e4e2' },
            { tier: 'Gold', emoji: '🥇', elo: '1400+', color: '#ffd700' },
            { tier: 'Silver', emoji: '🥈', elo: '1200+', color: '#c0c0c0' },
            { tier: 'Bronze', emoji: '🥉', elo: '1000+', color: '#cd7f32' },
            { tier: 'Iron', emoji: '⚙️', elo: '800+', color: '#6b6b6b' },
            { tier: 'Unranked', emoji: '📊', elo: '<800', color: '#555' },
          ].map((rank) => (
            <div
              key={rank.tier}
              style={{
                background: `${rank.color}10`,
                border: `1px solid ${rank.color}40`,
                borderRadius: '10px',
                padding: '6px 12px',
                fontSize: '11px',
                color: rank.color,
              }}
            >
              {rank.emoji} {rank.tier} ({rank.elo})
            </div>
          ))}
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.6)' }}>
            Loading leaderboard...
          </div>
        )}

        {error && (
          <div style={{ textAlign: 'center', padding: '40px', color: '#ff6b6b' }}>
            {error}
          </div>
        )}

        {!loading && !error && (
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              background: 'rgba(0, 0, 0, 0.15)',
              borderRadius: '16px',
              padding: '16px',
            }}
          >
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                color: 'rgba(255,255,255,0.9)',
              }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                    textAlign: 'left',
                  }}
                >
                  <th style={{ padding: '10px', width: '60px' }}>Rank</th>
                  <th style={{ padding: '10px' }}>Player</th>
                  <th style={{ padding: '10px', textAlign: 'center' }}>Tier</th>
                  <th style={{ padding: '10px', textAlign: 'right' }}>ELO</th>
                  <th style={{ padding: '10px', textAlign: 'right' }}>Peak</th>
                  <th style={{ padding: '10px', textAlign: 'right' }}>Wins</th>
                  <th style={{ padding: '10px', textAlign: 'right' }}>Games</th>
                  <th style={{ padding: '10px', textAlign: 'right' }}>Win %</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', padding: '40px', color: '#888' }}>
                      No players found. Be the first to climb the ranks!
                    </td>
                  </tr>
                ) : (
                  leaderboard.map((player) => (
                    <tr
                      key={player.id}
                      style={{
                        borderBottom: '1px solid rgba(139, 90, 43, 0.3)',
                        background: player.id === currentUserId ? 'rgba(39, 174, 96, 0.2)' : 'transparent',
                      }}
                    >
                      <td
                        style={{
                          padding: '12px 10px',
                          fontWeight: 'bold',
                          fontSize: player.rank <= 3 ? '18px' : '14px',
                        }}
                      >
                        {getRankMedal(player.rank)}
                      </td>
                      <td
                        style={{
                          padding: '12px 10px',
                          fontWeight: player.id === currentUserId ? 'bold' : 'normal',
                        }}
                      >
                        {player.username}
                        {player.id === currentUserId && (
                          <span style={{ marginLeft: '8px', color: '#27ae60', fontSize: '12px' }}>
                            (You)
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '12px 10px', textAlign: 'center' }}>
                        <span
                          style={{
                            background: `${player.color}20`,
                            border: `1px solid ${player.color}`,
                            borderRadius: '4px',
                            padding: '2px 8px',
                            fontSize: '12px',
                            color: player.color,
                          }}
                        >
                          {player.emoji} {player.tier}
                        </span>
                      </td>
                      <td
                        style={{
                          padding: '12px 10px',
                          textAlign: 'right',
                          fontWeight: 'bold',
                          color: '#f1c40f',
                        }}
                      >
                        {player.elo}
                      </td>
                      <td
                        style={{
                          padding: '12px 10px',
                          textAlign: 'right',
                          color: '#888',
                        }}
                      >
                        {player.peakElo}
                      </td>
                      <td
                        style={{
                          padding: '12px 10px',
                          textAlign: 'right',
                          color: '#27ae60',
                        }}
                      >
                        {player.wins}
                      </td>
                      <td
                        style={{
                          padding: '12px 10px',
                          textAlign: 'right',
                        }}
                      >
                        {player.gamesPlayed}
                      </td>
                      <td
                        style={{
                          padding: '12px 10px',
                          textAlign: 'right',
                          color: getWinRate(player.wins, player.gamesPlayed) >= 50 ? '#27ae60' : '#e74c3c',
                        }}
                      >
                        {getWinRate(player.wins, player.gamesPlayed)}%
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        <div
          style={{
            marginTop: '16px',
            textAlign: 'center',
            color: '#888',
            fontSize: '12px',
          }}
        >
          ELO changes: Win +32 / Lose -32 (adjusted by opponent rating)
        </div>
      </div>
    </div>
  );
};
