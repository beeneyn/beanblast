import { useState, useEffect } from 'react';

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
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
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
        background: 'rgba(0, 0, 0, 0.9)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '20px',
      }}
    >
      <div
        style={{
          background: 'linear-gradient(180deg, #3d2817, #2c1810)',
          borderRadius: '20px',
          padding: '24px',
          border: '4px solid #8b5a2b',
          maxWidth: '800px',
          width: '100%',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
          }}
        >
          <h2
            style={{
              color: '#f5deb3',
              margin: 0,
              fontSize: '28px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            🏆 ELO Leaderboard
          </h2>
          <button
            onClick={onClose}
            style={{
              background: '#e74c3c',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '8px 16px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: 'bold',
            }}
          >
            Close
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '8px',
            marginBottom: '16px',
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
                background: 'rgba(0, 0, 0, 0.3)',
                border: `2px solid ${rank.color}`,
                borderRadius: '8px',
                padding: '4px 8px',
                fontSize: '11px',
                color: rank.color,
              }}
            >
              {rank.emoji} {rank.tier} ({rank.elo})
            </div>
          ))}
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: '40px', color: '#f5deb3' }}>
            Loading leaderboard...
          </div>
        )}

        {error && (
          <div style={{ textAlign: 'center', padding: '40px', color: '#e74c3c' }}>
            {error}
          </div>
        )}

        {!loading && !error && (
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              background: 'rgba(0, 0, 0, 0.2)',
              borderRadius: '12px',
              padding: '12px',
            }}
          >
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                color: '#f5deb3',
              }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: '2px solid #8b5a2b',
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
